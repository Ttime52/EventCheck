# Issue #100 Phase 2B — Clean-Environment Reproducibility Plan

**Status:** The original Phase 2B run on `aae0d695b3d9cb914d6f9e252eb70d52095bebf0` remains historical and provisional. A separate clean local run on integrated staging candidate `7b6830ea93cfb741d1eaa66e09130494ea6d8455` completed 2026-12-11 with runner exit 0; see the [new run evidence](evidence/issue-100/phase-2b-integrated-clean-run-2026-12-11.md). Neither run establishes final product acceptance or release approval.
**Authorization:** The 2026-12-11 request explicitly approved clean reproducibility on exact candidate `7b6830ea93cfb741d1eaa66e09130494ea6d8455` and a temporary stop/restart of only `eventcheck-postgres-1` after verifying no active workload depended on it. The exact container was rechecked, stopped, and restored healthy after scoped disposable cleanup. This did not authorize production operations, final product acceptance, or unrelated local resource changes.
**Historical Phase 2A candidate:** `aae0d695b3d9cb914d6f9e252eb70d52095bebf0` remains a separate earlier clean-run identity and must not be conflated with the 2026-12-11 integrated candidate.
**Candidate comparison — historical GitHub observation:** An earlier read-only GitHub API snapshot recorded `main` as `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, `sprint-3-staging` as `8fa535efe5371797ce6332465b34e1d44cd9716e`, and approved candidate `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`. The exact observation time for that `8fa` response was not retained. **Fresh read-only GitHub API observation, 2026-12-09 18:01:53–18:01:55 UTC (2026-12-10 01:01:53–01:01:55 ICT):** `main`=`5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`; current `sprint-3-staging`=`aae0d695b3d9cb914d6f9e252eb70d52095bebf0`. Thus staging advanced from the historical `8fa` snapshot to the approved candidate; the tested candidate SHA remains `aae0` and is now also the observed staging tip. Candidate `aae0` and main have the same tree `20fec3d8bb3ab842922555e172d26857d1e87b5e`, but distinct commit identities. The earlier compare showed the candidate's differences from `main` were ten Issue #99 documentation/evidence paths; no application source, lockfile, migrations, Dockerfile, CI, package scripts, deployment scripts, or tests were changed by those paths. PR #112's CI is not evidence for Phase 2B. A later read-only refresh at 2026-12-09 18:02:42–18:02:43 UTC found PR #112 OPEN/DRAFT, based on staging `aae0`, head `d6faeb2a3ba5126fb8aeb76f9754c3e04876059b`, with `test-and-docker` SUCCESS (run `48335432158`). This is documentation-PR CI, not CI for the Phase 2B candidate. Issue #100 remained OPEN in that refresh.
**Database:** a new, disposable PostgreSQL database in a run-specific Docker Compose project, named `eventcheck_test`, schema `public`, reachable only through the repository-required loopback port `5433`.
**Safety boundary:** no development, UAT, shared, or production database; no GCP calls; no production Cloud Run migration/deploy/release jobs; no secret retrieval; no persistent repo `.env`. Versioned Prisma migrations are permitted only against the new loopback-bound, disposable, identity-guarded `eventcheck_test/public` database.

## Preconditions and abort rules

1. Requestor/operator approval for the exact candidate and temporary stop/restart of only `eventcheck-postgres-1` is recorded above. Immediately before the run, confirm the candidate SHA is available and unchanged; if not, stop and request a new approval. This is preliminary reproducibility, not final-release, UAT, or Product DoD acceptance.
2. Create a detached worktree outside the main checkout (for example under a newly created `/private/tmp` directory). Confirm it is clean and at the exact candidate before installing or testing.
3. Verify the local Docker Desktop engine/context, tool versions, free disk, ports and existing resources first. Do not rely on inherited `DATABASE_URL`, `E2E_DATABASE_URL`, `PG*`, `POSTGRES_*`, `COMPOSE_*`, `DOCKER_HOST` or `DOCKER_CONTEXT` values. Keep the verified Docker context explicit for all Compose/build commands.
4. Check ports 5433, 3101, and 5178. The only approved occupied-port exception is the exact original container `eventcheck-postgres-1`; reverify its ID/mounts/mappings/dependencies and confirm there is no established TCP client connection to 5433 immediately before stopping it. Install cleanup/restoration handlers, then stop only that container. If 3101/5178, an established client connection, or any other/unrecognized listener is present, abort without changing it. Do not choose a different DB port because the guard requires 5433.
5. Do not copy the existing checkout's `.env`. Confirm the detached worktree has no `.env`; use fresh random synthetic local-only passwords and a run-only 0600 Compose env file outside the worktree. Keep shell tracing disabled and never print credentials.
6. Choose a unique Compose project name, container names, network, and volume identity. Confirm no container, volume, network, or image tag with that exact run identity exists; Docker query errors must fail closed. Do not reuse the default `eventcheck` project or its volume.
7. Before `npm ci`, record and validate Node/npm versions. Use Node 24 to match CI/Docker; do not claim the undocumented 20.6 version is a verified full-suite minimum. Record the npm version (the repository does not pin one) and stop if Node is not the approved reference runtime.
8. Use only PostgreSQL image `postgres:16-alpine` from the existing `compose.db-only.yaml`, with an explicit `POSTGRES_PORT=127.0.0.1:5433` binding. The unique Compose project scopes its container and named volume. The database must be `eventcheck_test/public`; the repository guard independently checks URL and connected identity before migrations, seeding, or tests.
9. If any URL, database name/schema, port, Compose project, source SHA, Docker context, or connected database identity differs from the approved values, abort before database operations.

## Read-only preflight observations — 2026-12-09; GitHub refresh 2026-12-10

| Check | Observed result | Phase 2B impact |
|---|---|---|
| Branch / candidate | `docs/100-final-reproducibility-dod`, HEAD `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`; tracked `README.md` modified and the three Phase 2A documents untracked as expected. | Candidate identity matches this plan. No stage/commit/push was performed. |
| Remote release identities | Historical read-only GitHub API snapshot: `main`=`5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`; `sprint-3-staging`=`8fa535efe5371797ce6332465b34e1d44cd9716e`; exact response time unavailable. Fresh read-only GitHub API at `2026-12-09T18:01:53Z–18:01:55Z`: `main` remained `5bf38ce…`, and `sprint-3-staging` had advanced to `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`, the approved candidate. Candidate and main share tree `20fec3d8bb3ab842922555e172d26857d1e87b5e`, but have different commit IDs. | Proceeded only against approved exact candidate `aae0`; the earlier `8fa` staging observation is retained as history, not current status. This is preliminary reproducibility, not final acceptance. |
| Related workflow/issue state | Issue #100 is OPEN with the requested acceptance criteria; #95 and #99 are OPEN. PR #112 is OPEN/DRAFT from `docs/99-final-deployment-evidence`, based on staging, with observed `test-and-docker` SUCCESS on PR head `d6faeb2a3ba5126fb8aeb76f9754c3e04876059b` (run 48335432158). PR #110 is MERGED/APPROVED; its approval provenance is distinguished in the Product DoD. | PR #112 CI is not a Phase 2B test and not a final product acceptance result. Issue #95 comments could not be refreshed after the GitHub API became unavailable; no later app candidate was established. |
| Node/npm | Node `v24.14.0`; npm `11.9.0`. | Versions observed, not a completed clean-worktree run. Node 24 matches the repository reference runtime. |
| Docker context and engine | Context name is `desktop-linux`; `docker context ls` identifies its Unix socket endpoint. `docker info` reports engine name `docker-desktop`, OS Linux, Docker Desktop. | Context and engine are distinct and were read-only verified. Use `--context desktop-linux` for all operations. |
| Disk / tools | 107 GiB available. `git`, `node`, `npm`, `docker`, `lsof`, `nc`, `python3`, `npx`, `openssl`, `rg`, and `cmp` are on PATH. A local Playwright executable is present; Chromium availability was not inspected. Two existing detached review worktrees were left unused; their machine-specific paths are omitted. | Capacity and command availability are adequate. No dependency or browser installation was run. |
| Local environment file | Root `.env` exists; its contents were not inspected or printed. | Do not copy it into the detached worktree; verify the worktree has no `.env` before any installation or run. |
| Existing PostgreSQL container | `eventcheck-postgres-1`, ID `f4070893b50cbeed23e8283d5e341e0a5fd87b1945099703eb3d7887c6cbb661`; observed running and healthy. Created `2026-11-18T09:38:12.465842918Z`, started `2026-12-09T16:57:33.886094255Z`, restart count 0, policy `unless-stopped`. | Preserve the exact container; stop/start only this identity. Do not inspect environment variables or database contents. |
| Existing PostgreSQL mount/network/dependencies | One RW named volume mount: `eventcheck_eventcheck-postgres-data` at `/var/lib/postgresql/data`; published `5433/tcp` on `0.0.0.0:5433` and `[::]:5433`; attached to `eventcheck_default`. That network lists only `eventcheck-postgres-1`. C03 API and DB containers use `eventcheck-c03_default`, not this network. `docker top` showed PostgreSQL server/background processes only; it does not reveal client sessions. Requestor reports manual confirmation that stop is safe. | No dependent Docker container was observed on the PostgreSQL network; host-process/client-session usage is not established by these checks. The operator confirmation supplies the missing operational judgment. No database query was made. |
| Host ports | Fresh read-only check: `5433` was listening through Docker; `3101` and `5178` had no listener. | Stop only the verified container after installing restoration/cleanup handlers and rechecking identity. Poll until port 5433 is free. Do not alter mappings or guards. |
| Existing Docker resources | `eventcheck-postgres-1` is healthy; other containers include EventCheck C03 services, `pgdatabase`, and Adminer. Container environment values were not queried or printed. | Preserve all existing resources. A later isolated run must snapshot and compare pre-existing container IDs, port mappings, and project labels before/after. |

**Preflight disposition:** operator approval is recorded above. The exact original container had no other observed Docker-network dependents or established local TCP client connections at the immediate preflight; the operator also reported manual confirmation of safe interruption. The run rechecked identity/ports, installed cleanup/restoration traps, stopped only the original container, and restored it after disposable-resource cleanup. See the execution evidence for post-run identity and health.

### Authorized local container interruption procedure

The requestor reports manually checking that temporary stop/restart is safe. The read-only container-network inspection found no attached dependent Docker service, but host application/client usage cannot be ruled out from Docker metadata alone. Recheck the exact ID, volume, network, published port, running/healthy state, and operator confirmation immediately before stopping. Install the run's EXIT/INT/TERM handlers first. Do not stop, remove, recreate, or alter any other container or the existing named volume.

```sh
EXPECTED_ORIGINAL_ID=f4070893b50cbeed23e8283d5e341e0a5fd87b1945099703eb3d7887c6cbb661
EXPECTED_ORIGINAL_VOLUME=eventcheck_eventcheck-postgres-data
test "$(docker --context desktop-linux inspect eventcheck-postgres-1 --format '{{.Id}}')" = "$EXPECTED_ORIGINAL_ID"
test "$(docker --context desktop-linux inspect eventcheck-postgres-1 --format '{{range .Mounts}}{{.Name}}:{{.Destination}}:rw={{.RW}} {{end}}')" = "$EXPECTED_ORIGINAL_VOLUME:/var/lib/postgresql/data:rw=true "
test "$(docker --context desktop-linux inspect eventcheck-postgres-1 --format '{{json .NetworkSettings.Ports}}')" = '{"5432/tcp":[{"HostIp":"0.0.0.0","HostPort":"5433"},{"HostIp":"::","HostPort":"5433"}]}'
ORIGINAL_STOP_ATTEMPTED=1
docker --context desktop-linux stop --time 15 eventcheck-postgres-1
for attempt in $(seq 1 30); do
  if ! lsof -nP -iTCP:5433 -sTCP:LISTEN >/dev/null 2>&1; then break; fi
  [ "$attempt" -lt 30 ] || { echo '5433 did not become free; abort.' >&2; exit 1; }
  sleep 1
