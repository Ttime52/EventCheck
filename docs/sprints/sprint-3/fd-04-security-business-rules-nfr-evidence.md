# FD-04 — Security, Business Rules, and NFR Verification

- **Issue:** [#94](https://github.com/Ttime52/EventCheck/issues/94)
- **Snapshot updated:** 2026-12-05 (Asia/Bangkok); Phase 1 baseline audit was 2026-12-04.
- **Branch at verification:** `feature/94-final-security-nfr-verification`
- **Tested integrated source:** `b1368bf4002960953fba8fd58e9469a258e1ed97`
- **Integrated base:** `origin/sprint-3-staging` at the same SHA; clean before verification.
- **Evidence state:** uncommitted working-tree evidence. Phase 1, Phase 2, Phase 3, and final-regression executions are separately dated below. No production application behavior, schema, migration, dependency, or accepted business rule changed. The F-03 integration fixture now derives a future event time from the test run; its business assertions are unchanged. The NFR-07 runner now explicitly rejects duplicate successful response IDs and requires exact response-ID-to-persisted-row reconciliation; because this changes a benchmark acceptance assertion, the NFR-07 workload is rerun and recorded separately below. The seeded-row comparison covers only `id`, `eventId`, `participantId`, and `status`, not every persisted column. Linked contracts/status documents and the SRS were clarified; three verification/support scripts are present in this worktree.

This report verifies the current integrated local baseline. It does not claim full feature, contract, independent UAT, release, deployed-system, or product acceptance. `PASS` means the stated behavior was exercised on this local source/database or by the cited inspection; it does not upgrade a draft contract or substitute for a separate release gate.

## 1. Baseline, scope, and current GitHub status

At the start of the audit, `git status --short --branch` showed only `## feature/94-final-security-nfr-verification`. `git rev-parse HEAD` returned `b1368bf4002960953fba8fd58e9469a258e1ed97`; no upstream was configured. The checked-out `sprint-3-staging` and `origin/sprint-3-staging` refs also pointed to that commit. It is merge commit PR #103, with parent `115ce97bc4360ca189381b1b26bb91cd1fc2f686` and merged PR #103 head `fc7651586ba4f06a1ca3a455169339ec32c79616`.

| Issue / PR | Verified status on 2026-12-04 | Relevance to FD-04 |
|---|---|---|
| Issue #94 | OPEN; assigned to `KwanchanokThungsuk`; no FD-04 PR exists in this checkout. | Current verification/evidence task; independent teammate review remains required. |
| Issue #92 / PR #102 | Issue CLOSED; PR MERGED 2026-12-04 at `115ce97bc4360ca189381b1b26bb91cd1fc2f686`; PR head `ea1d123c91e804f44015a6f7686e77e9914a7564`. | F-08 concurrency and summary evidence is present in the integrated source. |
| Issue #93 / PR #103 | Issue CLOSED; PR MERGED 2026-12-04 at `b1368bf4002960953fba8fd58e9469a258e1ed97`; PR head `fc7651586ba4f06a1ca3a455169339ec32c79616`. | F-08 lifecycle browser coverage is present; its 31-test browser suite was rerun below. |
| Issue #98 | OPEN. | CI workflow does not target `sprint-3-staging`; no current PR status checks are reported for the merged PRs (`statusCheckRollup` empty). Candidate-specific CI remains unverified. |
| Issue #99 | OPEN. | Owns final release, current GCP deployment identity, and deployed persistence verification. |
| Issue #100 | OPEN. | Owns reproducibility, remaining technical-debt disposition, and final product DoD. |

The F-08 v0.8 contract remains a draft. The team-approved D-10/BR-18 summary policy and the scoped TEST-F08-04 verification method are recorded separately; neither is full F-08 contract or feature acceptance. F-01 through F-07 contracts and their decisions remain as recorded in their documents. D-12 targets for NFR-05, NFR-07 and NFR-08 were accepted on 2026-12-04 based on the requestor's confirmation of an out-of-GitHub teammate agreement. The underlying offline conversation was not inspected. @Ttime52 explicitly confirmed these scoped targets in PR #104 on 2026-12-05; that confirmation is not PR approval.

### Requirement and contract sources inspected

- [`srs.md`](../../srs.md): FR-01–FR-23, BR-01–BR-18, NFR-01–NFR-12, Q-01–Q-11, and D-01–D-13.
- [`system-sds.md`](../../system-sds.md): authentication, authorization, workflows, data integrity, deployment responsibilities, and shared SR-01–SR-06.
- [`features.md`](../../features.md) and [`traceability.md`](../../traceability.md): feature allocation, requirement links, and verification status.
- Feature contracts: [F-01](../sprint-1/f-01-authentication.md), [F-02](../sprint-1/f-02-event-publishing.md), [F-03](../sprint-1/f-03-event-registration.md), [F-04](../sprint-1/f-04-organizer-registrations.md), [F-05](../sprint-2/f-05-capacity-deadline.md), [F-06](../sprint-2/f-06-registration-cancellation.md), [F-07](../sprint-2/f-07-organizer-check-in.md), and [F-08](f-08-registration-attendance-summary.md).
- Sprint 1/Sprint 2 AC evidence, [F-07 evidence](../sprint-2/f-07-verification-evidence.md), [FD-02 evidence](fd-02-concurrency-evidence.md), [FD-03 browser evidence](fd-03-e2e-evidence.md), [Sprint 3 remaining work](remaining-work.md), [Lab 7 evidence](../../labs/lab-07/l7-03-red-test-evidence.md), and [dependency risk assessment](../../security/f-01-dependency-risk-assessment.md).

## 2. Database safety and execution identity

The database-backed integration runner (`server/scripts/integration-check.mjs`) accepts only PostgreSQL at `127.0.0.1:5433`, database `eventcheck_test`, schema `public`; it connects and independently checks `current_database()` and `current_schema()` before launching suites. Before execution, the effective URL source was the repository `.env` `E2E_DATABASE_URL`; shell `DATABASE_URL` was absent. The URL was parsed without printing credentials and passed the exact guard. A read-only identity query confirmed `eventcheck_test/public`; the Prisma ledger had seven finished migrations and zero unfinished/rolled-back migrations. No migration, reset, seed, or development/UAT/production database operation was run.

The Playwright configuration independently enforces that same exact `E2E_DATABASE_URL`. Its global setup creates run-scoped synthetic fixtures, verifies API/Web ports are free before writes, spawns the API/Vite processes, and cleans up owned records. After the tests, a read-only query against the guarded database returned zero F-07 E2E Users, zero F-07 E2E Events, zero F-08 fixture Users/Events, zero `f08_*` test triggers, and zero `f08_*` test functions. No unrelated data was queried or changed.

## 3. Verification runs on the current source

This section preserves the Phase 1 run on the integrated source SHA above; Phase 2 execution on 2026-12-05 is separate in §3.1. The two dependency-audit commands listed here are expected to exit nonzero when advisories are present; the Phase 2 run repeated those same two commands.

| Check | Command / method | Result |
|---|---|---|
| Isolated PostgreSQL integration (11 suites) | Guarded `server/scripts/integration-check.mjs`; the wrapper loaded `.env` `E2E_DATABASE_URL` only after validating the exact target, assigned it to `DATABASE_URL`, and invoked the runner. The runner revalidated target and database identity. | **PASS, 106/106.** auth 7; L7 auth 12; events 7; public events 5; registration 11; Organizer registrations 7; F-05 13; F-06 16; F-07 17; F-08 7; provisioning 4. F-06 API restart verification passed. Exit 0. |
| Server tests with DB unset | `env -u DATABASE_URL npm run test --workspace server -- --reporter=dot` | First sandbox attempt: 61 pass, 106 skipped, 3 localhost-bind `EPERM` failures. Rerun with approved elevated localhost permission: **64 passed, 106 skipped, 0 failed**; 9 files passed, 11 skipped (170 total); exit 0. The skipped cases are database-dependent suites, separately executed in the guarded integration run. |
| Client Vitest | `npm run test --workspace client` | **40 passed, 0 failed**, 3 files; exit 0. |
| F-01–F-08 Playwright regression | `npm run test:e2e` | **31 passed, 0 failed**, 31 total; exit 0. Includes F-07 check-in/attendance and boundary cases and `TEST-F08-07` lifecycle browser journey. Browser fixtures were synthetic and cleaned. |
| TypeScript | `npm run typecheck` | **PASS**, server and client; exit 0. |
| Production bundle build | `npm run build` | **PASS**, server TypeScript build and Vite production bundle; exit 0. |
| Prisma schema | A guarded wrapper supplied the already-validated isolated URL to `npm run prisma:validate --workspace server`. | **PASS**, schema valid; exit 0. A first attempt without `DATABASE_URL` failed with P1012 because Prisma requires the variable even for validation; it did not connect or change data. |
| Full dependency audit | `npm audit --json` (summarized without printing credentials) | **2 critical, 4 high, 1 moderate (7 package records)**; exit 1. This matches the known dependency risk; no dependency changed. |
| Production-filtered audit | `npm audit --omit=dev --json` | **0 critical, 4 high, 0 moderate (4 package records)**; exit 1. The audit reports dependency exposure, not a new reachable application exploit. |
| Tracked-file credential-pattern review | Read-only scan of 324 tracked files for private-key blocks, common GitHub/Google/AWS tokens, and credential-bearing DB URLs. | No private-key blocks or high-confidence cloud/API token patterns. Credential-shaped matches were reviewed as test-only/local placeholders, synthetic test values, workflow test DB configuration, or deployment examples; no live credential was identified. `.env` is ignored and not tracked. This is a pattern scan, not a vendor-grade secret-history scan. |
| Whitespace / scope (Phase 1 snapshot) | `git diff --check` and untracked-file whitespace check; `git status --short`; `git diff --stat`. | **PASS at that snapshot** — tracked diff whitespace check clean; the initial untracked Markdown file was checked directly. At Phase 1 completion, only that evidence file was untracked and no tracked file had changed. This is historical; current status appears in §10. |

### Reproducible guarded database command

The effective database URL must come from `.env` `E2E_DATABASE_URL` only after strict parsing. This task used an inline Node wrapper that performed the following guard before starting the runner; the URL itself was never printed:

```js
import fs from "node:fs";
import { parse } from "dotenv";
import { spawnSync } from "node:child_process";

const parsedDotEnv = parse(fs.readFileSync(".env", "utf8"));
const value = process.env.DATABASE_URL || parsedDotEnv.E2E_DATABASE_URL;
const url = new URL(value ?? "");
if (url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" ||
    url.port !== "5433" || url.pathname !== "/eventcheck_test" ||
    url.searchParams.get("schema") !== "public") process.exit(2);
process.env.DATABASE_URL = value;
const result = spawnSync("npm", ["run", "test:integration", "--workspace", "server"],
  { stdio: "inherit", env: process.env });
process.exit(result.status ?? 1);
```

For independent execution, preserve `server/scripts/integration-check.mjs` and the test-level guard; do not substitute another URL. The Playwright command loads `.env`, verifies `E2E_DATABASE_URL` independently, and refuses any other database.

### 3.1 Phase 2 execution after the requestor-confirmed D-12 decision

Phase 2 commands ran on 2026-12-05 (Asia/Bangkok; benchmark JSON includes UTC timestamps) against source HEAD `b1368bf4002960953fba8fd58e9469a258e1ed97` with a dirty working tree containing this evidence file, the SRS decision update, and two new scripts. Production source, test assertions, dependencies, schema and migrations are unchanged. Database configuration was `.env E2E_DATABASE_URL`; shell `DATABASE_URL` was absent. Identity was rechecked as `eventcheck_test/public`, PostgreSQL 16.16; the seven existing migrations were all applied with no pending/rolled-back entries.

| Verification | Exact command / result |
|---|---|
| Guarded full PostgreSQL regression and F-06 restart | `node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace server` — **PASS, 106/106**, 11/11 suites; 0 failures/skips; exit 0. F-05 13/13, F-06 16/16, F-07 17/17, F-08 7/7; TEST-F06-07 restart passed. The expected TEST-F07-10 injected transaction failure appeared in stderr while its rollback/retry test passed. |
| NFR-05 last-place races | `node server/scripts/guarded-db-command.mjs --repeat 4 -- npm run test --workspace server -- src/registration.integration.test.ts --no-file-parallelism --reporter=dot -t 'TEST-F03-10'` — four invocations, each 1 selected test PASS and 10 name-filtered tests excluded; each selected test performs five synchronized races. **20/20 trials passed**, each had one winner/one conflict and persisted active count one; zero overbookings. Each Vitest invocation and the outer command exited 0. |
| NFR-05 same-participant duplicate races | `node server/scripts/guarded-db-command.mjs --repeat 4 -- npm run test --workspace server -- src/registration.integration.test.ts --no-file-parallelism --reporter=dot -t 'TEST-F03-11'` — four invocations, each 1 selected test PASS and 10 name-filtered tests excluded; each selected test performs five synchronized races. **20/20 trials passed**, one ACTIVE row persisted per Event and four requests conflicted; zero duplicate ACTIVE rows. Each invocation and the outer command exited 0. |
| Sprint 2 NFR-05 concurrency scenarios | Included in the just-executed full integration run: F05-10 capacity edit versus registration/Event lock; F06-11 repeated cancellation and F06-12 cancellation/re-registration; F07-05 duplicate check-in and F07-09 cancellation/check-in locking. All named tests passed and their committed-state assertions held. |
| Performance runner preflight | `node server/scripts/nfr07-performance-check.mjs` — **BLOCKED, exit 2 before any fixture writes**. Final preflight started `2026-12-05T00:13:26+07:00` (runner JSON UTC: `2026-12-04T17:13:26Z`). Strict database/migration checks passed, but the database already contained 106 Events and 12 Registrations. Read-only aggregate review identified 84 `Playwright University Eve…` Events (3 registrations), 6 `Playwright Registration E…` Events (5 registrations), and 16 other synthetic/manual-looking Event titles (4 registrations total). Ownership was not established, so nothing was changed. Because event-list retrieval includes all published Events, the required exact 100/1,000 workload could not safely be established. No API benchmark sample, latency, HTTP count, or NFR-07 threshold result exists. Final runner SHA-256: `bdf59fa820f0f143626a0257ef7d5162ada06c4aa9e99492fd7fa7c5198763a7`. |
| Post-run preservation check | Guarded, read-only aggregate query via `node server/scripts/guarded-db-command.mjs -- node --input-type=module -e '…'` — Events 106 and Registrations 12 before and after; same title-prefix groups and one pre-existing `example.test` user per role. This establishes that this task's targeted tests did not alter those observed rows; it does not establish who owns the existing data. |
| Typecheck/build and script syntax | `npm run typecheck && npm run build --workspace server` — PASS, exit 0. `node --check server/scripts/nfr07-performance-check.mjs && node --check server/scripts/guarded-db-command.mjs` — PASS, exit 0. |
| Server tests with database variables absent | `env -u DATABASE_URL -u E2E_DATABASE_URL npm run test --workspace server -- --reporter=dot` — **64 passed, 106 database-dependent tests skipped, 0 failed**, 9 passed/11 skipped files; exit 0. Database-dependent cases were run separately in the guarded integration suite above. |
| D-12 execution source identity | Git HEAD remained `b1368bf4002960953fba8fd58e9469a258e1ed97`. No app/test source changed. New benchmark/helper script and documentation changes were untracked/dirty during execution; the runner reports its own SHA and the dirty status. No clean-commit or cloud performance result is claimed. Environment: macOS Darwin 25.6.0, Apple M5 (10 logical CPUs), 16 GiB RAM, Node v24.14.0, PostgreSQL 16.16, Prisma 6.19.3, `pg` 8.23.1; database migrations 7/7 complete. |

The guarded command is safe to rerun without exposing the URL:

```sh
node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace server
node server/scripts/guarded-db-command.mjs --repeat 4 -- npm run test --workspace server -- src/registration.integration.test.ts --no-file-parallelism --reporter=dot -t 'TEST-F03-10'
node server/scripts/guarded-db-command.mjs --repeat 4 -- npm run test --workspace server -- src/registration.integration.test.ts --no-file-parallelism --reporter=dot -t 'TEST-F03-11'
```

The Phase 2 preflight remains historical. Phase 3 used the separate disposable-database orchestrator described below; the original `127.0.0.1:5433/eventcheck_test/public` data was not cleaned or repurposed.

### 3.2 Phase 3 disposable PostgreSQL performance verification

Phase 3 was executed on 2026-12-05 (Asia/Bangkok) against the same application baseline `b1368bf4002960953fba8fd58e9469a258e1ed97`, with a dirty working tree. No performance result is attributed to a clean commit or to Cloud Run. The production application source identity was `29e6ba7d60fb92f34c6956dc2faa0509898b3db7928c54e5921617dbf0b973a1`; the relevant registration test source identity was `9df4a8e9dd58ea7dc72adf6c8214f2de775605295f37314ae8051c02bcd91a9d`. Performance runner SHA-256: `62f7799b3d570aaf20834f90bd19a77f764abbf6fde7450880bc3f7ddd509297`. The orchestrator's current SHA-256 is `379ed16df045498a404e91be29a06f6e9b5c058dc3a740d224d7d79b105d1852`; its final output wording changed after the successful benchmark, so this current hash is not misattributed as the run-time orchestrator hash. Guarded command wrapper SHA-256: `9dfd1703d0d271cff06c5044e42a29fd54bf6888b0964790273915b293dfb5dc`.

The disposable environment used a new labeled Docker container and dedicated bridge network, no volume or bind mount, tmpfs database storage, and only a loopback-published port `127.0.0.1:15433`. It used PostgreSQL 16.16 from the pinned image `postgres@sha256:f377d590e5474681d4d7838635031a2b50647923b7abfa803ce9b5ff35d5c663` (image ID `sha256:f377d590e5474681d4d7838635031a2b50647923b7abfa803ce9b5ff35d5c663`), database `eventcheck_test`, schema `public`, and temporary generated credentials that were not printed. Container ID: `e6c23e5892c3de58d4d8bbc19c7b8fefd6d570bb270f019c604951fa446cadff`; run ID: `f08bf5fbef5d4714be42afbddbce6b8d`. Exactly seven existing versioned Prisma migrations were applied. Before fixture creation, the new schema had zero User, Event, Registration, Attendance, and Session rows. No schema or migration file was changed.

| Phase 3 check | Command / observed result |
|---|---|
| Dedicated setup, benchmark, and cleanup | `node server/scripts/nfr07-disposable-db.mjs` — **PASS, exit 0**, from `2026-12-04T17:56:00.594Z` to `2026-12-04T17:57:04.634Z` (2026-12-05 00:56:00.594–00:57:04.634 ICT). Run ID `f08bf5fbef5d4714be42afbddbce6b8d`. The orchestrator verified its own container/network, executed the seven migrations, ran the guarded performance runner, stopped the API before fixture cleanup, removed only run-owned rows and its own container/network, and verified empty domain tables and zero remaining database resources from the run. |
| Dataset / workload | Immediately before measurement: exactly 100 Events and 1,000 Registrations; all 100 persisted capacities were 2,000. 49,000 fresh eligible Participant/Event pairs were available. Sequential phase: 20 requests per operation. Concurrent phase: 60 seconds, 10 clients, balanced 1:1:1 operation rotation. This allocation is the runner's transparent interpretation because D-12 does not prescribe operation proportions. |
| Sequential published-event list | 20/20 completed, HTTP 200: p50 4.794 ms; p95 5.772 ms; p99 9.139 ms; mean 4.741 ms; min 2.880 ms; max 9.139 ms. |
| Sequential Event detail | 20/20 completed, HTTP 200: p50 0.902 ms; p95 1.070 ms; p99 1.927 ms; mean 0.970 ms; min 0.834 ms; max 1.927 ms. |
| Sequential eligible registration | 20/20 completed, HTTP 201: p50 4.130 ms; p95 5.661 ms; p99 7.498 ms; mean 4.455 ms; min 3.924 ms; max 7.498 ms. |
| Concurrent published-event list | 20,151/20,151 completed, all HTTP 200: p50 3.506 ms; p95 14.118 ms; p99 17.097 ms; mean 5.482 ms; min 2.146 ms; max 35.824 ms. |
| Concurrent Event detail | 20,153/20,153 completed, all HTTP 200: p50 1.250 ms; p95 2.542 ms; p99 3.835 ms; mean 1.426 ms; min 0.667 ms; max 34.880 ms. |
| Concurrent eligible registration | 20,155/20,155 completed, all HTTP 201: p50 23.184 ms; p95 30.171 ms; p99 35.666 ms; mean 22.865 ms; min 4.125 ms; max 171.420 ms. |
| Overall HTTP / persistence assessment | 60,459 concurrent requests completed; zero transport errors, unexpected statuses, unexpected 5xx, or incomplete requests. Total successful registrations were 20 sequential + 20,155 concurrent = 20,175. Successful response IDs were reconciled to persisted Registration rows with the correct Event, Participant, and ACTIVE status using the unique set of returned IDs. The runner at that time did not explicitly fail on duplicate response IDs; the strengthened rerun is recorded separately. The 1,000 seed rows were checked for presence and unchanged `id`, `eventId`, `participantId`, and ACTIVE `status` only—not all persisted columns. Total rows equaled 21,175 with no missing/unexpected rows, invalid association, or duplicate ACTIVE pair. Per-Event active count ranged 10–500 and did not exceed each actual persisted capacity (2,000). |
| Cleanup / post-run preservation | API process was stopped before cleanup. Removed exactly 21,175 run-owned Registrations, 100 Events, 500 Sessions, and 501 Users. The disposable database then had zero User/Event/Registration/Attendance/Session rows; its run-owned container and network were removed. A separate read-only check found the original `127.0.0.1:5433/eventcheck_test/public` still at 106 Events and 12 Registrations, and port 15433 was free. Existing containers and volumes were not stopped or removed. |

The original-database preservation check can be repeated without displaying the URL or credentials:

```sh
node server/scripts/guarded-db-command.mjs -- node --input-type=module -e 'import pg from "pg"; const c = new pg.Client({ connectionString: process.env.DATABASE_URL }); try { await c.connect(); const r = await c.query(`SELECT current_database() AS database, current_schema() AS schema, (SELECT count(*)::int FROM public."Event") AS events, (SELECT count(*)::int FROM public."Registration") AS registrations`); console.log(JSON.stringify(r.rows[0])); } finally { await c.end(); }'
```

The disposable orchestrator reports its own post-cleanup counts and removes only the run-labeled container/network; it does not issue a broad cleanup against the original 5433 database.

Preserved Phase 3 setup failures and the first workload attempt: two disposable PostgreSQL startup attempts stopped at bounded readiness checks (`ECONNREFUSED 127.0.0.1:15433`) before migrations or fixture creation; their temporary containers/networks were removed and the original database was not touched. The first benchmark measurement (`runId` `7b132c9850fc4e85854b22fa66784376`, runner SHA-256 `63db73d4fd342cb9291dc8bbee3f7b449ccc8d514ef0ef19189cbca944d6fc44`) used only 9,000 unique registration pairs. It accurately failed workload validity after pair exhaustion at approximately 30.155 seconds, after about 8,980 successful registrations were persisted and reconciled; cleanup passed. It did not complete the required 60-second workload and is not an NFR-07 threshold result. The corrected 49,000-pair run above is the successful full workload. Earlier Phase 2 blocking at the existing DB is retained as historical evidence and does not describe the dedicated Phase 3 run.

#### Exact D-12 NFR-05 two-request duplicate campaign

The prior four-run TEST-F03-11 campaign is preserved as a stronger five-request case, with 20 races total and four conflicts per race. It is not substituted for D-12's two-request scenario. A distinct test was added to `server/src/registration.integration.test.ts`: `TEST-F03-11: preserves uniqueness across 20 D-12 two-request duplicate races`. Executed command:

```sh
node server/scripts/guarded-db-command.mjs -- npm run test --workspace server -- src/registration.integration.test.ts --no-file-parallelism --reporter=verbose -t 'preserves uniqueness across 20 D-12 two-request duplicate races'
```

Result: **1 selected test passed**, 11 other tests skipped by the name filter, exit 0. It executes 20 fresh Event trials, each issuing two concurrent registration POSTs; each trial asserted exactly one HTTP 201, one HTTP 409 `REGISTRATION_DUPLICATE`, exactly one persisted ACTIVE Registration for the Participant/Event pair, and one active row for the Event. Cleanup uses the existing guarded integration fixture lifecycle. This test ran against the original isolated database at 5433, not the disposable benchmark instance; pre/post read-only counts remained 106 Events and 12 Registrations. It is an exact-procedure variant, not a replacement or weakening of the five-request test.

### 3.3 Earlier Phase 3 checks (historical; superseded by §3.4 for regression counts)

After the Phase 3 test/runner edits, `npm run typecheck` passed for server and client; `npm run build --workspace server` passed; all three support scripts passed `node --check`; and the targeted D-12 test passed. The full `npm run build` (server plus client/Vite production bundle) passed. The 106/106 full PostgreSQL regression and 64-pass/106-skipped no-DB server run cited in the earlier record were Phase 2 results. The final current-worktree regression and updated 64/107 unit result are recorded in §3.4. No Playwright, manual accessibility, or production-image check was performed during that verification phase.

### 3.4 Final regression after fixture and benchmark-assertion corrections — 2026-12-05

The run used HEAD `b1368bf4002960953fba8fd58e9469a258e1ed97` and the dirty working tree recorded in §10. Only the F-03 registration test fixture date calculation and NFR-07 evidence/assertions changed; no production behavior, business assertion, schema, migration, dependency, or accepted rule changed. Related fixed-date fixtures were reviewed: `events.integration.test.ts` deliberately verifies parsing/ordering of supplied instants and the API has no future-start creation rule; `public-events.integration.test.ts` checks capacity-derived availability and does not assert time-derived `registrationOpen`; `organizer-registrations.integration.test.ts` only reads persisted list fixtures. They do not depend on an unexpired registration window and were left unchanged. F-05/F-06/F-07 tests use controlled clocks or distant dates.

| Check | Exact command / target | Result |
|---|---|---|
| Full PostgreSQL integration and F-06 API restart | `node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace server` | **PASS: 107/107 across 11/11 suites; 0 failed, 0 skipped; exit 0.** Suite counts: auth 7, L7 auth 12, Events 7, public Events 5, Registration 12, Organizer registrations 7, F-05 13, F-06 16, F-07 17, F-08 7, provisioning 4. `TEST-F06-07` API restart passed. A prior sandbox-only connection preflight returned EPERM; the same guarded command was rerun with approved localhost access and passed. The runner identified `eventcheck_test/public` from `.env E2E_DATABASE_URL`. |
| Server unit tests without DB configuration | `env -u DATABASE_URL -u E2E_DATABASE_URL npm run test --workspace server -- --reporter=dot` | **PASS: 64 passed, 107 database-dependent skipped; 9/20 test files passed and 11/20 skipped; exit 0.** |
| TypeScript | `npm run typecheck` | **PASS**, server and client. |
| Production build | `npm run build` | **PASS**, server TypeScript build and Vite production bundle. |
| Support script syntax | `node --check server/scripts/guarded-db-command.mjs && node --check server/scripts/nfr07-performance-check.mjs && node --check server/scripts/nfr07-disposable-db.mjs` | **PASS**, all three scripts. |
| NFR-07 benchmark after strengthened reconciliation | `node server/scripts/nfr07-disposable-db.mjs` | **PASS, exit 0**, run `168d9a8c2e674f96b817f89e48cd779d`; 2026-12-04 18:35:21.346Z–18:36:25.634Z (2026-12-05 01:35:21.346–01:36:25.634 ICT). Full details follow. |
| Original test-database preservation and fixture cleanup | Guarded read-only count query after regression | **PASS:** `eventcheck_test/public`; 106 existing Events and 12 existing Registrations remained; zero F03 Registration test Events, Users, or Sessions remained. |
| Whitespace and credential review | `git diff --check`; direct trailing-whitespace and literal-secret scan over modified/new files | **PASS.** Secret-pattern hits in the walkthrough are environment-variable interpolation and the runtime-built local database URL; no credential values are present. |

The NFR-07 rerun used the run-owned tmpfs PostgreSQL 16.16 container at `127.0.0.1:15433/eventcheck_test/public`, pinned image `postgres@sha256:f377d590e5474681d4d7838635031a2b50647923b7abfa803ce9b5ff35d5c663`, and exactly 7 checked-in migrations. It began with 100 Events and 1,000 Registrations, all 100 Events at capacity 2,000, and 49,000 fresh eligible Participant/Event pairs. It performed 20 sequential requests per operation and a 60-second/10-client balanced 1:1:1 workload. All request statuses matched; no transport failures, unexpected 5xx, or incomplete calls occurred. Sequential p95: event list 5.532 ms, detail 2.054 ms, registration 8.545 ms. Concurrent p95: event list 13.541 ms, detail 2.542 ms, registration 30.110 ms. The workload completed 60,551 concurrent calls and 60 sequential calls; all p95 values were below the 2,000 ms target.

Persistence assertions strengthened in this run now fail if any successful response reuses an ID, lacks an ID, fails to map one-to-one to a stored Registration, or has a missing/mismatched persisted row. There were 20,206 successful registration responses and 20,206 unique response IDs; all 20,206 persisted with matching Event, Participant, and ACTIVE status; duplicate IDs, missing IDs, unmatched IDs, invalid associations, capacity violations, and duplicate ACTIVE pairs were all zero. All 1,000 seed rows remained present with unchanged `id`, `eventId`, `participantId`, and ACTIVE `status`—these four selected fields were compared, not every persisted Registration column. Total rows equaled 21,206. Cleanup stopped the API first, deleted only the 21,206 run-owned Registrations, 100 Events, 500 Sessions, and 501 Users, verified zero remaining run rows, and removed only the disposable container/network. The existing 5433 database remained unchanged.

The tested working-tree hashes for this run were: application source SHA-256 `29e6ba7d60fb92f34c6956dc2faa0509898b3db7928c54e5921617dbf0b973a1`; updated `server/src/registration.integration.test.ts` SHA-256 `a5c3806b46b6ae31a1d98598baf22d435b673cae18060a73286e8177e107931a`; updated `server/scripts/nfr07-performance-check.mjs` SHA-256 `9a6412e3c48e09c504a9498cd07e133134755f0c92f9c62e1df7bd30e7e3aece`. The test source and runner were dirty working-tree files; no clean-commit result is claimed. No client Vitest or Playwright rerun was requested or performed for these test-only/documentation changes.

## 4. Security implementation review

### Authentication and session lifecycle

Inspection of [`server/src/auth.ts`](../../../server/src/auth.ts), [`server/src/security.ts`](../../../server/src/security.ts), and `server/src/app.ts` found database-backed sessions, 32-byte cryptographically random session identifiers, server-derived roles, and the current approved Lab 7 Q-09 policy: **15-minute idle cutoff and 8-hour absolute lifetime**. The inclusive idle/absolute boundaries, activity refresh without absolute-lifetime extension, logout invalidation/replay rejection, and protected route behavior passed `TEST-F01-06/07`, `TEST-F01-04/05`, `TEST-F01-10/11`, and `TEST-L7-01-01` through `TEST-L7-01-08` in the 19-test auth/L7 integration total. Login on both roles, invalid credentials, identity secrecy, session rotation, CSRF, and local/production-mode cookie attributes were also exercised.

Passwords are stored using salted `scrypt`; verification uses constant-time comparison after length checking. `safeUser` is an explicit identity projection. Login failures use the same `INVALID_CREDENTIALS` response for unknown account and bad password. The F-01 integration test asserts password/hash/session-ID non-disclosure from responses and routine logs. This is source and local-test verification, not a live deployment configuration inspection.

`csrfGuard` rejects state-changing requests unless `Origin` exactly matches `CLIENT_ORIGIN`; the test suite verifies missing/invalid Origin paths and `CSRF_REJECTED`. Role middleware enforces server-side role; query/body identity overrides do not confer access. Event, Registration, Attendance and summary routes scope queries by session-derived owner/participant IDs. Integration assertions cover wrong role, wrong owner, expired/revoked sessions, safe concealed 404/403/401 shapes, no sensitive projection, and no state mutation on denials across F-02–F-08.

### Security findings / disposition

| ID | Finding | Evidence / risk | Disposition |
|---|---|---|---|
| SEC-01 | No new authentication, authorization, CSRF, ownership, privacy, or transaction defect observed in the exercised routes. | Current isolated F-01/L7 and F-02–F-08 suites passed; source inspection matches the accepted Q-09/Q-11 and feature contracts. This was not a penetration test or exhaustive threat model. | No implementation change proposed. Independent FD-04 review remains pending. |
| SEC-02 | Dependency advisories remain in the current lockfile. | Fresh `npm audit --json`: 2 critical, 4 high, 1 moderate across 7 package records; `npm audit --omit=dev --json`: 4 high records. Package versions, advisory IDs/ranges, dependency paths and the audit-suggested major remediation versions are detailed below. These are advisory findings, not demonstrated application exploits. | Known time-limited team deferral is recorded through 2026-12-13, subject to grading availability; reassessment/remediation is still required. Do not interpret functional passes as vulnerability remediation or renewed approval. Issue #100 / final release review owns disposition. |
| SEC-03 | The Dockerfile runtime stage copies `/app/node_modules` from a builder populated by `npm ci`, and also copies backend source. | [`Dockerfile`](../../../Dockerfile) build and runtime stages show the copy. This source inspection indicates development/tooling dependency exposure in the produced image recipe; this task did not build/inspect a new image or prove which packages are in the deployed revision. | Existing hardening debt; no Docker change authorized here. Reassess image contents and deployment exposure under Issues #99/#100 and the 2026-12-13 checkpoint. |
| SEC-04 | Cloud runtime IAM/ingress/secret version/current revision were not re-inspected. | Existing release evidence records historical Cloud Run inspection and limitations, but this FD-04 run performed no cloud access. | NOT RUN; Issue #99 owns current deployment, effective IAM, ingress, image and post-deployment evidence. |
| SEC-05 | One SDS statement is stale relative to the current Q-09 implementation. | `docs/system-sds.md` §6 says contract peer review and implementation are pending, while `server/src/auth.ts` and passing L7 tests implement the 15m/8h amendment and PR #85–#88 history is recorded in Lab 7 evidence. | Documentation drift, not a newly reproduced product failure. Correct via Issue #100/final documentation review; do not silently revise accepted policy in FD-04. |

### Current dependency audit detail (2026-12-05)

Commands were executed as child processes and their JSON was summarized without printing environment variables. `npm audit --json` exited 1 with 7 vulnerable package records (2 critical, 4 high, 1 moderate). `npm audit --omit=dev --json` exited 1 with 4 high records, 0 critical/moderate. The installed versions below were read from `package-lock.json`; no packages or lockfiles were changed.

| Package / installed version | Severity and advisory | Dependency path / exposure | Audit remediation signal and compatibility note |
|---|---|---|---|
| `vitest` 3.2.7 | Critical package record; range `0.0.95–4.1.10`; aggregates GHSA-82fw-gwwq-j7x9 (path traversal/arbitrary file read), GHSA-qxg6-89mg-rqv8 (mock registration code injection), and `tinypool` findings. | Direct server devDependency; copied into the Docker runtime because the runtime stage copies all builder `node_modules`. The advisory scenarios concern the test tooling; no reachable app endpoint exploit was demonstrated. | `npm audit` reports Vitest 5.1.2 as the available fix, marked semver-major. Requires deliberate major-version compatibility and full test-runner verification. |
| `@vitest/mocker` 3.2.7 | Moderate package record; vulnerable ranges `>=2.1.0 <4.1.11` and `>=2.1.0-beta.7 <4.1.12`; GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8. | Transitive path `vitest > @vitest/mocker`; dev tooling, but present in the runtime image recipe due to full `node_modules` copy. | Parent fix suggested through Vitest 5.1.2 (major); audit output did not independently establish a standalone compatible patched tree. |
| `tinypool` 1.1.1 | Critical package record; range `<=2.1.1`; GHSA-5gmw-xhrv-c9v3 and GHSA-85c8-ppgw-ccpr. | Transitive path `vitest > tinypool`; dev tooling copied into the runtime image by the current Dockerfile. No app-path exploitability demonstrated. | Parent fix suggested through Vitest 5.1.2 (major); exact standalone version choice is not validated here. |
| `prisma` 6.19.3 | High package record; vulnerable range `6.13.0-dev.1–7.10.0` and `7.11.0-dev.1–8.1.0-dev.4`; advisory inherited via `@prisma/config`. | Direct server devDependency and `@prisma/client` peer/tooling relationship; full `node_modules` copy places it in the runtime image recipe. No exposed Prisma CLI endpoint was demonstrated. | Audit suggests Prisma 7.10.1, semver-major from 6.x. Adapter, engine, schema generation, build and migration compatibility require a dedicated upgrade/retest. |
| `@prisma/config` 6.19.3 | High package record; range `>=6.13.0-dev.1`; inherits `deepmerge-ts` and `effect` findings. | Transitive path `prisma > @prisma/config`; development CLI configuration dependency copied into runtime image recipe. | Parent fix suggested via Prisma 7.10.1 major. |
| `deepmerge-ts` 7.1.5 | High; range `<8.0.0`; GHSA-ggr8-5vv4-36mx (stack exhaustion merging recursive graphs). | `prisma > @prisma/config > deepmerge-ts`; tooling dependency; copied into runtime image recipe. | Audit recommends the parent Prisma 7.10.1 major update; no independent lockfile remediation was attempted. |
| `effect` 3.21.0 | High; range `<=3.22.0`; GHSA-7589-6fvf-x4pw (ReDoS in `Schema.TemplateLiteral`). | `prisma > @prisma/config > effect`; tooling dependency; copied into runtime image recipe. | Audit recommends the parent Prisma 7.10.1 major update; no independent lockfile remediation was attempted. |

The Dockerfile builds after `npm ci` and copies the full `/app/node_modules` directory into the runtime stage; therefore the production-filtered audit is not a count of packages actually present in the built image. This audit verifies lockfile advisories and source-level image recipe exposure, not the digest/content of the deployed image or exploitability in EventCheck. Compatibility impact is a risk requiring a separate branch and comprehensive CI; there is no patch action in this task.

## 5. Business-rule verification matrix

The SRS descriptions and acceptance status remain authoritative. “PASS” below means the current executable implementation satisfied the cited rule cases in the isolated run; it does not assert separate instructor approval, release acceptance, or complete product DoD.

| BR | Requirement / decision | Current executable evidence on `b1368bf` | Result and precise limitation / action |
|---|---|---|---|
| BR-01 | Only authenticated Organizers create/publish Events. | `events.integration.test.ts` TEST-F02-06; `e2e/f02-event-publishing.spec.ts`. | **PASS** — anonymous/Participant denial and no mutation. |
| BR-02 | Organizer management is owner-scoped; client overrides do not grant authority. | F02-07/08/09; F04-05/07; F05-02; F07-04/06/07; F08-05. | **PASS** — cross-owner denials and scoped reads across added workflows. |
| BR-03 | Participant private access is limited to own Registration; Organizer cannot impersonate Participant. | `registration.integration.test.ts` TEST-F03-07; F06-01; F07-04/07; F08-05. | **PASS** — cross-participant privacy and unchanged state. |
| BR-04 | Missing/invalid/expired/revoked sessions grant no protected access. | `auth.integration.test.ts` F01-04/05/06/07; `l7-auth.integration.test.ts` L7-01-02/05/07/08; downstream route tests. | **PASS** — exact idle and absolute boundaries plus protected-operation controls. |
| BR-05 | Capacity is a positive integer. | F02-03/04/05; F05-01/03/07; Client F02 validation tests. | **PASS** — absent, zero, negative, fractional and valid values are covered. |
| BR-06 | Registration references an existing Event and authenticated Participant. | F03-04/05/06, F07-03/04; database FK/schema constraints. | **PASS** — invalid associations and spoofed participant identity rejected without records. |
| BR-07 | Public registration/discovery excludes unpublished Events if unpublished records exist. | `PublicationState` has only `PUBLISHED`; D-04 permits combined create-and-publish without draft UI; F02 public-list tests. | **NOT APPLICABLE to an unpublished stored state** under current D-04 design; public filtering of the sole representable state is tested. If a draft state is added, add owner-only visibility and direct-registration denial tests. |
| BR-08 | At most one ACTIVE Registration per participant/event, including concurrent attempts; cancelled history permits a new row. | F03-08/11 and F03 public discovery tests; F06-15 and `f06-registration-cancellation.spec.ts`; partial unique index. | **PASS** — sequential/concurrent duplicate and history-preserving re-registration. |
| BR-09 | ACTIVE registrations alone consume capacity; capacity remains an invariant; cancellation releases once. | F03-09/10; F05-04/05/10; F06-04/11; F08-02 and Issues #92 scenarios A/B. | **PASS** — committed rows/counts checked after last-seat, edit and cancellation races. |
| BR-10 | Simultaneous last-place registrations and capacity edit/registration cannot overbook. | F03-10 five last-seat races; F05-10 PostgreSQL Event-row contention; F08 Issue #92 Scenario A. | **PASS for invariant scenarios executed**. D-12's accepted 20-trial-per-scenario repetition target is not demonstrated by Phase 1 evidence; the additional campaign is recorded below. |
| BR-11 | Rejection or persistence failure is atomic. | F02-12; F03-12; F05-11; F07-10; F08 read-only/denial and race invariants. | **PASS for specified injected/negative paths exercised**; not a proof for every untested infrastructure failure mode. |
| BR-12 | Valid publication fields and time ordering. | F02-03/04/05; `client/src/obs03-validation.test.tsx`; F02 Playwright invalid-form journey. | **PASS** — missing/blank details, date/time ordering and capacities rejected without persistence. |
| BR-13 | Cancellation before start, after registration deadline allowed if not checked-in; exact/after-start and checked-in rejected; repeat is idempotent. | F06-02/03/04/05/11/14; F07-09 lock race; F06 browser journey. | **PASS** — before/exact/after boundaries, original timestamp/history and cancellation/check-in serialization. |
| BR-14 | Optional deadline defaults to Event start; strict-before boundary; invalid deadline order rejected. | F05-03/07/08/09; F05 browser scenarios. | **PASS** — before/exact/after and public projection covered. |
| BR-15 | Owner may change capacity before start only if positive and >= ACTIVE count; atomic with registration. | F05-01/02/03/04/05/06/10/11; F05 browser tests. | **PASS** — invalid reductions, late edits and concurrent edit/registration preserve invariant. |
| BR-16 | Owner checks in only matching ACTIVE registration during `[startAt,endAt)`. | F07-01/02/03/09/11; six browser presentation boundaries; F08 lifecycle E2E. | **PASS** — server clock exact boundary tests and real API ownership; browser uses fixed clock only for presentation. |
| BR-17 | At most one Attendance; duplicate does not alter original record. | F07-05/09/10; F08 Issue #92 Scenario C; F08 browser lifecycle. | **PASS** — concurrent duplicate, association and persisted-row invariants. |
| BR-18 | Summary lifecycle/capacity/attendance counts follow D-10 approved policy. | F08-01/02/04/05; `client/src/App.test.tsx` TEST-F08-06; `e2e/f08-event-lifecycle.spec.ts` TEST-F08-07. | **PASS for scoped calculation/UI behavior** under the approved D-10/BR-18 policy. F-08 contract v0.8 and overall feature acceptance remain draft/pending. |

## 6. Functional requirement verification matrix

| FR | Current requirement | Executed evidence | Result / gap |
|---|---|---|---|
| FR-01 | Valid login, role and authenticated identity. | F01-01/03; L7-01-01; F01 browser login. | **PASS** — both roles, identity and protected access. |
| FR-02 | Generic invalid/missing credential response without identity. | F01-01/02; F01 browser invalid/missing credentials. | **PASS**. |
| FR-03 | Logout invalidates session and clears cookie. | F01-04/05; L7-01-07; F01 browser logout. | **PASS** — replay rejected. |
| FR-04 | Current identity is server-derived and excludes credential material. | F01-03/09; L7 role tests. | **PASS**. |
| FR-05 | Protected reads/writes require session, role and ownership. | F01, F02, F03, F04, F05, F06, F07, F08 API tests. | **PASS for covered route contracts**; this is not a penetration test. |
| FR-06 | Organizer creates owned Event. | F02-02/07/13; F02 create/reload browser flow. | **PASS**. |
| FR-07 | Required text, valid instants, end after start, positive integer capacity. | F02-03/04/05; OBS-03 component test; F02 UI/API. | **PASS**. |
| FR-08 | Valid Event is published and discoverable. | F02-02; F03 public-event tests; F02 browser flow. | **PASS**. |
| FR-09 | Organizer retrieves owned Events; non-owner management detail denied. | F02-08/09; F04/F05/F07 owner tests. | **PASS** for current PUBLISHED-only model. |
| FR-10 | Owner capacity/deadline update is atomic and pre-start only. | F05-01 through F05-11; F05 browser tests. | **PASS**. |
| FR-11 | Public discovery lists PUBLISHED events, explicit empty state, no private data. | F03 public-event integration and F03 browser journey. | **PASS**. |
| FR-12 | Public detail/availability and optional deadline display in UTC+7. | F03 public-event integration; F05-08/09; timezone unit/browser checks. | **PASS** for tested fields/boundaries. |
| FR-13 | Authenticated Participant registers themself under current eligibility. | F03-04/06, F05-09; F06 lifecycle E2E. | **PASS**. |
| FR-14 | Participant retrieves own registration history, including cancellation, after reload/restart. | F03-07/13; F06-15; F04 API restart; F06 E2E. | **PASS** for exercised rows and restart paths. |
| FR-15 | Event owner lists event registrations; no private unrelated fields. | F04-01 through 10, F07-01/11, F04/F07 browser. | **PASS** for event scope, privacy and UI states. |
| FR-16 | Registration errors explain missing/unpublished/duplicate/full/closed outcomes safely. | F03-05/08/09/20; F05-09; client conflict tests. | **PASS** for representable invalid/missing/full/duplicate/closed cases; unpublished stored state N/A under D-04 (see BR-07). |
| FR-17 | Participant cancels own eligible ACTIVE row, releases capacity once, preserves history. | F06-01 through 14 and F06 E2E; F07-09 race. | **PASS**. |
| FR-18 | Re-register after cancellation creates a distinct ACTIVE row and retains old row. | F03-08/11; F06-15 and browser lifecycle. | **PASS**. |
| FR-19 | Owning Organizer records eligible check-in and persisted actor/time associations. | F07-01/02/09/10/11; F08 lifecycle E2E. | **PASS**. |
| FR-20 | Invalid, cancelled, wrong-event, out-of-window, duplicate check-in rejected. | F07-02/03/04/05/09/10. | **PASS** for the tested API/UI cases. |
| FR-21 | Owner and corresponding Participant retrieve authorized attendance. | F07-06/07 and F07 E2E. | **PASS** for scoped retrieval/privacy cases. |
| FR-22 | Organizer summary counts capacity/active/cancelled/remaining. | F08-01/02/04/05; component and lifecycle E2E. | **PASS for behavior under D-10/BR-18**; whole F-08 contract/feature acceptance pending. |
| FR-23 | Organizer summary counts checked-in/not-checked-in and rate/N/A. | F08-01/02/04/05; component and lifecycle E2E. | **PASS for behavior under D-10/BR-18**; whole F-08 contract/feature acceptance pending. |

### Requirement-to-AC index

This index supplies the exact feature AC identifiers used with the FR/BR verification rows above. Executed STS/test identifiers are listed in those rows and the execution register; an AC-to-test link does not itself mean the entire feature contract is accepted.

| Requirement | Applicable AC identifiers |
|---|---|
| FR-01 | AC-F01-01, AC-F01-12 |
| FR-02 | AC-F01-02 |
| FR-03 | AC-F01-04 |
| FR-04 | AC-F01-03, AC-F01-05/06/07 |
| FR-05 | AC-F01-05/08/12, AC-F06-01, AC-F07-05, AC-F08-05 |
| FR-06 | AC-F02-02/06/07/13/14 |
| FR-07 | AC-F02-01/03/04/05/12 |
| FR-08 | AC-F02-02/06/10/11/12 |
| FR-09 | AC-F02-08/09/13/14 |
| FR-10 | AC-F05-01 through AC-F05-07 |
| FR-11 | AC-F03-01/03/16 |
| FR-12 | AC-F03-02/03, AC-F05-08/12 |
| FR-13 | AC-F03-04/05/06/16, AC-F05-08/09, AC-F06-08 |
| FR-14 | AC-F03-07/13/16, AC-F06-02/07/13 |
| FR-15 | AC-F03-16, AC-F04-01 through AC-F04-11, AC-F07-01 |
| FR-16 | AC-F03-08/09, AC-F05-08/09, AC-F06-09 |
| FR-17 | AC-F06-01 through AC-F06-13, AC-F07-10 |
| FR-18 | AC-F06-02/08/09/10/12/13 |
| FR-19 | AC-F06-05/11, AC-F07-01/02/03/05/06/09/10/11/12 |
| FR-20 | AC-F06-05, AC-F07-01/03/04/05/06/10/11 |
| FR-21 | AC-F07-01/07/08/09/12 |
| FR-22 | AC-F08-01/02/05/06 |
| FR-23 | AC-F08-03/04/05 |
| BR-01 | AC-F01-08, AC-F02-06 |
| BR-02 | AC-F02-07/08/09, AC-F03-16, AC-F04-01/04/05/07, AC-F05-01/02/13, AC-F07-01/02/05/07, AC-F08-01/03/05 |
| BR-03 | AC-F03-04/07/16, AC-F04-02/08, AC-F06-01, AC-F07-05/08 |
| BR-04 | AC-F01-05/06/07/08, AC-F03-04/16, AC-F04-01/05/06, AC-F06-01, AC-F07-05/07/08, AC-F08-05 |
| BR-05 | AC-F02-05, AC-F05-03/13 |
| BR-06 | AC-F03-05, AC-F07-04 |
| BR-07 | AC-F03-05 |
| BR-08 | AC-F03-06/08/11, AC-F06-08/09/10 |
| BR-09 | AC-F03-09/10, AC-F05-04/05/10/13, AC-F06-04/06/08/09/10, AC-F07-02, AC-F08-02 |
| BR-10 | AC-F03-10, AC-F05-10 |
| BR-11 | AC-F03-12, AC-F05-03/05/07/10/11, AC-F06-04/05/06/07/08/10/11/12, AC-F07-04/09/10/11 |
| BR-12 | AC-F02-03/04 |
| BR-13 | AC-F06-02/03/04/05/11, AC-F07-10 |
| BR-14 | AC-F05-07/08/09/13, AC-F06-02/08/09 |
| BR-15 | AC-F02-10, AC-F05-01/04/05/06/13, AC-F06-09 |
| BR-16 | AC-F06-05/11, AC-F07-01/02/03/04/10 |
| BR-17 | AC-F07-01/06 |
| BR-18 | AC-F08-01/02/03/04/06 |

## 7. Non-functional requirements and shared responsibilities

| Requirement | Status | Evidence / remaining work |
|---|---|---|
| NFR-01 Authorization/privacy | **PASS (tested local API behaviors)** | F01 role/session; F02–F08 ownership, concealment and privacy assertions; current guarded run 107/107 PostgreSQL tests plus separately recorded 31 browser tests. No external penetration test. |
| NFR-02 Password/session data protection | **PASS (local code and test evidence)** | Salted scrypt, timing-safe compare, random opaque sessions, safeUser projection, response/log secrecy and cookie tests (F01-09/10/11). Cloud secret delivery is not re-inspected; see NFR-12 and SEC-04. |
| NFR-03 Authentication lifecycle | **PASS (current approved local behavior)** | 15m idle/8h absolute, inclusive boundary, refresh and logout tests all passed. Stale SDS wording noted as SEC-05. Deployed revision-specific verification remains #99. |
| NFR-04 Committed data persistence | **PARTIAL** | Local PostgreSQL persistence and API restart tests passed (F02/F04/F06); F07 restart evidence exists historically, and this run exercised F06 restart plus F08 browser persistence. Fresh deployed-candidate/redeployment persistence is Issue #99, not tested here. |
| NFR-05 Capacity/uniqueness under concurrency | **PASS for the enumerated D-12 scenarios** | Four independent executions each of TEST-F03-10 and TEST-F03-11 ran five races apiece: 20 last-place races and 20 same-participant duplicate races, all passed. A separate targeted execution of the added two-request variant completed 20 fresh duplicate trials, each with one 201, one 409 `REGISTRATION_DUPLICATE`, and exactly one persisted ACTIVE row. The Phase 2 106-test PostgreSQL suite also passed F05-10 capacity-edit/registration, F06-11/12 cancellation scenarios, and F07-05 duplicate check-in. Zero recorded invariant violations. These are finite local trials, not proof of all schedules or deployed behavior. |
| NFR-06 Safe rejected/failed writes | **PASS for exercised specified failure modes** | Negative and injected rollback cases F02-12, F03-12, F05-11, F07-10 passed; no claim for every infrastructure failure mode. |
| NFR-07 Quantitative response time | **PASS — local isolated benchmark only** | The final §3.4 rerun after adding explicit duplicate-response-ID rejection and exact persisted-ID reconciliation completed the 20 sequential requests per operation and 60s/10-client workload against exactly 100 Events/1,000 Registrations in a new disposable PostgreSQL 16 database. All p95 values were below 2,000 ms, expected statuses completed, and unexpected 5xx/transport errors were zero. Full latest numbers are in §3.4; the earlier successful run and failed attempts remain in §3.2. This is not Cloud Run performance evidence. |
| NFR-08 Accessible states/responsive use | **PASS — requestor-confirmed** | Automated client/Playwright tests cover labels, focus, keyboard, loading/empty/error/success/retry, multiple widths and critical journeys. D-12 now agrees on the two-reviewer 1280px/390px walkthrough. The requestor confirmed both students passed all seven steps at 1280px and 390px, including keyboard/focus, labels/errors/states, no horizontal scrolling and synthetic workflows without direct DB edits. Underlying records and execution metadata were not independently inspected. |
| NFR-09 Maintainability/traceability | **PARTIAL** | SRS/Feature Inventory/traceability and feature contracts map IDs; F-08 still draft, its acceptance/review pending, and SDS contains stale Q-09 status. Independent FD-04 teammate review is outstanding. |
| NFR-10 Reproducible verification | **PARTIAL** | Latest guarded PostgreSQL regression 107/107 across 11 suites and server API restart passed; latest server no-DB run 64 passed/107 database-dependent skipped; Phase 1 client 40/40 and separately recorded browser 31/31; Phase 3 targeted D-12 duplicate-race test 1 selected pass/11 name-filtered; current typecheck/build/script syntax pass. Sprint 3 CI remains absent under Issue #98; no candidate CI pass. |
| NFR-11 Repeatable deployment | **PARTIAL** | Docker/deploy source and historical Lab 5 evidence exist. This task did not build/inspect the production image, verify live Cloud Run/IAM/traffic, or perform deployed persistence checks; Issue #99. |
| NFR-12 External config/no real secrets | **PARTIAL** | `.env.example`, `.gitignore`, workflow/deployment source and 324 tracked files reviewed. No private key or high-confidence cloud/API token found; credential-shaped URL examples are local/synthetic/config placeholders. No fresh compiled artifact or current Cloud Run secret/IAM review; missing-config startup behavior and full secret-history scanning are not independently re-executed. |
| SR-01 Backend authorization/privacy | **PASS for exercised routes** | See NFR-01 and integration matrix. |
| SR-02 Persistent integrity/atomicity/concurrency | **PASS for the specified local scenarios exercised** | Current full PostgreSQL suite 107/107 plus the recorded 20-trial-per-scenario F03 last-place and same-participant campaigns. This is not an exhaustive schedule/model check or deployed persistence claim. |
| SR-03 Accessible state/error communication | **PASS — scoped evidence** | Automated critical workflows passed and both reviewers passed the required seven-step walkthrough as confirmed by the requestor; underlying records were not independently inspected. |
| SR-04 Contracts and reproducible evidence | **PARTIAL** | Stable IDs and this baseline's results recorded; F-08 contract/feature acceptance and independent review remain open. |
| SR-05 Deployment/configuration/secret safety | **PARTIAL** | Tracked source/config reviewed; current deployment and effective IAM/secret references remain Issue #99. |
| SR-06 Performance engineering | **PASS — stated local workload** | TEST-SR06-01 completed in the dedicated disposable local PostgreSQL 16 environment and met the agreed measurement thresholds. The exact-size workload was isolated from the existing 5433 database, which remained unchanged. The offline decision provenance limitation and subsequent GitHub confirmation are recorded below; no Cloud Run performance or full F-08 acceptance is implied. |

### D-12 decision provenance and TEST-SR06-01 method

On 2026-12-04, the requestor confirmed that a teammate agreed out of GitHub to retain the current D-12 targets. The underlying offline conversation and exact channel were not supplied. Subsequent explicit GitHub confirmation by @Ttime52 is linked in the PR #104 follow-up below. The targets are: NFR-07 p95 ≤2s and zero unexpected 5xx for public published-event listing, Event detail and eligible Participant registration; 20 sequential requests per operation; a 60-second load window with 10 concurrent clients and exactly 100 synthetic Events/1,000 synthetic Registrations; NFR-05 20 fresh last-place races and 20 same-participant duplicate races with two simultaneous requests per race; and the NFR-08 two-reviewer 1280px/390px walkthrough. This decision records only D-12 and does not accept F-08 v0.8 or any other draft contract.

TEST-SR06-01 names all three operations but does not prescribe their concurrent proportions. The runner uses a documented balanced 1:1:1 rotation across the 10 clients; this is an explicit, reviewable workload interpretation, not a separately reported team decision. Sequential samples are exactly 20 per operation. The runner adds no warm-up requests and changes none of the agreed duration, concurrency, threshold or business rules. This local API/PostgreSQL test cannot establish Cloud Run performance. The F-08 contract explicitly adds no summary-endpoint performance target.

`server/scripts/nfr07-performance-check.mjs` uses exact target and migration checks, and has two guarded modes: the existing strict 5433 test-database mode refuses nonempty Event/Registration tables; the explicit benchmark-only 15433 mode additionally verifies the run-owned Docker container, pinned image, loopback port, isolated storage/network, and run ID before writes. `server/scripts/nfr07-disposable-db.mjs` creates and tears down only its own disposable environment. The first Phase 2 preflight and the first Phase 3 9,000-pair workload limitation are retained above as historical failures; the corrected full Phase 3 run completed with 49,000 eligible pairs, all measurements, persistence reconciliation, and cleanup. Existing rows at 5433 were not used as benchmark fixtures or modified.

### PR #104 review follow-up — source identity and D-12 confirmation

On 2026-12-05 at 08:19:54 UTC, [@Ttime52 explicitly agreed](https://github.com/Ttime52/EventCheck/pull/104#issuecomment-7434803196) to the three D-12 targets for NFR-05, NFR-07 and NFR-08 and confirmed that no additional F-08 summary-endpoint performance target is required. This is a later GitHub confirmation of the requestor-reported 2026-12-04 offline agreement, not approval of the entire F-08 contract or PR.

Byte-exact `git show 7c67572:<path> | shasum -a 256` comparisons, SHA-256 (not Git object IDs):

| File | Recorded execution SHA-256 | Commit `7c67572` SHA-256 | Result / run |
| --- | --- | --- | --- |
| `server/src/app.ts` | `29e6ba7d60fb92f34c6956dc2faa0509898b3db7928c54e5921617dbf0b973a1` | `29e6ba7d60fb92f34c6956dc2faa0509898b3db7928c54e5921617dbf0b973a1` | MATCH — §3.4 |
| `server/src/registration.integration.test.ts` | `a5c3806b46b6ae31a1d98598baf22d435b673cae18060a73286e8177e107931a` | `a5c3806b46b6ae31a1d98598baf22d435b673cae18060a73286e8177e107931a` | MATCH — §3.4 |
| `server/scripts/nfr07-performance-check.mjs` | `9a6412e3c48e09c504a9498cd07e133134755f0c92f9c62e1df7bd30e7e3aece` | `9a6412e3c48e09c504a9498cd07e133134755f0c92f9c62e1df7bd30e7e3aece` | MATCH — §3.4 benchmark |
| `server/scripts/guarded-db-command.mjs` | `9dfd1703d0d271cff06c5044e42a29fd54bf6888b0964790273915b293dfb5dc` | `9dfd1703d0d271cff06c5044e42a29fd54bf6888b0964790273915b293dfb5dc` | MATCH — recorded wrapper identity (§3.2) |
| `server/scripts/nfr07-disposable-db.mjs` | Historical execution hash unavailable | `379ed16df045498a404e91be29a06f6e9b5c058dc3a740d224d7d79b105d1852` | HISTORICAL HASH UNAVAILABLE — final output wording changed after the earlier successful benchmark; current hash is not a runtime identity claim. |

The commit's parent is the recorded application baseline; its tracked changes comprise the registration test, these verification scripts, and documentation. No tracked application, schema, migration, dependency, configuration or build inputs changed in that commit. This cannot establish the contents of every unrecorded dirty or untracked input at execution, and the orchestrator runtime identity remains unavailable. Historical dirty-working-tree executions are not relabelled as clean-commit runs.

### NFR-08 two-reviewer manual walkthrough — requestor-reported success

On 2026-12-05 the requestor explicitly confirmed that both student reviewers passed all seven Sprint 1 journey steps at both 1280px and 390px, including keyboard navigation, visible focus, accessible labels, error communication and applicable workflow states, no horizontal scrolling, and synthetic-account workflows without direct database edits. Reviewer identities, execution dates, browser versions, tested source, screenshots and individual observations were not supplied or independently inspected. NFR-08 is PASS based on this requestor-confirmed report.

The [companion reviewer guide and result template](fd-04-nfr08-review-template.md) now contains a safe, disposable local Docker/PostgreSQL setup using the documented synthetic accounts and seed procedure; exact client/API/database/source checks; startup and cleanup commands; a seven-step Organizer/Participant journey for both 1280px and 390px; supplemental keyboard checks for F-05 to F-08; expected results, focus/error/overflow checks, suggested screenshot names, and a reviewer result table. It explicitly prohibits direct database edits and marks unperformed rows NOT RUN.

**Status:** successful manual review reported by the requestor; no underlying manual results, screenshots, or execution metadata were independently inspected. NFR-08 is **PASS** based on the requestor-confirmed scope above.

## 8. Test/evidence reuse and decisions

- **F-01 authentication:** current `auth.integration.test.ts` and `l7-auth.integration.test.ts` executed against isolated PostgreSQL; both-role login, invalid credentials, identity, logout/replay, exact idle/absolute boundaries, CSRF, cookie policy, password hashing and secret response/log assertions.
- **F-02/F-03:** `events.integration.test.ts`, `public-events.integration.test.ts`, `registration.integration.test.ts`, F-02/F-03 Playwright and client tests exercised publication validation, session/role/owner, public projection, duplicate/full/capacity, persistence, rollback and UI feedback.
- **F-04:** `organizer-registrations.integration.test.ts` and Playwright covered owner-scoped lists, privacy, empty/error states and API restart on a run-scoped fixture. The accepted five-field response allowlist is preserved.
- **F-05/F-06/F-07:** guarded suites exercised deadline/capacity changes, lock serialization, cancellation/idempotency/history/re-registration, check-in `[startAt,endAt)`, duplicate attendance, rollback and access control; Playwright exercised registration, cancellation, check-in, boundary presentation, status loading/retry and privacy.
- **F-08:** `f08.integration.test.ts` passed 7/7, including D-10/BR-18 aggregates, owner/privacy, read-only checks, empty state, concurrent writers, and TEST-F08-04 under the team-agreed Option A procedure. The lifecycle browser test passed in the 31/31 run. These are scoped implementation tests; the F-08 v0.8 contract remains draft and full feature acceptance is out of scope.
- **Lab 7:** current 15m idle/8h absolute auth tests ran in the integration suite. Deployment evidence for revision-specific runtime behavior is retained in Lab 7 docs but not freshly inspected during FD-04.

## 9. Exact remaining gaps and recommended sequence

1. **TEST-SR06-01 / NFR-07:** the local disposable benchmark is complete and passed. Preserve its run evidence and use the exact guarded command in §3.2 for reproducibility. It does not establish deployed Cloud Run latency or replace the separately recorded D-12 decision history. Do not reuse the original 5433 database as a benchmark target unless a separately authorized safe plan is established.
2. **Run Issue #98** before integration/release. Review `.github/workflows/ci-docker.yml`, add/verify the approved `sprint-3-staging` PR target, and obtain candidate-specific required checks for NFR-10/SR-04. Current merged PR #102/#103 rollups are empty; do not claim a CI pass for this baseline.
3. **Issue #99**: freshly inspect deployment revision/image identity, runtime environment, ingress/IAM/secret references (no payload reads); verify health, authenticated smoke paths, persistence/restart, and source/image relationship for NFR-04/NFR-11/NFR-12. Evidence belongs in deployment records; no cloud resource or live service was touched here.
4. **NFR-08 / Issue #100**: retain the requestor-confirmed walkthrough result and obtain individual records or screenshots if needed for final delivery; do not infer unreported F-08-specific checks.
5. **Security debt / Issue #100**: reassess dependency and production-image hardening by 2026-12-13, subject to grading availability. Review `Dockerfile`, package manifests/lockfile and the dependency assessment, then decide remediation and verify the built image/audit. This report neither extends the temporary acceptance nor claims a fix.
6. **Contract/documentation consistency / Issue #100**: correct the stale Q-09 implementation-pending sentence in `docs/system-sds.md` §6 and refresh status snapshots that still describe now-executed tests as skipped. Preserve genuinely historical statements as dated evidence.
7. **F-08 acceptance**: complete independent review and remaining AC-F08-01 to 06 / TEST-F08-01 to 07 work under Issue #100 and separate release gates. Do not treat approved D-10/BR-18 policy or TEST-F08-04 method agreement as whole-contract approval.
8. **FD-04 peer review**: obtain an independent teammate review of this matrix and its dispositions before treating Issue #94 as complete. No review is recorded yet.

No production application behavior, schema, migration, dependency, or accepted business rule changed. Existing business-rule assertions were preserved; the F-03 registration fixture dates now move with the test run, and the NFR-07 runner adds explicit duplicate-response-ID and exact persisted-ID reconciliation assertions. The earlier D-12 two-request duplicate test and three support scripts remain. Remaining work includes the current deployment/CI evidence, residual dependency risk, and separate F-08/product acceptance—not NFR-07 local measurement.

## 10. Current result and boundaries

**FD-04 local verification: PASS for the scoped NFR-05 campaigns and NFR-07 local benchmark, guarded integration evidence, typecheck/build, script syntax, and documented safety/cleanup checks. NFR-08 is PASS based on requestor-confirmed results.** No application behavior defect was demonstrated. FD-04 is not a release approval or full product acceptance: current deployment verification, Sprint 3 CI, F-08 overall acceptance, independent teammate review, and dependency-risk disposition remain open. Issues #95, #98, #99, and #100 retain their independent scope; no issue is closed by this evidence.

Only two isolated local test databases were accessed: the guarded original `127.0.0.1:5433/eventcheck_test/public` and the run-owned disposable `127.0.0.1:15433/eventcheck_test/public`. A post-run read-only query confirmed the original still had 106 Events and 12 Registrations; the disposable database was empty before its container was removed. No credentials, database URL, cookies, secret payloads, or real personal data are included here. The tested integrated source commit remained `b1368bf4002960953fba8fd58e9469a258e1ed97`; the working tree is dirty. App source SHA-256 is `29e6ba7d60fb92f34c6956dc2faa0509898b3db7928c54e5921617dbf0b973a1`; registration test source SHA-256 is `a5c3806b46b6ae31a1d98598baf22d435b673cae18060a73286e8177e107931a`; performance runner SHA-256 is `9a6412e3c48e09c504a9498cd07e133134755f0c92f9c62e1df7bd30e7e3aece`. These are dirty-working-tree results, not clean-commit evidence. No Cloud Run performance pass or independently verified manual accessibility pass is claimed.

Final checks after the Phase 3 test/runner edits and evidence updates:

| Check | Command | Result |
|---|---|---|
| D-12 two-request duplicate races | `node server/scripts/guarded-db-command.mjs -- npm run test --workspace server -- src/registration.integration.test.ts --no-file-parallelism --reporter=verbose -t 'preserves uniqueness across 20 D-12 two-request duplicate races'` | **PASS**, 1 selected test passed; 11 other tests excluded by the name filter; exit 0. The guard reported `.env E2E_DATABASE_URL` and `eventcheck_test/public`. |
| TypeScript | `npm run typecheck` | **PASS**, server and client; exit 0. |
| Production build | `npm run build` | **PASS**, server TypeScript build and Vite production bundle; exit 0. |
| Syntax | `node --check server/scripts/guarded-db-command.mjs && node --check server/scripts/nfr07-performance-check.mjs && node --check server/scripts/nfr07-disposable-db.mjs` | **PASS**, exit 0. |
| Database preservation and disposable-resource cleanup | Guarded read-only identity/count query; Docker container review; TCP port probe on 15433 | **PASS**: original DB `eventcheck_test/public` remained at 106 Events/12 Registrations; prior Docker containers were the only listed containers; `127.0.0.1:15433` was free. |
| Whitespace and evidence-file scan | `git diff --check` plus direct scan of untracked evidence/scripts | **PASS**; a credential-pattern match in the orchestrator is only its URL template composed from a runtime-generated random password. No credential value is stored or printed; the actual value was excluded from output and generated in memory. |

The 106/106 PostgreSQL regression and 64-pass/106-skipped server no-database run remain Phase 2 historical evidence. The current full suite and no-database counts are in §3.4. The two startup failures and first incomplete 9,000-pair run remain separately documented and are not conflated with either successful benchmark execution.

**NFR-08 author evidence:** [KwanchanokThungsuk’s individual record](fd-04-nfr08-review-template.md#authors-individual-reviewer-record--reported-pass) documents the reported seven-step result at both viewports. The inferred historical HEAD and browser-version limitations are stated there. The teammate will complete their own individual record; the aggregate two-reviewer PASS remains requestor-confirmed, not independently inspected.
