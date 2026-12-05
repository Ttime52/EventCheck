import { randomUUID } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import { performance } from "node:perf_hooks";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { parse } from "dotenv";
import { PrismaClient, PublicationState, RegistrationStatus, Role } from "@prisma/client";
import { hashPassword } from "../dist/security.js";

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = resolve(serverDir, "..");
const startedAt = new Date().toISOString();
const runId = randomUUID().replaceAll("-", "");
const runLabel = `fd04-nfr07-${runId}`;
const origin = "http://localhost:5173";
const EVENT_COUNT = 100;
const REGISTRATION_COUNT = 1000;
const PARTICIPANT_COUNT = 500;
const SEQUENTIAL_PER_OPERATION = 20;
const CONCURRENT_CLIENTS = 10;
const LOAD_WINDOW_MS = 60_000;
const REQUEST_TIMEOUT_MS = 8_000;
const STARTUP_TIMEOUT_MS = 15_000;
const SHUTDOWN_TIMEOUT_MS = 5_000;
const allowedMigrationNames = fs.readdirSync(resolve(serverDir, "prisma/migrations"), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();

class BlockedRunError extends Error {}
class FreshPairPoolExhaustedError extends Error {}

function readConfiguredDatabase() {
  if (Object.hasOwn(process.env, "FD04_BENCHMARK_DATABASE_URL")) {
    return { value: process.env.FD04_BENCHMARK_DATABASE_URL, source: "verified FD-04 disposable PostgreSQL container" };
  }
  const envPath = resolve(repoRoot, ".env");
  const dotenvValues = fs.existsSync(envPath) ? parse(fs.readFileSync(envPath)) : {};
  if (Object.hasOwn(process.env, "DATABASE_URL")) return { value: process.env.DATABASE_URL, source: "shell DATABASE_URL" };
  if (Object.hasOwn(process.env, "E2E_DATABASE_URL")) return { value: process.env.E2E_DATABASE_URL, source: "shell E2E_DATABASE_URL" };
  return { value: dotenvValues.E2E_DATABASE_URL, source: ".env E2E_DATABASE_URL" };
}

function assertAllowedDatabase(value) {
  try {
    const url = new URL(value ?? "");
    if (url.protocol === "postgresql:" && url.hostname === "127.0.0.1" && url.port === "5433" && url.pathname === "/eventcheck_test" && url.searchParams.get("schema") === "public") return url;
  } catch {}
  throw new BlockedRunError("Refusing run: effective database must be exactly 127.0.0.1:5433/eventcheck_test?schema=public.");
}

function verifyDisposableContainer(databaseUrl) {
  const containerId = process.env.FD04_BENCHMARK_CONTAINER_ID;
  const imageId = process.env.FD04_BENCHMARK_IMAGE_ID;
  const networkId = process.env.FD04_BENCHMARK_NETWORK_ID;
  if (!containerId || !imageId || !networkId) throw new BlockedRunError("Dedicated benchmark target requires explicit disposable-container, image, and network identities.");
  const url = new URL(databaseUrl);
  if (url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" || url.port !== "15433" || url.pathname !== "/eventcheck_test" || url.searchParams.get("schema") !== "public") {
    throw new BlockedRunError("Dedicated benchmark URL must be exactly 127.0.0.1:15433/eventcheck_test?schema=public.");
  }
  const inspected = spawnSync("docker", ["inspect", "--type", "container", containerId], { encoding: "utf8", timeout: 5000 });
  if (inspected.status !== 0 || inspected.error) throw new BlockedRunError("Could not verify the dedicated PostgreSQL container identity.");
  let container;
  try { [container] = JSON.parse(inspected.stdout); } catch { throw new BlockedRunError("Docker returned invalid container identity metadata."); }
  const labels = container?.Config?.Labels ?? {};
  const bindings = container?.HostConfig?.PortBindings?.["5432/tcp"] ?? [];
  const tmpfs = container?.HostConfig?.Tmpfs ?? {};
  const mounts = container?.Mounts ?? [];
  const envValues = new Map((container?.Config?.Env ?? []).map(value => {
    const splitAt = value.indexOf("=");
    return [value.slice(0, splitAt), value.slice(splitAt + 1)];
  }));
  if (container?.Id !== containerId || container?.State?.Running !== true || container?.Image !== imageId || container?.Config?.Image !== process.env.FD04_BENCHMARK_IMAGE_REF || !String(imageId).startsWith("sha256:")) {
    throw new BlockedRunError("Disposable PostgreSQL container is not the expected running PostgreSQL 16 image identity.");
  }
  if (labels["com.eventcheck.purpose"] !== "fd04-nfr07-benchmark" || labels["com.eventcheck.run-id"] !== process.env.FD04_BENCHMARK_RUN_ID) {
    throw new BlockedRunError("PostgreSQL container labels do not match the dedicated FD-04 benchmark run.");
  }
  if (container?.HostConfig?.Binds?.length || !Object.hasOwn(tmpfs, "/var/lib/postgresql/data") || mounts.some(mount => mount.Type !== "tmpfs" || mount.Destination !== "/var/lib/postgresql/data")) {
    throw new BlockedRunError("Benchmark container must use only run-local tmpfs database storage, without a shared volume or bind mount.");
  }
  if (bindings.length !== 1 || bindings[0]?.HostIp !== "127.0.0.1" || bindings[0]?.HostPort !== "15433") {
    throw new BlockedRunError("Benchmark PostgreSQL port must be bound only to 127.0.0.1:15433.");
  }
  const networks = Object.entries(container?.NetworkSettings?.Networks ?? {});
  if (networks.length !== 1 || networks[0][0] !== process.env.FD04_BENCHMARK_NETWORK_NAME || networks[0][1]?.NetworkID !== networkId) {
    throw new BlockedRunError("Benchmark container is not attached exclusively to its run-scoped network.");
  }
  if (container?.Config?.Labels?.["com.eventcheck.network-id"] !== networkId) {
    throw new BlockedRunError("Benchmark network identity label is missing from the container.");
  }
  if (envValues.get("POSTGRES_DB") !== "eventcheck_test" || envValues.get("POSTGRES_USER") !== url.username || envValues.get("POSTGRES_PASSWORD") !== decodeURIComponent(url.password)) {
    throw new BlockedRunError("Benchmark database URL credentials do not match the temporary container credentials.");
  }
  const networkCheck = spawnSync("docker", ["network", "inspect", networkId], { encoding: "utf8", timeout: 5000 });
  if (networkCheck.status !== 0 || networkCheck.error) throw new BlockedRunError("Could not verify the disposable PostgreSQL network identity.");
  let network;
  try { [network] = JSON.parse(networkCheck.stdout); } catch { throw new BlockedRunError("Docker returned invalid network identity metadata."); }
  if (network?.Id !== networkId || network?.Name !== process.env.FD04_BENCHMARK_NETWORK_NAME || network?.Labels?.["com.eventcheck.purpose"] !== "fd04-nfr07-benchmark" || network?.Labels?.["com.eventcheck.run-id"] !== process.env.FD04_BENCHMARK_RUN_ID) {
    throw new BlockedRunError("Network identity does not belong exclusively to this FD-04 benchmark run.");
  }
  return url;
}

function pkgVersion(name) {
  return JSON.parse(fs.readFileSync(resolve(repoRoot, "node_modules", name, "package.json"), "utf8")).version;
}

function gitValue(args) {
  const result = spawnSync("git", args, { cwd: repoRoot, encoding: "utf8" });
  if (result.status !== 0) return "unavailable";
  return result.stdout.trim();
}

function fileSha256(path) {
  const result = spawnSync("shasum", ["-a", "256", path], { cwd: repoRoot, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim().split(/\s+/)[0] : "unavailable";
}

function assertPortAvailable() {
  return new Promise((resolvePort, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      if (!address || typeof address === "string") {
        probe.close(() => reject(new Error("Could not allocate an API port")));
        return;
      }
      probe.close(error => error ? reject(error) : resolvePort(address.port));
    });
  });
}

function percentile(samples, p) {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  return Number(sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)].toFixed(3));
}