done
```

After the run-owned database resources are stopped/removed, require port 5433 to be free before restarting the original container. Recheck its ID and mount before `docker start`; then use bounded polling for health and verify the original mappings, mount, network, restart policy, and ID. If any identity differs, a foreign listener remains, or the container fails to become healthy, do not force changes; report the exact restoration state.

```sh
test -z "$(lsof -nP -iTCP:5433 -sTCP:LISTEN 2>/dev/null || true)"
test "$(docker --context desktop-linux inspect eventcheck-postgres-1 --format '{{.Id}}')" = "$EXPECTED_ORIGINAL_ID"
test "$(docker --context desktop-linux inspect eventcheck-postgres-1 --format '{{range .Mounts}}{{.Name}}:{{.Destination}}:rw={{.RW}} {{end}}')" = "$EXPECTED_ORIGINAL_VOLUME:/var/lib/postgresql/data:rw=true "
ORIGINAL_RESTORE_ATTEMPTED=1
docker --context desktop-linux start eventcheck-postgres-1
for attempt in $(seq 1 30); do
  health="$(docker --context desktop-linux inspect eventcheck-postgres-1 --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}')"
  [ "$health" = healthy ] && break
  [ "$attempt" -lt 30 ] || { echo 'Original PostgreSQL health check did not become healthy.' >&2; exit 1; }
  sleep 2
