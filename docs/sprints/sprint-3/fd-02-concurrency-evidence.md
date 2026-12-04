# Issue #92 — FD-02 Concurrency and Consistency Evidence

**Status:** Implementation and local verification complete; teammate review pending. This evidence does not accept F-08 contract v0.6 or claim full F-08 acceptance.

## Revision and baseline

- Branch: `feature/92-f08-concurrency-verification`.
- Intended base: `sprint-3-staging` at `923a9c7a135f72a11f6c0ace882895aa0888f645` (the merge commit for PR #101).
- PR #101 is merged into `sprint-3-staging`; its F-08 summary implementation is present at this baseline.
- The branch was clean before this work. Tests below ran with HEAD still at `923a9c7a135f72a11f6c0ace882895aa0888f645` and the F-08 integration test modified in the working tree. No new implementation commit exists.
- F-08 contract v0.6 remains **Draft**. D-10/BR-18 calculation policy is recorded as approved; the F-08 contract, its proposed AC/STS, and the full feature remain unaccepted.

Before adding tests, the existing guarded integration runner completed successfully at the clean baseline (exit 0, all 11 suites). The baseline F-08 suite was 3/3 PASS. The baseline command's terminal excerpt did not preserve an aggregate test count, so no aggregate count is assigned here.

## Requirements and scope

The F-08 draft's TEST-F08-04 requires a summary response to correspond to one consistent committed statement snapshot during a coordinated lifecycle writer, followed by a read that matches the new committed state. Its calculation rules are the D-10/BR-18 policy recorded in the contract: `remainingSeats = capacity - activeCount`; historical CANCELLED rows count by record; only valid Attendance on ACTIVE registrations contributes to checked-in; `notCheckedInCount = activeCount - checkedInCount`; the rate is rounded to one decimal and null when there are no ACTIVE rows.

Existing invariants were read from the F-03 Registration contract, F-06 cancellation contract, F-07 check-in contract, Prisma schema, and current API implementations. F-03/BR-09 serializes last-seat registration on the Event row; F-06 retains cancellation history and releases capacity once; F-07 check-in is owner-only in `[startAt, endAt)` and serializes duplicate Attendance writes. No production/API behavior, business rules, schema, migration, or accepted contract was changed.

## New executable scenarios

The four additions are in [`server/src/f08.integration.test.ts`](../../../server/src/f08.integration.test.ts). They are real Supertest API calls against isolated PostgreSQL, followed by independent Prisma/public API checks.

| Scenario | Assertions |
| --- | --- |
| Issue #92 Scenario A — concurrent last-seat registrations | Two distinct Participants submit registration requests while a test-owned transaction holds the Event row. Both requests are started before polling. PostgreSQL reports both relevant Event `FOR UPDATE` query sessions waiting; `pg_blocking_pids()` confirms the holder blocks the queue. Exactly one request returns 201 and one returns 409 `EVENT_FULL`; one ACTIVE row persists, ACTIVE count does not exceed capacity, public remaining places are 0, and F-08 summary equals committed rows. |
| Issue #92 Scenario B — concurrent and repeated cancellation | Two ACTIVE registrations are cancelled concurrently, including two requests against one registration. All three API operations are observed in the Event-row lock queue before release. A further cancellation is sent five simulated minutes later, still before Event start. All requests return the F-06 idempotent 200 outcome; the later response and persisted `cancelledAt` equal the original timestamp, the persisted Registration row remains exactly equal to its pre-retry copy, the repeated request creates no row or state transition, capacity is not released twice, and summary counts equal persisted state. |
| Issue #92 Scenario C — concurrent check-in and duplicate | Three eligible check-in POSTs overlap behind the Event-row lock: two target one registration and one targets another. Two requests return 201 and one returns 409 `ATTENDANCE_ALREADY_EXISTS`; exactly one Attendance per eligible registration persists with matching Event, Participant, and Organizer associations. Summary has checked-in 2, not-checked-in 0, and rate 100, matching persisted records. |
| TEST-F08-04 — uncommitted-data isolation and post-commit refresh | A test-only, run-named table row and `AFTER INSERT` trigger pause the real registration API transaction after its Registration insert but before commit. PostgreSQL lock state and the holder PID confirm that API insert is waiting on the test gate. The summary API returns the old committed snapshot while that insert is uncommitted. After releasing the gate and receiving the registration 201, the next summary exactly matches independently read committed Event/Registration/Attendance records and expected metrics. Trigger, function, and gate table are removed in `finally` and suite cleanup. |

The API-lock helper uses separate sessions for concurrent requests so auth-session refresh does not serialize the intended operations first. It starts each Supertest thenable before polling. Polling is bounded (3 seconds for Event-lock waiters); the lock-holder transaction is bounded (20 seconds), HTTP settlement (10 seconds), and each race test (30 seconds). The PostgreSQL check walks the `pg_blocking_pids()` graph and requires every relevant Event-row waiter to reach the captured test holder, directly or through a preceding waiter. Cleanup always releases the holder, settles started requests, awaits the transaction, disconnects the auxiliary Prisma client, and reports cleanup errors alongside the original failure.

### Cancellation versus check-in

The applicable cancellation and check-in windows are disjoint before start and at/after start. No new invalid “both eligible at once” case was added. Existing tests in `server/src/f07.integration.test.ts` are reused: `TEST-F07-09: enforces before-start and exact-start cancellation/check-in boundaries`, `TEST-F07-09: serializes real API cancellation and check-in behind an Event-row lock`, and `TEST-F07-09: serializes before-start cancellation and rejected check-in behind an Event-row lock`. They exercise real APIs and assert boundary responses and final state; the lock cases ran in the full integration suite below (F-07 17/17). This is existing dependency coverage, not a newly added F-08 test.

### TEST-F08-04 scope and limit

The current API summary is one SQL statement, so its aggregate fields share that statement's PostgreSQL snapshot by construction; the integration test additionally demonstrates that an uncommitted Registration insert is invisible and that a subsequent request after commit sees it. These assertions cover uncommitted-data isolation and post-commit refresh. They do **not** demonstrate a writer committing while the summary request is already executing, and they do not simulate a multi-query read mixing snapshots. The draft contract explicitly requires a coordinated committed lifecycle transition concurrent with a summary request. Because the current test holds the writer uncommitted until after the summary response, that exact timing case remains unverified. No extra timing-sensitive test was added: the query is single-statement and the contract remains draft. A teammate should decide whether a deterministic commit-during-read test is required before accepting TEST-F08-04; if required, agree on a test seam or database synchronization strategy first. This is not a claim that the one-statement snapshot guarantee is absent from implementation.

## Database safety and fixture cleanup

Only `127.0.0.1:5433/eventcheck_test?schema=public` was used for database-backed testing. The shell had no `DATABASE_URL` or `E2E_DATABASE_URL`; the guarded wrapper read only `E2E_DATABASE_URL` from the ignored `.env`, verified protocol/host/port/database/schema exactly, then passed that value to the child integration runner as `DATABASE_URL`. It never passed the development `.env` `DATABASE_URL` targeting database `eventcheck`.

Read-only preflight reported `eventcheck_test|public`, seven migration rows, all seven finished, and zero rolled back. No migrations were run. A final read-only check in `eventcheck_test/public` found zero F-08 fixture users/events/registrations and zero test gate tables/functions. No development, production, or shared UAT database was accessed.

## Execution record

The post-hardening verification below ran on 2026-12-04 at approximately 14:05 ICT, at HEAD `923a9c7a135f72a11f6c0ace882895aa0888f645`. The source test file was modified and uncommitted; this evidence document was updated after the runs. Tested source SHA-256: `971bc0ced48a14451cf9297c3f95da71c417efd3636c891080ff8cfc70aa5f74`. The database wrapper extracted only `E2E_DATABASE_URL` from ignored `.env`, verified the exact URL target and the connected database/schema, and passed it to child processes as `DATABASE_URL`. It did not read or use the `.env` development `DATABASE_URL`.

### Post-hardening verification

- Database preflight: PASS; `eventcheck_test/public`; 7/7 Prisma migrations finished, 0 rolled back.
- Targeted command, repeated three times: `npm run test --workspace server -- src/f08.integration.test.ts --no-file-parallelism -t 'Issue #92 Scenario|one committed snapshot'`, with `DATABASE_URL` supplied only by the exact-target wrapper above. Each repeat: **4 passed, 3 filtered, 0 failed; exit 0**.
- Full command: `npm run test:integration --workspace server`, with the same guarded isolated URL. **106 passed, 0 failed, 0 skipped across 11 suites; exit 0.** F-08: 7/7; F-07: 17/17. The runner also completed the F-06 API restart check.
- Server unit command: `env -u DATABASE_URL -u E2E_DATABASE_URL npm run test --workspace server`. **64 passed, 106 database-dependent tests skipped, 0 failed; 9 files passed and 11 integration files skipped; exit 0.** No database URL was supplied for this run.
- `npm run typecheck` — PASS (server and client; exit 0).
- `npm run build` — PASS (server TypeScript and client production build; exit 0).
- `git diff --check` — PASS (exit 0).
- Read-only post-run cleanup query: 0 matching F-08 users, Events, Registrations, gate tables, and gate functions.
- Actual wrapper invocation: `node /private/tmp/fd02-guarded-verify.mjs`; the wrapper content is temporary and not a repository change. The preceding command block is the reproducible guarded invocation procedure.

For local reproduction without printing or using the development database URL, extract and validate only the ignored E2E URL, then use the repository guard:

```sh
E2E_DB="$(node --input-type=module -e '
import fs from "node:fs";
const line = fs.readFileSync(".env", "utf8").split(/\r?\n/).find(entry => entry.startsWith("E2E_DATABASE_URL="));
if (!line) process.exit(2);
const value = line.slice("E2E_DATABASE_URL=".length).trim().replace(/^\"|\"$/g, "");
const url = new URL(value);
if (url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" || url.port !== "5433" || url.pathname !== "/eventcheck_test" || url.searchParams.get("schema") !== "public") process.exit(2);
process.stdout.write(value);
')"
for repeat in 1 2 3; do
  DATABASE_URL="$E2E_DB" npm run test --workspace server -- src/f08.integration.test.ts --no-file-parallelism -t 'Issue #92 Scenario|one committed snapshot' || exit $?
done
DATABASE_URL="$E2E_DB" npm run test:integration --workspace server
unset E2E_DB
env -u DATABASE_URL -u E2E_DATABASE_URL npm run test --workspace server
npm run typecheck
npm run build
git diff --check
```

The integration runner independently rejects any URL other than the exact allowed target and verifies `current_database()` / `current_schema()` before invoking suites.

### Baseline before edits

- Command: guarded `npm run test:integration --workspace server` (same E2E URL extraction and exact-target validation described above).
- Result: PASS, exit 0, 11 integration suites completed. Baseline `src/f08.integration.test.ts`: 3/3 PASS.
- Aggregate baseline count is not preserved in the captured terminal output and is intentionally omitted.

### Test-harness development runs

These failures were in the newly written test synchronization, not in production behavior; the cases were corrected and then passed:

- First focused run: 3 PASS / 4 FAIL. Vitest's default 5-second timeout expired while synchronization was polling; the initial test-harness experiment used a transaction advisory-lock function whose `void` result Prisma could not deserialize. This was discarded. The final synchronization uses a test-owned Event row lock or run-scoped gate-table row lock; no advisory lock is part of the final test mechanism.
- Second focused run: 4 PASS / 3 FAIL. Requiring every lock-queue process to list the holder as its *direct* blocker was too strict; PostgreSQL can report a preceding waiter as a direct blocker. The final helper verifies that all relevant Event-lock waiters reach the captured holder in the transitive `pg_blocking_pids()` chain. Separate sessions avoid auth-refresh serialization. The snapshot gate is a test-owned PostgreSQL row lock.
- No product code was changed in response to these harness failures.

### Corrected repeatability run

- Historical command: a guard wrapper loaded and validated `E2E_DATABASE_URL`, then ran `npm run test --workspace server -- src/f08.integration.test.ts --no-file-parallelism -t 'Issue #92 Scenario|one committed snapshot'` three times before the latest strengthening.
- Each repeat: 4 PASS, 3 excluded by the test-name filter, 0 failures; exit 0.
- These historical repeats preceded the final server-clock reset in suite teardown; the historical full run below included that reset. The latest post-hardening runs above include all current test-source changes.

### Earlier PostgreSQL integration regression (historical)

- Historical command: guarded `npm run test:integration --workspace server` (the repository's exact-target runner; wrapper passed only the validated E2E database value).
- Database: verified `eventcheck_test/public`.
- Result: **106 PASS, 0 FAIL, 0 skipped across 11 suites; exit 0.** This includes the final F-08 7/7, F-07 17/17, all existing F-01–F-07/provisioning integration suites, and the F-06 built-API restart verification (`TEST-F06-07` PASS).
- The F-07 controlled rollback test prints its expected injected-failure stack to stderr while passing; it is not an integration failure.

### Unit, type, build, and whitespace checks

- `env -u DATABASE_URL -u E2E_DATABASE_URL npm run test --workspace server` — PASS: 64 passed, 106 database integration tests skipped because no DB URL was supplied; 9 test files passed, 11 integration files skipped. This run did not access a database.
- `npm run typecheck` — PASS for server and client.
- `npm run build` — PASS for server and client (server TypeScript build; Vite production client build).
- `git diff --check` — PASS.
- Frontend Vitest and Playwright were not run; no frontend/browser files changed.

## Requirements-to-test mapping and limits

| Issue #92 scenario / AC relationship | Executable evidence | Status on this working tree |
| --- | --- | --- |
| Concurrent registration under capacity (Scenario A; F-03 AC-F03-10/BR-09; F-08 AC-F08-02, proposed) | `Issue #92 Scenario A` in `server/src/f08.integration.test.ts`; final full integration run | PASS |
| Concurrent cancellation and repeated cancellation (Scenario B; F-06 AC-F06-04/06/10; F-08 AC-F08-01/02, proposed) | `Issue #92 Scenario B`; final full integration run | PASS |
| Concurrent check-in and duplicate prevention (Scenario C; F-07 AC-F07-06; F-08 AC-F08-03/04, proposed) | `Issue #92 Scenario C`; final full integration run | PASS |
| Check-in versus cancellation boundary lock behavior (Scenario D) | Existing F-07 `TEST-F07-09` exact-start and before-start real API lock cases; F-07 suite 17/17 in final full run | PASS for the documented boundary outcomes; no claim that both operations are simultaneously eligible |
| Summary read during uncommitted write and post-commit refresh (Scenario E; F-08 TEST-F08-04; proposed AC-F08-01 through 04) | New `TEST-F08-04` gate-trigger test; latest full integration run | PARTIAL against the draft test inputs: uncommitted-data isolation and subsequent refresh are executed; writer commit during the summary request is not directly synchronized. The one-SQL-statement implementation makes mixed snapshots across several summary queries inapplicable. |

The F-08 AC/STS are still draft and not bindingly accepted. This evidence demonstrates these specific concurrency and consistency cases; it does not establish all F-08 acceptance, TEST-F08-03 lifecycle coverage, TEST-F08-07 full browser lifecycle, SR-06 performance, independent peer review, or formal contract/release acceptance. The snapshot scenario uses a Registration insert; cancellation and check-in summary changes are reconciled after their committed API races, but no trigger-paused cancellation/check-in test or commit-during-summary-request test was added. Whether those additional interleavings are required needs teammate review of the draft TEST-F08-04 wording; no requirement is silently inferred.

## Issue #92 status

- [x] Existing F-08 summary behavior baseline and relevant integration suites run before changes.
- [x] Real PostgreSQL API concurrency tests added for capacity-limited registration, simultaneous/idempotent cancellation, duplicate and distinct check-in, and a summary read during an uncommitted Registration insert.
- [x] Actual lock waits verified with PostgreSQL backend state, bounded coordination, and cleanup.
- [x] Summary results compared to committed database records after writes; capacity, cancellation-history, and attendance invariants asserted.
- [x] Repeated targeted concurrency/snapshot cases passed 3/3 runs.
- [x] Full isolated PostgreSQL integration suite, server unit suite, typecheck, build, and whitespace checks recorded.
- [ ] Teammate review and approval.

Issue #92 is ready for teammate review, not ready to close. No files have been committed or pushed.