function summarize(sampleList) {
  const times = sampleList.map(sample => sample.ms);
  const statusCounts = {};
  const errorCodes = {};
  for (const sample of sampleList) {
    const key = String(sample.status ?? "ERROR");
    statusCounts[key] = (statusCounts[key] ?? 0) + 1;
    if (sample.errorCode) errorCodes[sample.errorCode] = (errorCodes[sample.errorCode] ?? 0) + 1;
  }
  const sorted = [...times].sort((a, b) => a - b);
  return {
    samples: sampleList.length,
    p50Ms: percentile(times, 0.50),
    p95Ms: percentile(times, 0.95),
    p99Ms: percentile(times, 0.99),
    minMs: times.length ? Number(sorted[0].toFixed(3)) : null,
    maxMs: times.length ? Number(sorted.at(-1).toFixed(3)) : null,
    meanMs: times.length ? Number((times.reduce((sum, value) => sum + value, 0) / times.length).toFixed(3)) : null,
    statusCounts,
    errorCodes,
  };
}

function scrub(text) {
  return String(text).replace(/postgres(?:ql)?:\/\/\S+/gi, "[REDACTED DATABASE URL]").replace(/(password|token|secret)=\S+/gi, "$1=[REDACTED]");
}

async function main() {
  const configured = readConfiguredDatabase();
  const dedicatedMode = Object.hasOwn(process.env, "FD04_BENCHMARK_DATABASE_URL");
  let dbUrl;
  try {
    if (dedicatedMode !== Object.hasOwn(process.env, "FD04_BENCHMARK_CONTAINER_ID")) throw new BlockedRunError("Disposable database opt-in is incomplete; refusing to fall back to another database.");
    dbUrl = dedicatedMode ? verifyDisposableContainer(configured.value) : assertAllowedDatabase(configured.value);
  } catch (error) {
    console.log(JSON.stringify({ startedAt, result: "BLOCKED", source: { head: gitValue(["rev-parse", "HEAD"]), branch: gitValue(["branch", "--show-current"]) }, reason: scrub(error instanceof Error ? error.message : error) }, null, 2));
    process.exitCode = 2;
    return;
  }
  process.env.DATABASE_URL = configured.value;
  const prisma = new PrismaClient({ log: [] });
  const owned = { users: [], events: [], registrations: [], sessions: [] };
  const cleanupErrors = [];
  let apiChild;
  let apiExitPromise;
  let apiSpawnError;
  let apiTerminated = true;
  let primaryError;
  let apiPort;
  let dbVersion = "unknown";
  let migrations = [];
  let eventRows = [];
  let participantRows = [];
  let organizerId;
  let participantCookies = new Map();
  let pairQueue = [];
  let pairCursor = 0;
  const requestControllers = new Set();
  const activeRequests = new Set();
  let shutdownSignal = null;
  const handleShutdown = signal => {
    shutdownSignal ??= signal;
    stopLoadWorkers = true;
    for (const controller of requestControllers) controller.abort();
  };
  process.on("SIGINT", () => handleShutdown("SIGINT"));
  process.on("SIGTERM", () => handleShutdown("SIGTERM"));
  const requestCounts = Object.fromEntries(["sequential", "load"].map(phase => [phase, Object.fromEntries(["eventList", "eventDetail", "registration"].map(operation => [operation, { requestsStarted: 0, responsesCompleted: 0, transportFailures: 0 }]))]));
  const registrationPairs = new Map();
  const registrationIdsFromApi = [];
  const seededRegistrationIds = [];
  const results = { sequential: { eventList: [], eventDetail: [], registration: [] }, load: { eventList: [], eventDetail: [], registration: [] } };
  let workloadInvalidReason = null;
  let stopLoadWorkers = false;
  const report = {
    startedAt,
    runId,
    source: { head: gitValue(["rev-parse", "HEAD"]), workingTree: gitValue(["status", "--short"]), branch: gitValue(["branch", "--show-current"]), applicationSourceSha256: fileSha256(resolve(serverDir, "src/app.ts")), relevantTestSourceSha256: fileSha256(resolve(serverDir, "src/registration.integration.test.ts")), runnerSha256: null },
    database: { configurationSource: configured.source, target: `${dbUrl.hostname}:${dbUrl.port}${dbUrl.pathname}?schema=${dbUrl.searchParams.get("schema")}`, database: null, schema: null, postgresVersion: null, disposableContainerId: dedicatedMode ? process.env.FD04_BENCHMARK_CONTAINER_ID : null, imageRef: dedicatedMode ? process.env.FD04_BENCHMARK_IMAGE_REF : null, imageId: dedicatedMode ? process.env.FD04_BENCHMARK_IMAGE_ID : null, storage: dedicatedMode ? "tmpfs; no volume or bind mount" : "pre-existing isolated test database", portBinding: dedicatedMode ? "127.0.0.1:15433 only" : "127.0.0.1:5433", migrations: [] },
    environment: { platform: `${os.type()} ${os.release()}`, cpuModel: os.cpus()[0]?.model ?? "unknown", logicalCpus: os.cpus().length, totalMemoryBytes: os.totalmem(), node: process.version, prisma: pkgVersion("@prisma/client"), pg: pkgVersion("pg"), runnerVersion: "1" },
    workload: { operationPaths: { eventList: "GET /api/v1/events", eventDetail: "GET /api/v1/events/:eventId", registration: "POST /api/v1/events/:eventId/registrations" }, sequentialRequestsPerOperation: SEQUENTIAL_PER_OPERATION, loadWindowMs: LOAD_WINDOW_MS, concurrentClients: CONCURRENT_CLIENTS, initialEvents: EVENT_COUNT, initialRegistrations: REGISTRATION_COUNT, freshParticipantEventPairs: true, concurrentDistribution: "Ten workers rotate event-list, event-detail, and eligible-registration operations in a balanced 1:1:1 cycle; each registration uses a unique unused Participant/Event pair." },
    dataset: {},
    sequential: {},
    concurrent: {},
    persistence: {},
    cleanup: {},
    targetAssessment: {},
  };

  async function apiRequest(path, { method = "GET", cookie, body } = {}) {
    const headers = {};
    if (method !== "GET") headers.Origin = origin;
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined) headers["Content-Type"] = "application/json";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      requestControllers.add(controller);
      const pending = (async () => {
        const response = await fetch(`http://127.0.0.1:${apiPort}${path}`, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
        return { status: response.status, headers: response.headers, text: await response.text() };
      })();
      activeRequests.add(pending);
      try { return await pending; }
      finally {
        clearTimeout(timeout);
        requestControllers.delete(controller);
        activeRequests.delete(pending);
      }
  }

  async function settleOutstandingRequests() {
    for (const controller of requestControllers) controller.abort();
    const pending = [...activeRequests];
    if (!pending.length) return;
    const settled = await Promise.race([
      Promise.allSettled(pending).then(() => true),
      delay(REQUEST_TIMEOUT_MS + 2000).then(() => false),
    ]);
    if (!settled) throw new Error(`Could not settle ${activeRequests.size} outstanding benchmark API request(s) before cleanup.`);
  }

  async function stopApi() {
    if (!apiChild) return;
    if (apiSpawnError) {
      apiTerminated = true;
      return;
    }
    if (apiChild.exitCode !== null || apiChild.signalCode !== null) {
      apiTerminated = true;
      return;
    }
    const exited = apiExitPromise;
    apiChild.kill("SIGTERM");
    const outcome = await Promise.race([exited, delay(SHUTDOWN_TIMEOUT_MS).then(() => null)]);
    if (!outcome) {
      apiChild.kill("SIGKILL");
      const killed = await Promise.race([exited, delay(SHUTDOWN_TIMEOUT_MS).then(() => null)]);
      if (!killed) {
        apiTerminated = false;
        throw new Error("API child did not exit after SIGKILL fallback; fixtures will not be deleted while it may be running.");
      }
    }
    apiTerminated = true;
  }

  async function cleanupFixtures() {
    try {
      const eventIds = owned.events;
      const participantIds = owned.users.filter(id => id !== organizerId);
      if (eventIds.length && participantIds.length) {
        const additional = await prisma.registration.findMany({
          where: { eventId: { in: eventIds }, participantId: { in: participantIds } },
          select: { id: true },
        });
        owned.registrations = [...new Set([...owned.registrations, ...additional.map(row => row.id)])];
      }
    } catch (error) {
      cleanupErrors.push(`Run-owned Registration discovery: ${scrub(error instanceof Error ? error.message : error)}`);
    }
    try {
      if (owned.users.length) {
        const sessions = await prisma.session.findMany({ where: { userId: { in: owned.users } }, select: { id: true } });
        owned.sessions = [...new Set([...owned.sessions, ...sessions.map(row => row.id)])];
      }
    } catch (error) {
      cleanupErrors.push(`Run-owned Session discovery: ${scrub(error instanceof Error ? error.message : error)}`);
    }
    const cleanupSteps = [
      ["Attendance", () => prisma.attendance.deleteMany({ where: { registrationId: { in: owned.registrations } } })],
      ["Registration", () => prisma.registration.deleteMany({ where: { id: { in: owned.registrations } } })],
      ["Event", () => prisma.event.deleteMany({ where: { id: { in: owned.events } } })],
      ["Session", () => prisma.session.deleteMany({ where: { OR: [{ id: { in: owned.sessions } }, { userId: { in: owned.users } }] } })],
      ["User", () => prisma.user.deleteMany({ where: { id: { in: owned.users } } })],
    ];
    const deleted = {};
    for (const [label, action] of cleanupSteps) {
      try { deleted[label] = (await action()).count; }
      catch (error) { cleanupErrors.push(`${label} cleanup: ${scrub(error instanceof Error ? error.message : error)}`); }
    }
    try {
      const remaining = {
        users: owned.users.length ? await prisma.user.count({ where: { id: { in: owned.users } } }) : 0,
        events: owned.events.length ? await prisma.event.count({ where: { id: { in: owned.events } } }) : 0,
        registrations: owned.registrations.length ? await prisma.registration.count({ where: { id: { in: owned.registrations } } }) : 0,
        sessions: owned.users.length || owned.sessions.length ? await prisma.session.count({ where: { OR: [{ id: { in: owned.sessions } }, { userId: { in: owned.users } }] } }) : 0,
        attendances: owned.registrations.length ? await prisma.attendance.count({ where: { registrationId: { in: owned.registrations } } }) : 0,
      };
      report.cleanup = { runOwnedRecordsDeleted: deleted, remainingRunOwnedRecords: remaining, apiStoppedBeforeCleanup: apiTerminated };
      if (Object.values(remaining).some(count => count !== 0)) cleanupErrors.push(`Run-owned fixture rows remain after cleanup: ${JSON.stringify(remaining)}`);
    } catch (error) {
      cleanupErrors.push(`Cleanup verification: ${scrub(error instanceof Error ? error.message : error)}`);
    }
  }

  try {
    const identity = await prisma.$queryRaw`SELECT current_database() AS database, current_schema() AS schema, current_setting('server_version') AS version`;
    if (identity[0]?.database !== "eventcheck_test" || identity[0]?.schema !== "public") throw new BlockedRunError("PostgreSQL identity mismatch; refusing fixture creation");
    dbVersion = identity[0].version;
    if (dedicatedMode && !String(dbVersion).startsWith("16.")) throw new BlockedRunError("Dedicated benchmark container is not running PostgreSQL 16; refusing fixture creation.");
    report.database.database = identity[0].database;
    report.database.schema = identity[0].schema;
    report.database.postgresVersion = dbVersion;
    const ledger = await prisma.$queryRaw`SELECT migration_name, finished_at, rolled_back_at FROM public."_prisma_migrations" ORDER BY migration_name`;
    const unfinished = ledger.filter(row => row.finished_at === null || row.rolled_back_at !== null);
    migrations = ledger.map(row => row.migration_name).sort();
    const missing = allowedMigrationNames.filter(name => !migrations.includes(name));
    const unexpected = migrations.filter(name => !allowedMigrationNames.includes(name));
    if (unfinished.length || missing.length || unexpected.length) throw new BlockedRunError(`Migration ledger mismatch (unfinished=${unfinished.length}, missing=${missing.length}, unexpected=${unexpected.length}); migrations are never run by this script`);
    report.database.migrations = { count: migrations.length, complete: true, names: migrations };
    const preexistingEvents = await prisma.event.count();
    const preexistingRegistrations = await prisma.registration.count();
    report.dataset.preexistingEvents = preexistingEvents;
    report.dataset.preexistingRegistrations = preexistingRegistrations;
    if (preexistingEvents !== 0 || preexistingRegistrations !== 0) throw new BlockedRunError("Isolated database contains pre-existing Event/Registration data; refusing to contaminate the exact 100/1,000 benchmark dataset or delete existing records");
    apiPort = await assertPortAvailable();
    const entry = resolve(serverDir, "dist/index.js");
    if (!fs.existsSync(entry)) throw new Error("Built API entry is missing; run npm run build --workspace server first");

    const stdoutChunks = [];
    const stderrChunks = [];
    apiChild = spawn(process.execPath, [entry], {
      cwd: serverDir,
      env: { ...process.env, DATABASE_URL: configured.value, PORT: String(apiPort), SERVER_PORT: String(apiPort), CLIENT_ORIGIN: origin, NODE_ENV: "test" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    apiExitPromise = new Promise(resolveExit => {
      apiChild.once("exit", (code, signal) => resolveExit({ code, signal }));
      apiChild.once("error", error => {
        apiSpawnError = error;
        resolveExit({ error });
      });
    });
    if (dedicatedMode) {
      const expectedPidFile = resolve(os.tmpdir(), `eventcheck-fd04-nfr07-api-${process.env.FD04_BENCHMARK_RUN_ID}.pid`);
      if (process.env.FD04_BENCHMARK_API_PID_FILE !== expectedPidFile || !Number.isInteger(apiChild.pid)) {
        throw new Error("Dedicated benchmark API pid-file identity is missing or invalid.");
      }
      fs.writeFileSync(expectedPidFile, JSON.stringify({ pid: apiChild.pid, entry, runId: process.env.FD04_BENCHMARK_RUN_ID }), { encoding: "utf8", mode: 0o600, flag: "wx" });
    }
    apiChild.stdout.on("data", chunk => stdoutChunks.push(String(chunk)));
    apiChild.stderr.on("data", chunk => stderrChunks.push(scrub(String(chunk))));
    const deadline = Date.now() + STARTUP_TIMEOUT_MS;
    let ready = false;
    while (Date.now() < deadline) {
      if (apiSpawnError) throw new Error(`Spawned API failed to start: ${apiSpawnError.message}`);
      const exited = apiChild.exitCode !== null || apiChild.signalCode !== null;
      if (exited) throw new Error(`Spawned API exited during startup (code=${apiChild.exitCode}, signal=${apiChild.signalCode}); ${scrub(stderrChunks.join("").slice(-1200))}`);
      if (stdoutChunks.join("").includes(`EventCheck API listening on port ${apiPort}`)) {
        const response = await fetch(`http://127.0.0.1:${apiPort}/health`, { signal: AbortSignal.timeout(1000) }).catch(() => null);
        if (response?.status === 200) { ready = true; break; }
      }
      await delay(50);
    }
    if (!ready) throw new Error(`Spawned API did not become healthy within ${STARTUP_TIMEOUT_MS}ms; ${scrub(stderrChunks.join("").slice(-1200))}`);

    const password = `fd04-${randomUUID()}-synthetic`;
    const passwordHash = await hashPassword(password);
    const organizerLogin = `${runLabel}-organizer@example.test`;
    const participantLogins = Array.from({ length: PARTICIPANT_COUNT }, (_, index) => `${runLabel}-p${String(index).padStart(3, "0")}@example.test`);
    organizerId = randomUUID();
    owned.users.push(organizerId);
    const proposedParticipantIds = participantLogins.map(() => randomUUID());
    owned.users.push(...proposedParticipantIds);
    await prisma.user.createMany({ data: [
      { id: organizerId, loginIdentifier: organizerLogin, displayName: `${runLabel} Organizer`, role: Role.ORGANIZER, passwordHash },
      ...participantLogins.map((loginIdentifier, index) => ({ id: proposedParticipantIds[index], loginIdentifier, displayName: `${runLabel} Participant ${index}`, role: Role.PARTICIPANT, passwordHash })),
    ] });
    participantRows = await prisma.user.findMany({ where: { id: { in: proposedParticipantIds } }, select: { id: true, loginIdentifier: true } });
    const participantIdByLogin = new Map(participantRows.map(row => [row.loginIdentifier, row.id]));
    if (participantIdByLogin.size !== PARTICIPANT_COUNT) throw new Error("Could not resolve all run-scoped Participant fixture IDs");

    const now = Date.now();
    const eventData = Array.from({ length: EVENT_COUNT }, (_, index) => ({
      id: randomUUID(), organizerId, title: `${runLabel} Event ${String(index).padStart(3, "0")}`,
      description: "Synthetic NFR-07 measurement fixture", location: "Local test venue",
      startAt: new Date(now + 48 * 60 * 60 * 1000), endAt: new Date(now + 72 * 60 * 60 * 1000),
      registrationDeadline: new Date(now + 24 * 60 * 60 * 1000), capacity: 2000, publicationState: PublicationState.PUBLISHED,
    }));
    owned.events.push(...eventData.map(event => event.id));
    await prisma.event.createMany({ data: eventData });
    eventRows = await prisma.event.findMany({ where: { id: { in: owned.events } }, select: { id: true }, orderBy: { title: "asc" } });
    if (eventRows.length !== EVENT_COUNT) throw new Error("Could not verify the 100 run-scoped Events");

    const seededPairs = [];
    for (const event of eventRows) {
      for (let participantIndex = 0; participantIndex < 10; participantIndex += 1) {
        const participantId = proposedParticipantIds[participantIndex];
        const id = randomUUID();
        seededPairs.push({ id, eventId: event.id, participantId, status: RegistrationStatus.ACTIVE });
        registrationPairs.set(id, { eventId: event.id, participantId });
        seededRegistrationIds.push(id);
        owned.registrations.push(id);
      }
    }
    if (seededPairs.length !== REGISTRATION_COUNT) throw new Error("Internal fixture count did not equal 1,000 registrations");
    await prisma.registration.createMany({ data: seededPairs });
    const verifiedSeedCount = await prisma.registration.count({ where: { id: { in: owned.registrations } } });
    if (verifiedSeedCount !== REGISTRATION_COUNT) throw new Error(`Expected 1,000 seeded registrations, found ${verifiedSeedCount}`);

    const allParticipants = await prisma.user.findMany({ where: { id: { in: proposedParticipantIds } }, select: { id: true, loginIdentifier: true } });
    for (let offset = 0; offset < allParticipants.length; offset += 10) {
      await Promise.all(allParticipants.slice(offset, offset + 10).map(async user => {
        const response = await apiRequest("/api/v1/auth/login", { method: "POST", body: { loginIdentifier: user.loginIdentifier, password } });
        if (response.status !== 200) throw new Error(`Synthetic Participant login setup failed with HTTP ${response.status}`);
        const setCookies = response.headers.getSetCookie();
        const cookie = setCookies.map(value => value.split(";", 1)[0]).find(value => value.startsWith("eventcheck_session="));
        if (!cookie) throw new Error("Synthetic Participant login did not return the expected session cookie");
        const sessionId = cookie.slice("eventcheck_session=".length);
        owned.sessions.push(sessionId);
        participantCookies.set(user.id, cookie);
      }));
    }
    if (participantCookies.size !== PARTICIPANT_COUNT) throw new Error("Could not establish all participant sessions for fresh-pair rotation");

    for (const event of eventRows) {
      for (let participantIndex = 10; participantIndex < PARTICIPANT_COUNT; participantIndex += 1) {
        pairQueue.push({ eventId: event.id, participantId: proposedParticipantIds[participantIndex] });
      }
    }
    report.dataset = {
      ...report.dataset,
      initialEvents: await prisma.event.count({ where: { id: { in: owned.events } } }),
      initialRegistrations: verifiedSeedCount,
      freshEligibleParticipantEventPairs: pairQueue.length,
      freshEligibleParticipantEventPairsRequiredByEstimate: 18000,
      fixtureCapacityRequestedPerEvent: 2000,
      registeredPairsPerEventInitially: 10,
      eventStatus: "PUBLISHED; registration deadline is tomorrow, event start is in 48 hours",
      unrelatedPreexistingEventOrRegistrationRows: 0,
    };

    async function nextPair() {
      const pair = pairQueue[pairCursor++];
      if (!pair) throw new FreshPairPoolExhaustedError("All unique fresh Participant/Event pairs were used; refusing to reuse a registration pair.");
      return pair;
    }

    async function requestOperation(operation, index) {
      if (operation === "eventList") return apiRequest("/api/v1/events");
      if (operation === "eventDetail") {
        const event = eventRows[index % eventRows.length];
        return apiRequest(`/api/v1/events/${event.id}`);
      }
      throw new Error("Registration operation must allocate its unique Participant/Event pair in the measurement loop");
    }

    async function measuredRequest(phase, operation, index, pair) {
      const counts = requestCounts[phase][operation];
      counts.requestsStarted += 1;
      try {
        const result = operation === "registration"
          ? await apiRequest(`/api/v1/events/${pair.eventId}/registrations`, { method: "POST", cookie: participantCookies.get(pair.participantId), body: {} })
          : await requestOperation(operation, index);
        counts.responsesCompleted += 1;
        return result;
      } catch (error) {
        counts.transportFailures += 1;
        throw error;
      }
    }

    const preMeasurementEvents = await prisma.event.count();
    const preMeasurementRegistrations = await prisma.registration.count();
    if (preMeasurementEvents !== EVENT_COUNT || preMeasurementRegistrations !== REGISTRATION_COUNT) {
      throw new Error(`Dataset changed before measurement (Events=${preMeasurementEvents}, Registrations=${preMeasurementRegistrations}); expected exactly ${EVENT_COUNT}/${REGISTRATION_COUNT}.`);
    }
    report.dataset.immediatelyBeforeMeasurement = { events: preMeasurementEvents, registrations: preMeasurementRegistrations };

    for (const operation of ["eventList", "eventDetail", "registration"]) {
      for (let index = 0; index < SEQUENTIAL_PER_OPERATION && !shutdownSignal; index += 1) {
        let t;
        let status = null;
        let errorCode;
        let registrationId;
        try {
          const pair = operation === "registration" ? await nextPair() : null;
          t = performance.now();
          const response = await measuredRequest("sequential", operation, index, pair);
          status = response.status;
          if (operation === "registration" && status === 201) {
            const parsed = JSON.parse(response.text);
            registrationId = parsed?.data?.registration?.id;
            if (registrationId) {
              registrationPairs.set(registrationId, pair);
              registrationIdsFromApi.push(registrationId);
            } else errorCode = "REGISTRATION_ID_MISSING";
          } else if (status !== (operation === "registration" ? 201 : 200)) {
            try { errorCode = JSON.parse(response.text)?.error?.code; } catch {}
          }
        } catch (error) {
          if (error instanceof FreshPairPoolExhaustedError) {
            workloadInvalidReason = error.message;
            stopLoadWorkers = true;
            break;
          }
          errorCode = error instanceof Error ? error.name : "REQUEST_ERROR";
        }
        if (t !== undefined) results.sequential[operation].push({ ms: performance.now() - t, status, expectedStatus: operation === "registration" ? 201 : 200, ...(errorCode ? { errorCode } : {}) });
      }
    }

    const loadStart = performance.now();
    const loadDeadline = loadStart + LOAD_WINDOW_MS;
    const loadErrors = [];
    async function worker(workerId) {
      let requestIndex = 0;
      while (!stopLoadWorkers && performance.now() < loadDeadline) {
        const operation = ["eventList", "eventDetail", "registration"][(workerId + requestIndex) % 3];
        let t;
        let status = null;
        let errorCode;
        try {
          const pair = operation === "registration" ? await nextPair() : null;
          t = performance.now();
          const response = await measuredRequest("load", operation, workerId + requestIndex, pair);
          status = response.status;
          if (operation === "registration" && status === 201) {
            const parsed = JSON.parse(response.text);
            const id = parsed?.data?.registration?.id;
            if (!id) errorCode = "REGISTRATION_ID_MISSING";
            else { registrationPairs.set(id, pair); registrationIdsFromApi.push(id); }
          } else if (status !== (operation === "registration" ? 201 : 200)) {
            try { errorCode = JSON.parse(response.text)?.error?.code; } catch {}
          }
        } catch (error) {
          if (error instanceof FreshPairPoolExhaustedError) {
            workloadInvalidReason = error.message;
            stopLoadWorkers = true;
            break;
          }
          errorCode = error instanceof Error ? error.name : "REQUEST_ERROR";
        }
        if (t !== undefined) results.load[operation].push({ ms: performance.now() - t, status, expectedStatus: operation === "registration" ? 201 : 200, ...(errorCode ? { errorCode } : {}) });
        if (errorCode) loadErrors.push({ operation, errorCode });
        requestIndex += 1;
      }
    }
    await Promise.all(Array.from({ length: CONCURRENT_CLIENTS }, (_, workerId) => worker(workerId)));
    const loadCompletion = performance.now();

    const seededRowsAfterLoad = await prisma.registration.findMany({ where: { id: { in: seededRegistrationIds } }, select: { id: true, eventId: true, participantId: true, status: true } });
    let invalidSeededRegistrationCount = 0;
    for (const row of seededRowsAfterLoad) {
      const expected = registrationPairs.get(row.id);
      if (!expected || expected.eventId !== row.eventId || expected.participantId !== row.participantId || row.status !== RegistrationStatus.ACTIVE) invalidSeededRegistrationCount += 1;
    }
    const returnedIds = registrationIdsFromApi;
    const uniqueReturnedIds = [...new Set(returnedIds)];
    const duplicateRegistrationResponseIds = returnedIds.length - uniqueReturnedIds.length;
    const persistedRows = uniqueReturnedIds.length ? await prisma.registration.findMany({ where: { id: { in: uniqueReturnedIds } }, select: { id: true, eventId: true, participantId: true, status: true } }) : [];
    let invalidAssociationCount = 0;
    for (const row of persistedRows) {
      const expected = registrationPairs.get(row.id);
      if (!expected || expected.eventId !== row.eventId || expected.participantId !== row.participantId || row.status !== RegistrationStatus.ACTIVE) invalidAssociationCount += 1;
    }
    const missingPersistedIds = uniqueReturnedIds.length - persistedRows.length;
    const persistedResponseIds = new Set(persistedRows.map(row => row.id));
    const unmatchedResponseIds = uniqueReturnedIds.filter(id => !persistedResponseIds.has(id));
    const registrationSamples = [...results.sequential.registration, ...results.load.registration];
    const successfulRegistrationResponses = registrationSamples.filter(sample => sample.status === 201).length;
    const successfulResponsesWithoutId = successfulRegistrationResponses - returnedIds.length;
    const totalFixtureRegistrations = await prisma.registration.count({ where: { eventId: { in: owned.events } } });
    const expectedTotalFixtureRegistrations = REGISTRATION_COUNT + successfulRegistrationResponses;
    const unexpectedOrMissingFixtureRegistrations = totalFixtureRegistrations - expectedTotalFixtureRegistrations;
    const eventCapacities = await prisma.event.findMany({ where: { id: { in: owned.events } }, select: { id: true, capacity: true } });
    const capacityCounts = await prisma.registration.groupBy({ by: ["eventId"], where: { eventId: { in: owned.events }, status: RegistrationStatus.ACTIVE }, _count: { _all: true } });
    const activeCountByEvent = new Map(capacityCounts.map(row => [row.eventId, row._count._all]));
    const capacityComparisons = eventCapacities.map(event => ({ eventId: event.id, persistedCapacity: event.capacity, activeRegistrations: activeCountByEvent.get(event.id) ?? 0, withinCapacity: (activeCountByEvent.get(event.id) ?? 0) <= event.capacity }));
    const capacityViolationCount = capacityComparisons.filter(event => !event.withinCapacity).length;
    const missingCapacityEventCount = owned.events.length - eventCapacities.length;
    const pairCounts = await prisma.registration.groupBy({ by: ["eventId", "participantId", "status"], where: { eventId: { in: owned.events }, status: RegistrationStatus.ACTIVE }, _count: { _all: true } });
    const duplicateActivePairCount = pairCounts.filter(row => row._count._all > 1).length;
    const seqSummaries = Object.fromEntries(Object.entries(results.sequential).map(([name, samples]) => [name, summarize(samples)]));
    const loadSummaries = Object.fromEntries(Object.entries(results.load).map(([name, samples]) => [name, summarize(samples)]));
    const seqFailed = Object.values(results.sequential).flat().filter(row => row.status !== row.expectedStatus || row.errorCode).length;
    const loadFailed = Object.values(results.load).flat().filter(row => row.status !== row.expectedStatus || row.errorCode).length;
    const allSummaries = [...Object.values(seqSummaries), ...Object.values(loadSummaries)];
    const allP95WithinTarget = allSummaries.every(summary => summary.p95Ms !== null && summary.p95Ms <= 2000);
    const fiveXxCount = [...Object.values(results.sequential), ...Object.values(results.load)].flat().filter(row => typeof row.status === "number" && row.status >= 500).length;
    const sequentialCountsValid = Object.values(requestCounts.sequential).every(counts => counts.requestsStarted === SEQUENTIAL_PER_OPERATION && counts.responsesCompleted === counts.requestsStarted);
    const concurrentWindowCompleted = loadCompletion - loadStart >= LOAD_WINDOW_MS;
    const concurrentOperationsCovered = Object.values(requestCounts.load).every(counts => counts.requestsStarted > 0);
    const expectedTotalMatches = totalFixtureRegistrations === expectedTotalFixtureRegistrations;
    const allSeededRowsIntact = seededRowsAfterLoad.length === REGISTRATION_COUNT && invalidSeededRegistrationCount === 0;
    report.sequential = { endpointResults: seqSummaries, requestCounts: requestCounts.sequential };
    report.concurrent = { targetWindowMs: LOAD_WINDOW_MS, observedCompletionMs: Number((loadCompletion - loadStart).toFixed(1)), windowCompleted: concurrentWindowCompleted, clients: CONCURRENT_CLIENTS, endpointResults: loadSummaries, requestCounts: requestCounts.load, errors: loadErrors };
    report.persistence = {
      expectedInitialSeededRegistrations: REGISTRATION_COUNT,
      seededRegistrationsStillPresent: seededRowsAfterLoad.length,
      seededRegistrationFieldsCompared: ["id", "eventId", "participantId", "status"],
      invalidOrChangedSeededRegistrationRows: invalidSeededRegistrationCount,
      successfulRegistrationResponses,
      registrationResponseIds: returnedIds.length,
      uniqueRegistrationResponseIds: uniqueReturnedIds.length,
      duplicateRegistrationResponseIds,
      persistedAcceptedRegistrations: persistedRows.length,
      missingPersistedRegistrationIds: missingPersistedIds,
      unmatchedSuccessfulResponseRegistrationIds: unmatchedResponseIds.length,
      successfulResponsesWithoutRegistrationId: successfulResponsesWithoutId,
      freshParticipantEventPairsAvailable: pairQueue.length,
      freshParticipantEventPairsUsed: Math.min(pairCursor, pairQueue.length),
      freshParticipantEventPairsRemaining: Math.max(0, pairQueue.length - pairCursor),
      invalidAssociationOrStatusRows: invalidAssociationCount,
      totalFixtureRegistrationsAfterLoad: totalFixtureRegistrations,
      expectedTotalFixtureRegistrations,
      unexpectedOrMissingFixtureRegistrations,
      actualEventCapacityRows: eventCapacities.length,
      capacityValidation: {
        eventsComparedIndividually: capacityComparisons.length,
        persistedCapacityDistribution: Object.fromEntries([...new Set(capacityComparisons.map(item => item.persistedCapacity))].map(capacity => [String(capacity), capacityComparisons.filter(item => item.persistedCapacity === capacity).length])),
        activeRegistrationsPerEvent: { minimum: capacityComparisons.length ? Math.min(...capacityComparisons.map(item => item.activeRegistrations)) : null, maximum: capacityComparisons.length ? Math.max(...capacityComparisons.map(item => item.activeRegistrations)) : null },
        overCapacityEvents: capacityComparisons.filter(item => !item.withinCapacity).map(item => item.eventId),
      },
      capacityViolations: capacityViolationCount,
      missingCapacityEventRows: missingCapacityEventCount,
      duplicateActiveParticipantEventPairs: duplicateActivePairCount,
    };
    report.targetAssessment = {
      workloadNotInterrupted: !shutdownSignal,
      exactInitialDatasetImmediatelyBeforeMeasurement: preMeasurementEvents === EVENT_COUNT && preMeasurementRegistrations === REGISTRATION_COUNT,
      exactSequentialRequestCountsAndResponses: sequentialCountsValid,
      fullConcurrentWindowWithAllOperations: concurrentWindowCompleted && concurrentOperationsCovered && !workloadInvalidReason,
      p95AtMost2000MsForEveryOperationAndPhase: allP95WithinTarget,
      zeroUnexpected5xx: fiveXxCount === 0,
      allRequestsReturnedExpectedStatusAndRegistrationIds: seqFailed === 0 && loadFailed === 0,
      allSeededRegistrationsRemainIntact: allSeededRowsIntact,
      totalPersistedRegistrationCountMatchesSuccessfulResponses: expectedTotalMatches,
      everySuccessfulRegistrationResponseHasAUniquePersistedId: successfulResponsesWithoutId === 0 && duplicateRegistrationResponseIds === 0 && uniqueReturnedIds.length === successfulRegistrationResponses && persistedRows.length === successfulRegistrationResponses && missingPersistedIds === 0 && unmatchedResponseIds.length === 0,
      allSuccessfulRegistrationsPersistedWithCorrectAssociations: successfulResponsesWithoutId === 0 && duplicateRegistrationResponseIds === 0 && uniqueReturnedIds.length === successfulRegistrationResponses && persistedRows.length === successfulRegistrationResponses && missingPersistedIds === 0 && unmatchedResponseIds.length === 0 && invalidAssociationCount === 0,
      noCapacityOrUniquenessViolations: missingCapacityEventCount === 0 && capacityViolationCount === 0 && duplicateActivePairCount === 0,
      ...(workloadInvalidReason ? { workloadInvalidReason } : {}),
      pass: !shutdownSignal && !workloadInvalidReason && sequentialCountsValid && concurrentWindowCompleted && concurrentOperationsCovered && allSeededRowsIntact && expectedTotalMatches && successfulResponsesWithoutId === 0 && duplicateRegistrationResponseIds === 0 && uniqueReturnedIds.length === successfulRegistrationResponses && persistedRows.length === successfulRegistrationResponses && missingPersistedIds === 0 && unmatchedResponseIds.length === 0 && allP95WithinTarget && fiveXxCount === 0 && seqFailed === 0 && loadFailed === 0 && invalidAssociationCount === 0 && missingCapacityEventCount === 0 && capacityViolationCount === 0 && duplicateActivePairCount === 0,
    };
  } catch (error) {
    if (error instanceof BlockedRunError) report.blockedReason = scrub(error.message);
    primaryError = scrub(error instanceof Error ? error.stack ?? error.message : error);
  } finally {
    try { await settleOutstandingRequests(); } catch (error) { cleanupErrors.push(`Outstanding API request settlement: ${scrub(error instanceof Error ? error.message : error)}`); }
    try { await stopApi(); } catch (error) { cleanupErrors.push(`API shutdown: ${scrub(error instanceof Error ? error.message : error)}`); }
    if (apiTerminated && process.env.FD04_BENCHMARK_API_PID_FILE) {
      try { fs.rmSync(process.env.FD04_BENCHMARK_API_PID_FILE, { force: true }); }
      catch (error) { cleanupErrors.push(`API pid-file cleanup: ${scrub(error instanceof Error ? error.message : error)}`); }
    }
    if (apiTerminated) await cleanupFixtures();
    else cleanupErrors.push("Fixture cleanup was withheld because the spawned API could not be confirmed stopped.");
    try { await prisma.$disconnect(); } catch (error) { cleanupErrors.push(`Prisma disconnect: ${scrub(error instanceof Error ? error.message : error)}`); }
  }

  report.finishedAt = new Date().toISOString();
  report.source.runnerSha256 = spawnSync("shasum", ["-a", "256", fileURLToPath(import.meta.url)], { encoding: "utf8" }).stdout.trim().split(/\s+/)[0] ?? "unavailable";
  report.cleanupErrors = cleanupErrors;
  if (shutdownSignal) report.shutdownSignal = shutdownSignal;
  report.result = report.blockedReason ? "BLOCKED" : primaryError || cleanupErrors.length || report.targetAssessment?.pass !== true ? "FAIL" : "PASS";
  console.log(JSON.stringify(report, null, 2));
  if (primaryError) console.error(`Performance run failure: ${primaryError}`);
  if (cleanupErrors.length) console.error(`Cleanup failures: ${cleanupErrors.join(" | ")}`);
  process.exitCode = report.result === "PASS" ? 0 : report.result === "BLOCKED" ? 2 : 1;
}

await main();