done
```

The executed runner must record these checks before and after the run without including container environment values. The original container must retain the same ID, named volume, `eventcheck_default` network and host port mappings. The disposable test DB must be removed before the original can bind port 5433 again.

## Proposed command sequence

This is the requestor-approved Phase 2B sequence for preliminary reproducibility on the exact candidate; actual results are recorded in the separate execution evidence after the run. Use a unique run suffix and preserve secrets in shell memory only. Expected setup result: one PostgreSQL 16 container under the unique Compose project, a new project-scoped network/volume, and connection identity `eventcheck_test/public`. Any mismatch is an abort, not a reason to weaken the guard.

```sh
set +x
set -euo pipefail
REPO="$(git rev-parse --show-toplevel)"
CANDIDATE=aae0d695b3d9cb914d6f9e252eb70d52095bebf0
DOCKER_CTX=desktop-linux
RUN_STAMP="$(date -u +%Y%m%dT%H%M%SZ | tr '[:upper:]' '[:lower:]')"
RUN_ID="${RUN_STAMP}-$(openssl rand -hex 16)"
TMP_BASE="${TMPDIR:?Set TMPDIR to a private writable temporary directory}"
WORKTREE="$TMP_BASE/eventcheck-issue100-p2b-$RUN_ID"
PROJECT="eventcheck-issue100-p2b-$RUN_ID"
IMAGE_TAG="$PROJECT:$CANDIDATE"
ENV_FILE="$TMP_BASE/eventcheck-issue100-p2b-$RUN_ID.env"
LOG_DIR="$TMP_BASE/eventcheck-issue100-p2b-$RUN_ID-logs"
MANIFEST="$LOG_DIR/run-manifest.txt"
WORKTREE_ATTEMPTED=0
COMPOSE_ATTEMPTED=0
IMAGE_BUILD_ATTEMPTED=0
ENV_FILE_ATTEMPTED=0
PREFLIGHT_PASSED=0
VERIFY_FAILURE=0
CLEANUP_FAILURE=0
ORIGINAL_CONTAINER=eventcheck-postgres-1
EXPECTED_ORIGINAL_ID=f4070893b50cbeed23e8283d5e341e0a5fd87b1945099703eb3d7887c6cbb661
ORIGINAL_MOUNTS=''
ORIGINAL_PORTS=''
ORIGINAL_NETWORKS=''
ORIGINAL_RESTART_POLICY=''
ORIGINAL_STOP_ATTEMPTED=0
ORIGINAL_RESTORE_ATTEMPTED=0
FIXTURE_BASELINE_READY=0

# Prevent inherited DB, libpq, Compose and Docker overrides from changing targets.
unset DATABASE_URL E2E_DATABASE_URL PGHOST PGDATABASE PGUSER PGPASSWORD PGPORT PGSERVICE PGSERVICEFILE
unset E2E_ORGANIZER_LOGIN E2E_PARTICIPANT_LOGIN E2E_ORGANIZER_PASSWORD E2E_PARTICIPANT_PASSWORD E2E_CAPTURE_EVIDENCE
unset POSTGRES_USER POSTGRES_PASSWORD POSTGRES_DB POSTGRES_PORT
unset COMPOSE_FILE COMPOSE_PROJECT_NAME COMPOSE_PROFILES COMPOSE_ENV_FILES COMPOSE_PATH_SEPARATOR COMPOSE_CONVERT_WINDOWS_PATHS
unset COMPOSE_PARALLEL_LIMIT COMPOSE_IGNORE_ORPHANS COMPOSE_REMOVE_ORPHANS COMPOSE_ANSI COMPOSE_STATUS_STDOUT COMPOSE_MENU
unset DOCKER_HOST DOCKER_CONTEXT
umask 077
test ! -e "$LOG_DIR"
mkdir -m 700 "$LOG_DIR"

run_step() {
  step_name="$1"; shift
  step_started="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  if "$@" > "$LOG_DIR/$step_name.log" 2>&1; then step_status=0; else step_status=$?; fi
  step_finished="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  printf '%s started=%s finished=%s exit=%s command=' "$step_name" "$step_started" "$step_finished" "$step_status" >> "$MANIFEST"
  printf '%q ' "$@" >> "$MANIFEST"
  printf '\noutput=%s/%s.log\n' "$LOG_DIR" "$step_name" >> "$MANIFEST"
  if [ "$step_status" -ne 0 ]; then VERIFY_FAILURE="$step_status"; return "$step_status"; fi
}

assert_port_unoccupied() {
  if port_output="$(lsof -nP -iTCP:"$1" -sTCP:LISTEN 2>&1)"; then lsof_status=0; else lsof_status=$?; fi
  if [ "$lsof_status" -eq 0 ] && [ -n "$port_output" ]; then return 1; fi
  if [ "$lsof_status" -ne 1 ] || [ -n "$port_output" ]; then return 2; fi
  assert_empty_docker_query "containers publishing port $1" docker --context "$DOCKER_CTX" ps --no-trunc --filter "publish=$1" --format '{{.ID}}'
}

assert_empty_docker_query() {
  query_name="$1"; shift
  if ! query_result="$("$@")"; then
    printf 'Docker query failed during preflight: %s\n' "$query_name" >&2
    return 1
  fi
  if [ -n "$query_result" ]; then
    printf 'Run namespace is already occupied (%s); preserve and inspect it.\n' "$query_name" >&2
    return 1
  fi
}

assert_run_namespace_free() {
  assert_empty_docker_query "Compose containers" docker --context "$DOCKER_CTX" ps -aq --filter "label=com.docker.compose.project=$PROJECT"
  assert_empty_docker_query "Compose volumes" docker --context "$DOCKER_CTX" volume ls -q --filter "label=com.docker.compose.project=$PROJECT"
  assert_empty_docker_query "Compose networks" docker --context "$DOCKER_CTX" network ls -q --filter "label=com.docker.compose.project=$PROJECT"
  assert_empty_docker_query "exact image tag" docker --context "$DOCKER_CTX" image ls -q "$IMAGE_TAG"
}

wait_for_postgres_ready() {
  for readiness_attempt in $(seq 1 30); do
    if docker --context "$DOCKER_CTX" compose --project-name "$PROJECT" --env-file "$ENV_FILE" --file "$WORKTREE/compose.db-only.yaml" exec -T postgres pg_isready -U eventcheck -d eventcheck_test >/dev/null 2>&1; then
      printf 'PostgreSQL ready on bounded attempt %s/30.\n' "$readiness_attempt"
      return 0
    fi
    if [ "$readiness_attempt" -lt 30 ]; then sleep 2; fi
  done
  printf 'PostgreSQL readiness failed after 30 attempts (60 seconds max).\n' >&2
  return 1
}

fixture_fingerprint() {
  node server/scripts/guarded-db-command.mjs -- node --input-type=module -e '
import { createHash } from "node:crypto";
import pg from "pg";
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000, query_timeout: 10000 });
try {
  await client.connect();
  for (const table of ["Attendance", "Event", "Registration", "Session", "User"]) {
    const result = await client.query(`SELECT to_jsonb(t) AS record FROM "${table}" AS t ORDER BY t.id`);
    const digest = createHash("sha256").update(JSON.stringify(result.rows.map(row => row.record))).digest("hex");
    console.log(`${table}|${result.rows.length}|${digest}`);
  }
} finally { await client.end().catch(() => {}); }
'
}

