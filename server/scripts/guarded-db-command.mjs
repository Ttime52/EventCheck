import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { parse } from "dotenv";
import pg from "pg";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const dotenvPath = resolve(repoRoot, ".env");
const dotenvValues = fs.existsSync(dotenvPath) ? parse(fs.readFileSync(dotenvPath)) : {};

let databaseUrl;
let source;
if (Object.hasOwn(process.env, "DATABASE_URL")) {
  databaseUrl = process.env.DATABASE_URL;
  source = "shell DATABASE_URL";
} else if (Object.hasOwn(process.env, "E2E_DATABASE_URL")) {
  databaseUrl = process.env.E2E_DATABASE_URL;
  source = "shell E2E_DATABASE_URL";
} else {
  databaseUrl = dotenvValues.E2E_DATABASE_URL;
  source = ".env E2E_DATABASE_URL";
}

function isAllowedTarget(value) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "postgresql:" && url.hostname === "127.0.0.1" && url.port === "5433" && url.pathname === "/eventcheck_test" && url.searchParams.get("schema") === "public";
  } catch {
    return false;
  }
}

if (!isAllowedTarget(databaseUrl)) {
  console.error(`Refusing database command: ${source} must identify exactly 127.0.0.1:5433/eventcheck_test?schema=public.`);
  process.exit(2);
}

const client = new pg.Client({ connectionString: databaseUrl, connectionTimeoutMillis: 5000, query_timeout: 5000 });
try {
  await client.connect();
  const identity = await client.query("SELECT current_database() AS database, current_schema() AS schema");
  if (identity.rows[0]?.database !== "eventcheck_test" || identity.rows[0]?.schema !== "public") throw new Error("database identity mismatch");
  console.log(`Database guard passed (${source}); connected identity: eventcheck_test/public.`);
} catch (error) {
  console.error(`Refusing database command: isolated database identity could not be established (${error instanceof Error ? error.message.replace(/postgres(?:ql)?:\/\/\S+/gi, "[REDACTED]") : "connection error"}).`);
  process.exitCode = 2;
} finally {
  await client.end().catch(() => {});
}

if (process.exitCode === 2) process.exit(2);
const command = process.argv.slice(2);
let repeat = 1;
let separator = command.indexOf("--");
if (command[0] === "--repeat") {
  repeat = Number(command[1]);
  if (!Number.isInteger(repeat) || repeat < 1 || repeat > 20) {
    console.error("--repeat must be an integer from 1 through 20");
    process.exit(2);
  }
  separator = command.indexOf("--", 2);
}
if (separator < 0 || command.length - separator < 3) {
  console.error("Usage: node server/scripts/guarded-db-command.mjs [--repeat N] -- <command> [args...]");
  process.exit(2);
}

const env = { ...process.env, DATABASE_URL: databaseUrl };
delete env.E2E_DATABASE_URL;
for (let run = 1; run <= repeat; run += 1) {
  if (repeat > 1) console.log(`Guarded database command repetition ${run}/${repeat}`);
  const child = spawnSync(command[separator + 1], command.slice(separator + 2), { cwd: repoRoot, env, stdio: "inherit" });
  if (child.error) {
    console.error(`Database command failed to start: ${child.error.message}`);
    process.exit(1);
  }
  if (child.signal) {
    console.error(`Database command was terminated by signal ${child.signal}.`);
    process.exit(1);
  }
  if ((child.status ?? 1) !== 0) process.exit(child.status ?? 1);
}
process.exit(0);
