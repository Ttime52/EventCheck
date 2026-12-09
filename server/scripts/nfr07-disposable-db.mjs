import { randomBytes, randomUUID } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import pg from "pg";

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(serverDir, "..");
const port = 15433;
const runId = randomUUID().replaceAll("-", "");
const label = "com.eventcheck.purpose=fd04-nfr07-benchmark";
const containerName = `eventcheck-fd04-nfr07-${runId}`;
const networkName = `eventcheck-fd04-nfr07-net-${runId}`;
const pidFile = resolve(os.tmpdir(), `eventcheck-fd04-nfr07-api-${runId}.pid`);
const migrationDirs = fs.readdirSync(resolve(serverDir, "prisma/migrations"), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
const allowedMigrations = migrationDirs;
const scrub = value => String(value)
  .replace(/postgres(?:ql)?:\/\/\S+/gi, "[REDACTED DATABASE URL]")
  .replace(/(password|token|secret)=\S+/gi, "$1=[REDACTED]");

let containerId;
let networkId;
let imageId;
let imageRef;
let runnerExitCode = null;
let primaryError;
const cleanupErrors = [];
let client;
let runnerChild;
let requestedSignal = null;
const forwardSignal = signal => {
  requestedSignal ??= signal;
  runnerChild?.kill(signal);
};
process.on("SIGINT", () => forwardSignal("SIGINT"));
process.on("SIGTERM", () => forwardSignal("SIGTERM"));
function assertNotInterrupted() {
  if (requestedSignal) throw new Error(`Benchmark setup interrupted by ${requestedSignal}.`);
}

function docker(args, options = {}) {
  const result = spawnSync("docker", args, { encoding: "utf8", timeout: options.timeout ?? 15_000, env: options.env ?? process.env });
  if (result.error || result.status !== 0) {
    throw new Error(`Docker operation failed (${args[0]}): ${scrub(result.stderr || result.error?.message || `exit ${result.status}`)}`);
  }
  return result.stdout.trim();
}

function verifyPortAvailable() {
  return new Promise((resolvePort, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => server.close(error => error ? reject(error) : resolvePort()));
  });
}

function imageIdentity() {
  const result = docker(["image", "inspect", "postgres:16-alpine", "--format", "{{json .}}"]);
  const image = JSON.parse(result);
  const repoDigest = (image.RepoDigests ?? []).find(value => value.startsWith("postgres@sha256:"));
  if (!image.Id?.startsWith("sha256:") || !repoDigest || repoDigest.split("@", 2)[1] !== image.Id) {
    throw new Error("A locally available digest-pinned postgres:16-alpine image is required; no image was pulled.");
  }
  return { id: image.Id, ref: repoDigest };
}

async function connectWithBoundedRetry(databaseUrl) {
  const deadline = Date.now() + 30_000;
  let lastError;
  while (Date.now() < deadline) {
    const probe = new pg.Client({ connectionString: databaseUrl, connectionTimeoutMillis: 1500, query_timeout: 3000 });
    try {
      await probe.connect();
      const result = await probe.query("SELECT current_database() AS database, current_schema() AS schema, current_setting('server_version') AS version");
      if (result.rows[0]?.database !== "eventcheck_test" || result.rows[0]?.schema !== "public" || !String(result.rows[0]?.version).startsWith("16.")) {
        throw new Error("Disposable database identity/version mismatch.");
      }
      return probe;
    } catch (error) {
      lastError = error;
      await probe.end().catch(() => {});
      await delay(200);
    }
  }
  throw new Error(`Disposable PostgreSQL did not become ready within 30 seconds: ${scrub(lastError?.message ?? "unknown connection error")}`);
}

function runMigrationDeploy(databaseUrl) {
  const prismaEntrypoint = resolve(repoRoot, "node_modules/prisma/build/index.js");
  if (!fs.existsSync(prismaEntrypoint)) throw new Error("Prisma CLI entrypoint is missing; run the existing dependency installation first.");
  const result = spawnSync(process.execPath, [prismaEntrypoint, "migrate", "deploy"], {
    cwd: serverDir,
    env: { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: "test" },
    encoding: "utf8",
    timeout: 60_000,
  });
  if (result.error || result.signal || result.status !== 0) {
    throw new Error(`Prisma migrate deploy failed (exit=${result.status}, signal=${result.signal ?? "none"}): ${scrub(result.stderr || result.error?.message || result.stdout)}`);
  }
  console.log(scrub(result.stdout));
}