cleanup_run_owned_sessions() {
  # This delete is allowed only in the disposable run database after the
  # post-seed snapshot proves there were zero Sessions before tests.
  rg -F -q 'Session|0|' "$LOG_DIR/fixture-fingerprint-baseline.log" || return 1
  node server/scripts/guarded-db-command.mjs -- node --input-type=module -e '
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
try {
  const result = await prisma.session.deleteMany();
  console.log(`run_created_sessions_removed=${result.count}`);
} finally { await prisma.$disconnect(); }
'
}

stop_original_postgres() {
  current_id="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.Id}}')"
  current_state="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.State.Status}}')"
  current_health="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}')"
  current_mounts="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{json .Mounts}}')"
  current_ports="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{json .NetworkSettings.Ports}}')"
  current_networks="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{range $name, $config := .NetworkSettings.Networks}}{{$name}} {{end}}')"
  current_policy="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.HostConfig.RestartPolicy.Name}}')"
  [ "$current_id" = "$EXPECTED_ORIGINAL_ID" ] && [ "$current_state" = running ] && [ "$current_health" = healthy ] || return 1
  case "$current_mounts" in *'eventcheck_eventcheck-postgres-data'*'/var/lib/postgresql/data'*) ;; *) return 1 ;; esac
  case "$current_ports" in *'5433'*) ;; *) return 1 ;; esac
  [ "$current_networks" = "eventcheck_default " ] && [ "$current_policy" = unless-stopped ] || return 1
  ORIGINAL_MOUNTS="$current_mounts"; ORIGINAL_PORTS="$current_ports"; ORIGINAL_NETWORKS="$current_networks"; ORIGINAL_RESTART_POLICY="$current_policy"
  publishers="$(docker --context "$DOCKER_CTX" ps --no-trunc --filter publish=5433 --format '{{.ID}} {{.Names}}')"
  [ "$publishers" = "$EXPECTED_ORIGINAL_ID eventcheck-postgres-1" ] || return 1
  if established="$(lsof -nP -iTCP:5433 -sTCP:ESTABLISHED 2>&1)"; then
    [ -z "$established" ] || return 1
  else
    lsof_status=$?
    [ "$lsof_status" -eq 1 ] && [ -z "$established" ] || return 1
  fi
  ORIGINAL_STOP_ATTEMPTED=1
  docker --context "$DOCKER_CTX" stop --time 15 "$ORIGINAL_CONTAINER" >/dev/null
  for stop_attempt in $(seq 1 30); do
    if assert_port_unoccupied 5433; then return 0; fi
    if [ "$stop_attempt" -lt 30 ]; then sleep 1; fi
  done
  printf 'Port 5433 did not become free after stopping the approved container.\n' >&2
  return 1
}

restore_original_postgres() {
  [ "$ORIGINAL_STOP_ATTEMPTED" -eq 1 ] || return 0
  current_id="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.Id}}')" || return 1
  [ "$current_id" = "$EXPECTED_ORIGINAL_ID" ] || return 1
  current_state="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.State.Status}}')" || return 1
  if [ "$current_state" != running ]; then
    assert_port_unoccupied 5433 || return 1
    ORIGINAL_RESTORE_ATTEMPTED=1
    docker --context "$DOCKER_CTX" start "$ORIGINAL_CONTAINER" >/dev/null || return 1
  fi
  for restore_attempt in $(seq 1 30); do
    current_health="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}')" || return 1
    [ "$current_health" = healthy ] && break
    [ "$restore_attempt" -lt 30 ] || return 1
    sleep 2
  done
  [ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.Id}}')" = "$EXPECTED_ORIGINAL_ID" ] || return 1
  [ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{json .Mounts}}')" = "$ORIGINAL_MOUNTS" ] || return 1
  [ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{json .NetworkSettings.Ports}}')" = "$ORIGINAL_PORTS" ] || return 1
  [ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{range $name, $config := .NetworkSettings.Networks}}{{$name}} {{end}}')" = "$ORIGINAL_NETWORKS" ] || return 1
  [ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.HostConfig.RestartPolicy.Name}}')" = "$ORIGINAL_RESTART_POLICY" ] || return 1
  assert_port_unoccupied 3101 && assert_port_unoccupied 5178
}

verify_fixture_fingerprint() {
  if [ "$FIXTURE_BASELINE_READY" -ne 1 ]; then
    printf 'Fixture integrity NOT VERIFIED: baseline snapshot was not captured before tests.\n' >> "$MANIFEST"
    return 1
  fi
  if ! fixture_fingerprint > "$LOG_DIR/fixture-fingerprint-after.log" 2>> "$MANIFEST"; then return 1; fi
  if cmp -s "$LOG_DIR/fixture-fingerprint-baseline.log" "$LOG_DIR/fixture-fingerprint-after.log"; then
    printf 'Run fixture row counts and fingerprints match the post-seed baseline.\n' >> "$MANIFEST"
    return 0
  fi
  printf 'Run fixture row fingerprints differ from the post-seed baseline.\n' >> "$MANIFEST"
  return 1
}

cleanup() {
  original_status=$?
  trap - EXIT INT TERM HUP
  set +e
  printf 'cleanup_started=%s original_exit=%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$original_status" >> "$MANIFEST"

  cleanup_step() {
    cleanup_name="$1"; shift
    cleanup_started="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    if "$@" >> "$MANIFEST" 2>&1; then cleanup_status=0; else cleanup_status=$?; fi
    cleanup_finished="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    printf 'cleanup_step=%s started=%s finished=%s exit=%s\n' "$cleanup_name" "$cleanup_started" "$cleanup_finished" "$cleanup_status" >> "$MANIFEST"
    if [ "$cleanup_status" -ne 0 ]; then CLEANUP_FAILURE=1; fi
  }

  if ! docker --context "$DOCKER_CTX" info >/dev/null 2>> "$MANIFEST"; then
    CLEANUP_FAILURE=1
    printf 'Docker engine unavailable during cleanup; Docker resources were preserved.\n' >> "$MANIFEST"
  fi

  # The preflight must prove this unique project was absent. If Compose was
  # attempted, inspect only its project-labelled resources and remove only
  # that explicit project; preserve anything whose ownership is ambiguous.
  if [ "$COMPOSE_ATTEMPTED" -eq 1 ]; then
    cleanup_step run-owned-session-cleanup cleanup_run_owned_sessions
    cleanup_step fixture-state-before-db-removal verify_fixture_fingerprint
    if owned_containers="$(docker --context "$DOCKER_CTX" ps -aq --filter "label=com.docker.compose.project=$PROJECT" 2>> "$MANIFEST")" && owned_volumes="$(docker --context "$DOCKER_CTX" volume ls -q --filter "label=com.docker.compose.project=$PROJECT" 2>> "$MANIFEST")" && owned_networks="$(docker --context "$DOCKER_CTX" network ls -q --filter "label=com.docker.compose.project=$PROJECT" 2>> "$MANIFEST")"; then
      if [ -n "$owned_containers$owned_volumes$owned_networks" ]; then
        cleanup_step compose-project-down docker --context "$DOCKER_CTX" compose --project-name "$PROJECT" --env-file "$ENV_FILE" --file "$WORKTREE/compose.db-only.yaml" down --volumes --remove-orphans
      fi
      if remaining_containers="$(docker --context "$DOCKER_CTX" ps -aq --filter "label=com.docker.compose.project=$PROJECT" 2>> "$MANIFEST")" && remaining_volumes="$(docker --context "$DOCKER_CTX" volume ls -q --filter "label=com.docker.compose.project=$PROJECT" 2>> "$MANIFEST")" && remaining_networks="$(docker --context "$DOCKER_CTX" network ls -q --filter "label=com.docker.compose.project=$PROJECT" 2>> "$MANIFEST")"; then
        if [ -n "$remaining_containers$remaining_volumes$remaining_networks" ]; then CLEANUP_FAILURE=1; printf 'Run-labelled Compose resources remain; preserved for owner review.\n' >> "$MANIFEST"; fi
      else
        CLEANUP_FAILURE=1
        printf 'Could not verify removal of run-labelled Compose resources.\n' >> "$MANIFEST"
      fi
    else
      CLEANUP_FAILURE=1
      printf 'Could not enumerate run-labelled Compose resources; none were removed.\n' >> "$MANIFEST"
    fi
  fi

  # A build failure can leave the exact unique tag partially created.
  if [ "$IMAGE_BUILD_ATTEMPTED" -eq 1 ] && docker --context "$DOCKER_CTX" image inspect "$IMAGE_TAG" >/dev/null 2>&1; then
    cleanup_step exact-image-remove docker --context "$DOCKER_CTX" image rm "$IMAGE_TAG"
    if docker --context "$DOCKER_CTX" image inspect "$IMAGE_TAG" >/dev/null 2>&1; then CLEANUP_FAILURE=1; printf 'The unique build tag remains after removal attempt.\n' >> "$MANIFEST"; fi
  fi

  if [ "$ORIGINAL_STOP_ATTEMPTED" -eq 1 ]; then
    cleanup_step restore-original-postgres restore_original_postgres
  fi

  # Compare pre-existing resources after removing only this run's project.
  if docker --context "$DOCKER_CTX" ps --no-trunc --format '{{.ID}} {{.Names}} {{.Ports}}' > "$LOG_DIR/container-snapshot-after.log" 2>> "$MANIFEST"; then
    if ! cmp -s "$LOG_DIR/existing-container-snapshot.log" "$LOG_DIR/container-snapshot-after.log"; then CLEANUP_FAILURE=1; printf 'Pre-existing container snapshot changed; preserved all non-run resources for owner review.\n' >> "$MANIFEST"; fi
  else
    CLEANUP_FAILURE=1
    printf 'Could not compare pre-existing container snapshot.\n' >> "$MANIFEST"
  fi
  if docker --context "$DOCKER_CTX" volume ls --format '{{.Name}} {{.Driver}}' > "$LOG_DIR/volume-snapshot-after.log" 2>> "$MANIFEST"; then
    if ! cmp -s "$LOG_DIR/existing-volume-snapshot.log" "$LOG_DIR/volume-snapshot-after.log"; then CLEANUP_FAILURE=1; printf 'Pre-existing volume snapshot changed; no further Docker cleanup attempted.\n' >> "$MANIFEST"; fi
  else
    CLEANUP_FAILURE=1
    printf 'Could not compare pre-existing volume snapshot.\n' >> "$MANIFEST"
  fi
  if docker --context "$DOCKER_CTX" network ls --no-trunc --format '{{.ID}} {{.Name}} {{.Driver}} {{.Scope}}' > "$LOG_DIR/network-snapshot-after.log" 2>> "$MANIFEST"; then
    if ! cmp -s "$LOG_DIR/existing-network-snapshot.log" "$LOG_DIR/network-snapshot-after.log"; then CLEANUP_FAILURE=1; printf 'Pre-existing network snapshot changed; no further Docker cleanup attempted.\n' >> "$MANIFEST"; fi
  else
    CLEANUP_FAILURE=1
    printf 'Could not compare pre-existing network snapshot.\n' >> "$MANIFEST"
  fi
  if [ "$PREFLIGHT_PASSED" -eq 1 ]; then
    for port in 3101 5178; do
      if ! assert_port_unoccupied "$port"; then
        CLEANUP_FAILURE=1
        printf 'Listener remains on port %s; process preserved for owner review.\n' "$port" >> "$MANIFEST"
      fi
    done
  fi

  # Remove only a registered worktree at the exact run path, and never force it.
  if [ "$WORKTREE_ATTEMPTED" -eq 1 ] && git -C "$REPO" worktree list --porcelain | rg -F -q "worktree $WORKTREE"; then
    if [ -d "$WORKTREE" ] && [ "$(git -C "$WORKTREE" rev-parse HEAD 2>/dev/null)" = "$CANDIDATE" ] && [ -z "$(git -C "$WORKTREE" status --porcelain --untracked-files=all 2>/dev/null)" ]; then
      cleanup_step exact-worktree-remove git -C "$REPO" worktree remove "$WORKTREE"
    else
      printf 'Preserved worktree for owner review: path/content is not confirmed clean and run-owned.\n' >> "$MANIFEST"
      CLEANUP_FAILURE=1
    fi
  elif [ "$WORKTREE_ATTEMPTED" -eq 1 ] && [ -e "$WORKTREE" ]; then
    printf 'Preserved unregistered worktree path for owner review: %s\n' "$WORKTREE" >> "$MANIFEST"
    CLEANUP_FAILURE=1
  fi

  if [ "$ENV_FILE_ATTEMPTED" -eq 1 ] && [ -f "$ENV_FILE" ]; then
    cleanup_step run-env-file-remove rm -- "$ENV_FILE"
  fi
  unset P2B_DB_PASSWORD P2B_ORGANIZER_PASSWORD P2B_PARTICIPANT_PASSWORD DATABASE_URL E2E_DATABASE_URL SEED_ORGANIZER_PASSWORD SEED_PARTICIPANT_PASSWORD
  printf 'cleanup_finished=%s cleanup_exit=%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$CLEANUP_FAILURE" >> "$MANIFEST"

  # Keep the original verification failure. A cleanup-only failure is nonzero.
  if [ "$original_status" -eq 0 ] && [ "$VERIFY_FAILURE" -ne 0 ]; then original_status="$VERIFY_FAILURE"; fi
  if [ "$original_status" -eq 0 ] && [ "$CLEANUP_FAILURE" -ne 0 ]; then original_status=1; fi
  exit "$original_status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Record tool versions before installation; require the CI reference runtime.
run_step node-version node --version
run_step npm-version npm --version
run_step node-major-check node -e 'if (process.versions.node.split(".")[0] !== "24") process.exit(1)'

# Preflight resources before creating even the disposable worktree.
run_step docker-engine docker --context "$DOCKER_CTX" info --format '{{.Name}} {{.OSType}} {{.OperatingSystem}}'
run_step existing-container-snapshot docker --context "$DOCKER_CTX" ps --no-trunc --format '{{.ID}} {{.Names}} {{.Ports}}'
run_step existing-volume-snapshot docker --context "$DOCKER_CTX" volume ls --format '{{.Name}} {{.Driver}}'
run_step existing-network-snapshot docker --context "$DOCKER_CTX" network ls --no-trunc --format '{{.ID}} {{.Name}} {{.Driver}} {{.Scope}}'
assert_port_unoccupied 3101
assert_port_unoccupied 5178

run_step original-container-identity docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.Id}}|{{.State.Status}}|{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}|{{json .Mounts}}|{{json .NetworkSettings.Ports}}|{{range $name, $config := .NetworkSettings.Networks}}{{$name}} {{end}}|{{.HostConfig.RestartPolicy.Name}}'
ORIGINAL_MOUNTS="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{json .Mounts}}')"
ORIGINAL_PORTS="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{json .NetworkSettings.Ports}}')"
ORIGINAL_NETWORKS="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{range $name, $config := .NetworkSettings.Networks}}{{$name}} {{end}}')"
ORIGINAL_RESTART_POLICY="$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.HostConfig.RestartPolicy.Name}}')"
[ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.Id}}')" = "$EXPECTED_ORIGINAL_ID" ]
[ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{.State.Status}}')" = running ]
[ "$(docker --context "$DOCKER_CTX" inspect "$ORIGINAL_CONTAINER" --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}')" = healthy ]
case "$ORIGINAL_MOUNTS" in *'eventcheck_eventcheck-postgres-data'*'/var/lib/postgresql/data'*) ;; *) exit 1 ;; esac
case "$ORIGINAL_PORTS" in *'5433'*) ;; *) exit 1 ;; esac
[ "$ORIGINAL_NETWORKS" = "eventcheck_default " ] && [ "$ORIGINAL_RESTART_POLICY" = unless-stopped ]
publishers="$(docker --context "$DOCKER_CTX" ps --no-trunc --filter publish=5433 --format '{{.ID}} {{.Names}}')"
[ "$publishers" = "$EXPECTED_ORIGINAL_ID eventcheck-postgres-1" ]