function executeRunner(env) {
  return new Promise(resolveResult => {
    const child = spawn(process.execPath, [resolve(serverDir, "scripts/nfr07-performance-check.mjs")], {
      cwd: serverDir,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    runnerChild = child;
    let stdout = "";
    let stderr = "";
    let timeoutTriggered = false;
    let killTimer;
    const timer = setTimeout(() => {
      timeoutTriggered = true;
      child.kill("SIGTERM");
      killTimer = setTimeout(() => { if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL"); }, 20_000);
    }, 210_000);
    child.stdout.on("data", chunk => { const value = String(chunk); stdout += value; process.stdout.write(value); });
    child.stderr.on("data", chunk => { const value = scrub(String(chunk)); stderr += value; process.stderr.write(value); });
    child.once("error", error => {
      clearTimeout(timer); clearTimeout(killTimer);
      resolveResult({ code: 1, signal: null, error: scrub(error.message), stdout, stderr, timeoutTriggered });
    });
    child.once("exit", (code, signal) => {
      clearTimeout(timer); clearTimeout(killTimer);
      resolveResult({ code, signal, error: null, stdout, stderr, timeoutTriggered });
    });
  });
}

function inspectContainer(id) {
  const result = docker(["inspect", "--type", "container", id]);
  return JSON.parse(result)[0];
}

async function terminateStrayApiIfPresent() {
  if (!fs.existsSync(pidFile)) return;
  let value;
  try { value = JSON.parse(fs.readFileSync(pidFile, "utf8")); }
  catch (error) { cleanupErrors.push(`Could not parse run-scoped API pid file: ${scrub(error.message)}`); return; }
  if (!Number.isInteger(value.pid) || value.entry !== resolve(serverDir, "dist/index.js") || value.runId !== runId) {
    cleanupErrors.push("Run-scoped API pid file did not identify this exact benchmark API; it was not signalled.");
    return;
  }
  const command = spawnSync("ps", ["-p", String(value.pid), "-o", "command="], { encoding: "utf8", timeout: 3000 }).stdout.trim();
  if (!command) { fs.rmSync(pidFile, { force: true }); return; }
  if (!command.includes(value.entry)) {
    cleanupErrors.push("PID from the benchmark API file now belongs to a different command; it was not signalled.");
    return;
  }
  try { process.kill(value.pid, "SIGTERM"); } catch (error) { if (error.code !== "ESRCH") cleanupErrors.push(`API SIGTERM failed: ${scrub(error.message)}`); }
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    try { process.kill(value.pid, 0); } catch (error) { if (error.code === "ESRCH") { fs.rmSync(pidFile, { force: true }); return; } }
    await delay(100);
  }
  try { process.kill(value.pid, "SIGKILL"); } catch (error) { if (error.code !== "ESRCH") cleanupErrors.push(`API SIGKILL failed: ${scrub(error.message)}`); }
  const killedDeadline = Date.now() + 5000;
  while (Date.now() < killedDeadline) {
    try { process.kill(value.pid, 0); } catch (error) { if (error.code === "ESRCH") { fs.rmSync(pidFile, { force: true }); return; } }
    await delay(100);
  }
  cleanupErrors.push("Benchmark API process did not exit after SIGKILL fallback.");
}

async function verifyPostRunRows() {
  if (!client) return;
  const result = await client.query(`SELECT
    (SELECT count(*) FROM public."User")::int AS users,
    (SELECT count(*) FROM public."Event")::int AS events,
    (SELECT count(*) FROM public."Registration")::int AS registrations,
    (SELECT count(*) FROM public."Attendance")::int AS attendances,
    (SELECT count(*) FROM public."Session")::int AS sessions`);
  console.log(`Disposable database row counts after benchmark cleanup: ${JSON.stringify(result.rows[0])}`);
  if (Object.values(result.rows[0]).some(count => count !== 0)) cleanupErrors.push("Disposable benchmark database still contains domain rows after runner cleanup.");
}

async function cleanupOwnResources() {
  await terminateStrayApiIfPresent();
  try { await verifyPostRunRows(); }
  catch (error) { cleanupErrors.push(`Post-run database cleanup verification: ${scrub(error.message)}`); }
  if (client) await client.end().catch(error => cleanupErrors.push(`PostgreSQL disconnect: ${scrub(error.message)}`));

  if (!containerId) {
    try {
      const possibleContainer = inspectContainer(containerName);
      if (possibleContainer?.Config?.Labels?.["com.eventcheck.purpose"] === "fd04-nfr07-benchmark" && possibleContainer?.Config?.Labels?.["com.eventcheck.run-id"] === runId) containerId = possibleContainer.Id;
      else cleanupErrors.push("A container exists under the run-scoped name but does not carry this run's identity; it was not modified.");
    } catch { /* Docker run did not leave a container under this unique name. */ }
  }
  if (containerId) {
    try {
      const container = inspectContainer(containerId);
      const labels = container.Config?.Labels ?? {};
      if (container.Id !== containerId || labels["com.eventcheck.purpose"] !== "fd04-nfr07-benchmark" || labels["com.eventcheck.run-id"] !== runId) {
        cleanupErrors.push("Refusing to stop/remove container because its identity is not this run's labeled disposable instance.");
      } else {
        if (container.State?.Running) docker(["stop", "--time", "5", containerId], { timeout: 10_000 });
        docker(["rm", containerId]);
        console.log("Disposable PostgreSQL container stopped and removed; its database used tmpfs and no volume.");
      }
    } catch (error) { cleanupErrors.push(`Disposable container cleanup: ${scrub(error.message)}`); }
  }
  if (networkId) {
    try {
      const network = JSON.parse(docker(["network", "inspect", networkId]))[0];
      if (network.Id !== networkId || network.Name !== networkName || network.Labels?.["com.eventcheck.purpose"] !== "fd04-nfr07-benchmark" || network.Labels?.["com.eventcheck.run-id"] !== runId) {
        cleanupErrors.push("Refusing to remove network because its identity is not this run's labeled disposable network.");
      } else {
        docker(["network", "rm", networkId]);
        console.log("Run-scoped isolated Docker network removed.");
      }
    } catch (error) { cleanupErrors.push(`Disposable network cleanup: ${scrub(error.message)}`); }
  }
  fs.rmSync(pidFile, { force: true });
}

try {
  await verifyPortAvailable();
  assertNotInterrupted();
  ({ id: imageId, ref: imageRef } = imageIdentity());
  assertNotInterrupted();
  const networkLabels = [`${label}`, `com.eventcheck.run-id=${runId}`];
  networkId = docker(["network", "create", "--driver", "bridge", ...networkLabels.flatMap(value => ["--label", value]), networkName]);
  assertNotInterrupted();

  const username = "fd04_benchmark";
  const password = randomBytes(36).toString("base64url");
  const databaseUrl = `postgresql://${username}:${password}@127.0.0.1:${port}/eventcheck_test?schema=public`;
  const dockerEnv = {
    ...process.env,
    POSTGRES_DB: "eventcheck_test",
    POSTGRES_USER: username,
    POSTGRES_PASSWORD: password,
  };
  const runArgs = [
    "run", "--detach", "--name", containerName,
    "--label", label,
    "--label", `com.eventcheck.run-id=${runId}`,
    "--label", `com.eventcheck.network-id=${networkId}`,
    "--network", networkName,
    "--publish", `127.0.0.1:${port}:5432`,
    "--tmpfs", "/var/lib/postgresql/data:rw,nosuid,nodev,size=1g",
    "--env", "POSTGRES_DB",
    "--env", "POSTGRES_USER",
    "--env", "POSTGRES_PASSWORD",
    imageRef,
    "postgres", "-c", "listen_addresses=*",
  ];
  containerId = docker(runArgs, { env: dockerEnv });
  const container = inspectContainer(containerId);
  if (container?.Id !== containerId || container.Config?.Image !== imageRef || container.Image !== imageId || container.State?.Running !== true) {
    throw new Error("Started disposable container did not match the inspected immutable PostgreSQL image identity.");
  }
  assertNotInterrupted();
  console.log(`Created isolated PostgreSQL 16 container (image ${imageRef}), dedicated run-scoped bridge network, localhost-only port 127.0.0.1:${port}, and tmpfs database storage.`);
  client = await connectWithBoundedRetry(databaseUrl);
  const empty = await client.query(`SELECT current_database() AS database, current_schema() AS schema,
    current_setting('server_version') AS version,
    to_regclass('public."Event"') AS event_table,
    to_regclass('public."Registration"') AS registration_table,
    to_regclass('public."_prisma_migrations"') AS migration_table`);
  if (empty.rows[0].database !== "eventcheck_test" || empty.rows[0].schema !== "public" || empty.rows[0].event_table !== null || empty.rows[0].registration_table !== null || empty.rows[0].migration_table !== null) {
    throw new Error("Disposable PostgreSQL was not a fresh, empty eventcheck_test/public database before migration.");
  }
  console.log(`Pre-migration identity verified: eventcheck_test/public, PostgreSQL ${empty.rows[0].version}; no Event, Registration, or migration-ledger tables.`);

  runMigrationDeploy(databaseUrl);
  assertNotInterrupted();
  const ledger = await client.query('SELECT migration_name, finished_at, rolled_back_at FROM public."_prisma_migrations" ORDER BY migration_name');
  const applied = ledger.rows.map(row => row.migration_name).sort();
  if (applied.length !== allowedMigrations.length || applied.some((name, index) => name !== allowedMigrations[index]) || ledger.rows.some(row => !row.finished_at || row.rolled_back_at)) {
    throw new Error(`Applied migration ledger differs from the ${allowedMigrations.length} existing versioned migrations.`);
  }
  const domainCounts = await client.query(`SELECT
    (SELECT count(*) FROM public."User")::int AS users,
    (SELECT count(*) FROM public."Event")::int AS events,
    (SELECT count(*) FROM public."Registration")::int AS registrations,
    (SELECT count(*) FROM public."Attendance")::int AS attendances,
    (SELECT count(*) FROM public."Session")::int AS sessions`);
  if (Object.values(domainCounts.rows[0]).some(count => count !== 0)) throw new Error("Migration-only disposable database unexpectedly contains domain rows.");
  console.log(`Applied exactly ${applied.length} existing migrations; post-migration domain rows are all zero.`);

  const childEnv = { ...process.env };
  delete childEnv.DATABASE_URL;
  delete childEnv.E2E_DATABASE_URL;
  childEnv.FD04_BENCHMARK_DATABASE_URL = databaseUrl;
  childEnv.FD04_BENCHMARK_CONTAINER_ID = containerId;
  childEnv.FD04_BENCHMARK_IMAGE_ID = imageId;
  childEnv.FD04_BENCHMARK_IMAGE_REF = imageRef;
  childEnv.FD04_BENCHMARK_NETWORK_ID = networkId;
  childEnv.FD04_BENCHMARK_NETWORK_NAME = networkName;
  childEnv.FD04_BENCHMARK_RUN_ID = runId;
  childEnv.FD04_BENCHMARK_API_PID_FILE = pidFile;
  const run = await executeRunner(childEnv);
  runnerExitCode = run.code ?? 1;
  if (run.signal) console.error(`Benchmark runner terminated by signal ${run.signal}.`);
  if (run.timeoutTriggered) console.error("Benchmark runner exceeded its bounded execution time and received SIGTERM.");
  if (run.error) console.error(`Benchmark runner process error: ${run.error}`);
  await verifyPostRunRows();
  console.log(`Runner exit=${runnerExitCode}; signal=${run.signal ?? "none"}; bounded-timeout=${run.timeoutTriggered}; output bytes stdout=${Buffer.byteLength(run.stdout)} stderr=${Buffer.byteLength(run.stderr)}.`);
  if (requestedSignal) console.error(`Parent received signal ${requestedSignal}; runner was signalled and its cleanup result is reported above.`);
} catch (error) {
  if (containerId) {
    try {
      const container = inspectContainer(containerId);
      console.error(`Disposable PostgreSQL startup state: ${JSON.stringify({ status: container.State?.Status, running: container.State?.Running, exitCode: container.State?.ExitCode, error: scrub(container.State?.Error ?? "") })}`);
      console.error(`Disposable PostgreSQL port mapping: ${JSON.stringify(container.NetworkSettings?.Ports?.["5432/tcp"] ?? null)}; command: ${JSON.stringify(container.Config?.Cmd ?? [])}`);
      const insideReadiness = spawnSync("docker", ["exec", containerId, "pg_isready", "-h", "127.0.0.1", "-p", "5432", "-U", "fd04_benchmark", "-d", "eventcheck_test"], { encoding: "utf8", timeout: 3000 });
      console.error(`Container-local PostgreSQL readiness: ${insideReadiness.status === 0 ? "ready" : `not ready (exit=${insideReadiness.status ?? "none"})`}.`);
      const logs = docker(["logs", "--tail", "80", containerId]);
      if (logs) console.error(`Sanitized disposable PostgreSQL startup logs:\n${scrub(logs)}`);
    } catch (diagnosticError) { console.error(`Disposable PostgreSQL diagnostics unavailable: ${scrub(diagnosticError.message)}`); }
  }
  primaryError = error;
} finally {
  await cleanupOwnResources();
}

if (primaryError) console.error(`Disposable benchmark setup/run failure: ${scrub(primaryError.stack ?? primaryError.message)}`);
for (const error of cleanupErrors) console.error(`Cleanup error: ${error}`);
process.exitCode = primaryError || cleanupErrors.length ? 1 : runnerExitCode ?? 1;