# Select and inspect the unique Compose project before creation.
assert_run_namespace_free
PREFLIGHT_PASSED=1

# Abort if target directory exists; then create a detached worktree at exact SHA.
test ! -e "$WORKTREE"
WORKTREE_ATTEMPTED=1
git -C "$REPO" worktree add --detach "$WORKTREE" "$CANDIDATE"
test "$(git -C "$WORKTREE" rev-parse HEAD)" = "$CANDIDATE"
test -z "$(git -C "$WORKTREE" status --porcelain)"
test ! -e "$WORKTREE/.env"

cd "$WORKTREE"
run_step npm-ci npm ci
run_step playwright-version npx playwright --version
# Inspect installed browsers; if Chromium is missing, install it because this
# request authorizes running Playwright. This only installs a local browser.
run_step playwright-install-list npx playwright install --list
if ! rg -q 'chromium|chrome' "$LOG_DIR/playwright-install-list.log"; then
  run_step playwright-install-chromium npx playwright install chromium
fi
```

For the approved run, create a 0600 temporary Compose environment file outside the worktree using a newly generated random password (hex encoding avoids URL escaping). Set `POSTGRES_USER=eventcheck`, `POSTGRES_DB=eventcheck_test`, `POSTGRES_PORT=127.0.0.1:5433`, and that run-only password. This binds the database only to loopback while preserving the repository's required port. Never copy `.env.example` values into a shared environment, and never put generated values into committed evidence.

```sh
umask 077
# Generate run-only random values in shell memory. Keep shell tracing disabled.
P2B_DB_PASSWORD="$(openssl rand -hex 24)"
P2B_ORGANIZER_PASSWORD="$(openssl rand -hex 24)"
P2B_PARTICIPANT_PASSWORD="$(openssl rand -hex 24)"
# Create the run-scoped Compose file outside the repository with mode 0600.
ENV_FILE="$TMP_BASE/eventcheck-issue100-p2b-$RUN_ID.env"
test ! -e "$ENV_FILE"
ENV_FILE_ATTEMPTED=1
printf 'POSTGRES_USER=eventcheck\nPOSTGRES_PASSWORD=%s\nPOSTGRES_DB=eventcheck_test\nPOSTGRES_PORT=127.0.0.1:5433\n' "$P2B_DB_PASSWORD" > "$ENV_FILE"
chmod 600 "$ENV_FILE"
# Refresh pre-run snapshots immediately before the approved interruption.
assert_port_unoccupied 3101
assert_port_unoccupied 5178
run_step existing-container-snapshot docker --context "$DOCKER_CTX" ps --no-trunc --format '{{.ID}} {{.Names}} {{.Ports}}'
run_step existing-volume-snapshot docker --context "$DOCKER_CTX" volume ls --format '{{.Name}} {{.Driver}}'
run_step existing-network-snapshot docker --context "$DOCKER_CTX" network ls --no-trunc --format '{{.ID}} {{.Name}} {{.Driver}} {{.Scope}}'
assert_run_namespace_free
run_step stop-approved-original-postgres stop_original_postgres
COMPOSE_ATTEMPTED=1
run_step postgres-compose-up docker --context "$DOCKER_CTX" compose --project-name "$PROJECT" --env-file "$ENV_FILE" --file compose.db-only.yaml up -d postgres
run_step postgres-compose-ps docker --context "$DOCKER_CTX" compose --project-name "$PROJECT" --env-file "$ENV_FILE" --file compose.db-only.yaml ps
run_step postgres-readiness wait_for_postgres_ready
run_step postgres-startup-log docker --context "$DOCKER_CTX" compose --project-name "$PROJECT" --env-file "$ENV_FILE" --file compose.db-only.yaml logs --no-color --tail=100 postgres
```

Set shell-only `DATABASE_URL` and `E2E_DATABASE_URL` using the run-scoped `P2B_DB_PASSWORD` generated above, targeting only `127.0.0.1:5433/eventcheck_test?schema=public`. Do not paste the resolved credential or full connection URL into documentation or evidence. Set `NODE_ENV=test` and run only guarded setup commands; do not print environment values or process lists that include them.

```sh
export DATABASE_URL="postgresql://eventcheck:${P2B_DB_PASSWORD}@127.0.0.1:5433/eventcheck_test?schema=public"
export E2E_DATABASE_URL="$DATABASE_URL"
export NODE_ENV=test
export SEED_ORGANIZER_PASSWORD="$P2B_ORGANIZER_PASSWORD"
export SEED_PARTICIPANT_PASSWORD="$P2B_PARTICIPANT_PASSWORD"
export E2E_API_PORT=3101
export E2E_WEB_PORT=5178

# Generate/validate Prisma artifacts. The guard verifies target identity before
# every migration/seed/test operation and logs eventcheck_test/public.
run_step prisma-generate npm run prisma:generate
run_step prisma-validate node server/scripts/guarded-db-command.mjs -- npm run prisma:validate
run_step database-identity node server/scripts/guarded-db-command.mjs -- node -e 'console.log("Database identity preflight passed")'
run_step migrations node server/scripts/guarded-db-command.mjs -- npm exec -- prisma migrate deploy --schema server/prisma/schema.prisma
run_step seed node server/scripts/guarded-db-command.mjs -- npm run db:seed --workspace=server
run_step fixture-fingerprint-baseline fixture_fingerprint
FIXTURE_BASELINE_READY=1

# Unit checks without a database URL; database-backed skips must be reported.
run_step server-unit env -u DATABASE_URL -u E2E_DATABASE_URL npm test --workspace=server -- --run
run_step client-unit npm test --workspace=client -- --run
run_step typecheck npm run typecheck
run_step production-build npm run build

# Guarded database suites and browser tests against this dedicated test DB.
run_step postgres-integration node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace=server
run_step playwright-e2e npm run test:e2e

# Local root Docker build only; do not push or deploy.
IMAGE_BUILD_ATTEMPTED=1
run_step docker-image-build docker --context "$DOCKER_CTX" build --tag "$IMAGE_TAG" .
```

The `.env`-less detached worktree receives controlled database and seed values through this shell only. `E2E_API_PORT=3101` and `E2E_WEB_PORT=5178` are explicit; Playwright config/global setup rejects a non-isolated database and occupied ports. The `run_step` wrapper writes each command's output to a separate file under the unique `LOG_DIR` and records UTC start/end times, command, and exit code in the manifest. Capture actual pass/fail/skip counts from the corresponding saved output; do not infer counts from a successful command wrapper. Logs remain outside the repo for review and must be sanitized before any evidence is copied into the repository. Never log `env`, full database URLs, generated passwords, session tokens, or private data. A successful build/test is not final-release or product-acceptance evidence.

Run verification commands as individually recorded steps. The `EXIT`, `INT`, and `TERM` traps must be installed before creating the worktree, temporary env file, Compose resources, or build tag. On setup, test, or build failure, the shell exits through cleanup: it examines only resources carrying the unique run project label/tag, attempts each independently, preserves anything whose ownership is unclear, and records every cleanup result. It uses no broad prune, `git clean`, or forced worktree removal. The trap preserves the original nonzero verification exit even if cleanup also fails; if verification succeeded but cleanup fails, the final command status must be nonzero. An incomplete cleanup is reported and left for owner review rather than hidden.

## Expected evidence and cleanup

Capture a run manifest with UTC/local timestamps, exact candidate SHA, clean worktree state, tool versions, Compose project/container/volume identifiers, port checks, database identity `eventcheck_test/public`, migration result, per-command exit code/counts, and cleanup result. Preserve raw `LOG_DIR` outside the repository for local review; do not copy raw logs into the repository. The sanitized execution summary is recorded in [Phase 2B reproducibility evidence](phase-2b-reproducibility-evidence.md) and `evidence/issue-100/`.

After all commands exit, the installed trap performs cleanup even after a nonzero setup/test/build command or a signal. It attempts each scoped cleanup independently, records each result, and uses no `--force`. It checks the unique project label and image tag, removes only this run's Compose project/volume/network and exact image tag, and removes the detached worktree only when the registered path and candidate SHA match and Git reports it clean. If Docker, worktree identity, resource labels, or generated-file state is ambiguous, it preserves that resource and marks cleanup failed. The run log directory is intentionally retained until the evidence is reviewed. A test/build failure's original exit code is preserved; a cleanup-only failure returns nonzero.

Generated dependency/build/test files belong only to the exact disposable worktree. `npm ci` artifacts ignored by Git are removed when that worktree is removed. If a command creates a non-ignored file, cleanup does not delete it by pattern or broad directory operation: record the path and preserve the worktree for owner review. Remove an artifact only after confirming its exact path, run ownership, and that it is not a pre-existing file; otherwise report cleanup as incomplete. This handles generated files safely after failed setup, tests, or image builds.

After tests, use checks scoped to the disposable test database and confirm fixture cleanup before disposing of that database. The new database's post-seed baseline must show zero `Session`, `Event`, `Registration`, and `Attendance` rows (the two synthetic seed `User` rows are expected). After test execution, remove only `Session` rows when the recorded baseline proves there were zero before tests; all such sessions are run-created. Then compare table counts and SHA-256 fingerprints with the post-seed baseline. Do not query the existing development database. Capture preflight container, volume, and network snapshots (IDs/names, container port mappings; no environment values), then compare equivalent post-cleanup snapshots. Any change involving pre-existing resources is a blocker; do not try to restore it by stopping or modifying resources. The Compose project uses a 128-bit random run ID and must have been absent before startup.

If the `EXIT` trap itself cannot run, do not improvise cleanup. Re-verify the exact run project label, temporary-file path, image tag, and clean worktree identity first; perform only their individually scoped cleanup. Never infer ownership from a similar name or use broad cleanup.

Do not run `docker system prune`, broad volume/image deletion, `git clean`, or `git worktree remove --force`. Docker build cache may remain in the local engine and is intentionally not pruned because broad cache cleanup can affect unrelated builds. If a command fails, a fixture remains, cleanup fails, or a resource label/tag does not match the unique run, stop and preserve the resource for owner review instead of broad cleanup.

## Phase 2B decision gate

The requestor authorized and completed the original preliminary run against candidate `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`, as recorded in [Phase 2B reproducibility evidence](phase-2b-reproducibility-evidence.md). The separate 2026-12-11 run against integrated staging candidate `7b6830ea93cfb741d1eaa66e09130494ea6d8455` is recorded in the linked candidate report. Neither reproducibility run itself establishes UAT or broader team acceptance. Team 47's later conditional UAT decision is separately recorded for `c6c86bb` / `eventcheck-00019-tfk`; these reproducibility results do not close Issue #99 deployment/recovery, FD-08's 18 recorded gaps, F-08 contract acceptance, or Final Delivery DoD.

## Original Phase 2B execution outcome — `aae0` candidate, 2026-12-10

The original candidate run and retained-log hashes are documented in the [full execution report](phase-2b-reproducibility-evidence.md), the sanitized [run summary](evidence/issue-100/phase-2b-run-2026-12-10.md), and the [sanitized source excerpts](evidence/issue-100/phase-2b-sanitized-excerpts.md). The first attempt failed before database setup because its generated Compose project name contained uppercase characters; a subsequent full test run required session cleanup after its fixture audit found test-created sessions. Both original attempts remain unchanged in their retained log directories. The successful `aae0` run's 44 manifest steps and fixture/resource cleanup passed, but its top-level runner exit was not recorded; therefore that historical run remains provisional. A separate integrated-candidate run was subsequently completed on 2026-12-11 and is recorded below.

### Plan, executed runner, and corrected reusable procedure

These are distinct artifacts and must not be conflated:

1. **Original proposed plan:** the initial draft described a PostgreSQL `md5(string_agg(...))` fingerprint and did not include cleanup of test-created Sessions. That draft was not the implementation used for the successful execution.
2. **Executed runner:** the run-scoped local runner was available for review; its machine-specific path is omitted. Its fingerprint is Node SHA-256 over JSON-serialized, ID-ordered `to_jsonb` rows; it requires an empty post-seed Session baseline and removes only then-proven run-created Session rows through the guarded database command before the final comparison. It also checks for established TCP connections to 5433 before stopping the original container. The execution manifest did not record this runner's hash; a review-time hash and its limitation are recorded in the evidence report. The complete ephemeral container ID was not captured.
3. **Corrected reusable procedure:** the plan's code and guard descriptions have now been aligned to the inspected runner and successful manifest: lowercase Compose project identifier, connection guard, exact `eventcheck_test/public` identity, zero-Session post-seed baseline, guarded cleanup of run-created Sessions, row-count/SHA-256 comparison before disposable-volume removal, then original-container restoration and identity checks. These documentation corrections do not retroactively alter the successful execution record or assert a fresh run.

The manifest's 52-second window spans only its first timed step at `17:40:30Z` to final cleanup at `17:41:22Z`; runner start and full process duration are not recorded. The two earlier failed setup/cleanup attempts remain separately classified in the execution report. They are not product failures.

## Integrated staging candidate: CI evidence and local-run context

The original Phase 2B run above remains tied to `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`; do not relabel it as a run on the latest source. Fresh remote inspection found `main=5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` and `sprint-3-staging=7b6830ea93cfb741d1eaa66e09130494ea6d8455`, tree `d45b7973ccf60049a9704ad7b33ab550656d30a2`. Staging contains merged PRs #115, #112, #119, and #116. The latter adds the production server-clock changes and boundary tests; they are not in the recorded main/deployed source.

The exact integrated tree has CI evidence from [run 48728877368](https://github.com/Ttime52/EventCheck/actions/runs/48728877368): workflow `CI & Docker Build`, event `pull_request`, head `63c54c9e7f3fe3264a79eda88d5d5d6e24d40c62`, base `3599ce7bedf20bb60dc7129515d133c9f8f9b4a3`, generated merge `9d868ce1660bb5e036873e1f749cd30713a5ed26`. The generated merge and actual staging merge `7b6830…` share both parents and tree `d45b7973…`. CI passed its isolated migrations/seed, server unit, PostgreSQL integration, frontend tests/typecheck/build, Playwright, and Docker build. Counts: server unit 64 passed / 107 database-dependent skipped; PostgreSQL integration 107 passed; frontend 40 passed; Playwright 31 passed. F-04 passed 7/7 in integration. This is integrated-tree CI, not the Phase 2B local clean-worktree execution and not a deployment/release result.

PR #113 remains OPEN/DRAFT remotely at old head `43235f9851974d13f5186a320a84959773d3d1c5`, with its previous failing CI run `48610844133`. This checkout is on `docs/100-final-reproducibility-dod`; a no-commit merge of `origin/sprint-3-staging` is staged locally, but no merge commit or push has been made. The PR's remote head/checks are therefore unchanged. The historical F-02 failure is confirmed; the hypothesized fetch-response ordering race is still **unconfirmed**. The test-only correction from PR #119 is present in staging and passed the current integrated CI frontend job.

### Completed clean reproducibility run for integrated candidate

The approved run was executed in a clean detached worktree at exact commit `7b6830ea93cfb741d1eaa66e09130494ea6d8455` / tree `d45b7973ccf60049a9704ad7b33ab550656d30a2`. It used a run-scoped loopback-bound PostgreSQL project, the guarded `eventcheck_test/public` database, seven versioned migrations, synthetic seeding, test/build/audit commands, and fixture/resource cleanup. The full run manifest records runner exit 0 and the full disposable container ID. Results and raw-log hashes are in the [2026-12-11 run report](evidence/issue-100/phase-2b-integrated-clean-run-2026-12-11.md); do not relabel the original `aae0` record. The local test image was not pushed or deployed. This closes only the clean reproducibility evidence item for this staging candidate; final release regression, UAT, security disposition, deployment, recovery, and product acceptance remain separate.

Record Node/npm and Docker context/engine identity, hash package-lock files, verify the isolated database target as `127.0.0.1:5433/eventcheck_test?schema=public`, apply only the seven checked-in migrations through the guard, seed synthetic accounts, and capture a zero-Session fixture baseline. Use unique run-owned Docker project/volume/image tag and bounded readiness polling. Do not copy the checkout `.env`, print credentials, or query any shared/production database. Capture per-step exit codes/counts and fixture fingerprints before removing the disposable database; restore and verify any separately authorized original container after cleanup.

Reference clean-run commands (use the run-scoped environment and guards; the 2026-12-11 exact invocations and exit/count results are in the linked run report):

```sh
npm ci
npm run prisma:generate
npm run prisma:validate
env -u DATABASE_URL -u E2E_DATABASE_URL npm test --workspace=server -- --run
npm test --workspace=client -- --run
NODE_ENV=test node server/scripts/guarded-db-command.mjs -- npm exec -- prisma migrate deploy --schema server/prisma/schema.prisma
NODE_ENV=test node server/scripts/guarded-db-command.mjs -- npm run db:seed --workspace=server
node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace=server
npm run test:e2e
npm run typecheck
npm run build
docker --context "$DOCKER_CTX" build --tag "$RUN_OWNED_IMAGE_TAG" .
npm audit
npm audit --omit=dev
git diff --check
```

The command block above remains the reproducible procedure reference; actual commands and results for the integrated candidate are recorded in the 2026-12-11 run report. The audit commands are a fresh dependency assessment, not permission to change dependencies or lockfiles. The guarded commands used only the new disposable database. The run retained sanitized evidence, manifest, candidate/tree and lockfile hashes, results/counts, and cleanup verification. Both npm audits returned nonzero due to documented advisories; they are findings, not test/build failures, and remain a release disposition item. Any nonzero setup/test/verification/cleanup step, database identity mismatch, fixture fingerprint difference, or unclear resource ownership remains NOT PASS and an abort/review condition.

The 2026-12-11 run completed `npm ci`, guarded migration/seed and verification, fresh audits, image build/inspection, and cleanup on the integrated staging tree. The final documentation/traceability review and teammate review remain. The run itself took 97 seconds from runner start to recorded finish; this is an observed duration for this host and cache state, not a general estimate.
