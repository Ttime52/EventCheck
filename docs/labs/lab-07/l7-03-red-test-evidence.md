# L7-03 — Issue #73 genuine RED evidence

## Prerequisites and revision identity

- Team agreement: Issue #71, both explicit comments before L7-02.
- PR #85 was APPROVED at `52d908ca4947a231b0f9989eaa835f31754e98e6` on 29 November 2026 at 01:00:52 ICT, then merged at 01:00:59 ICT.
- Integrated contract / branch base / tested HEAD: `56ec6b885b1c13f1f423c2d22972817c28d5749f`, verified latest staging before branch creation.
- Branch: `feature/73-l7-03-red-test`; clean before new test/evidence files.
- Actual production behavior is identical to pre-change main `19a4a0921985ff4378e08fbeca245fd274dd3798` for auth, routes and schema. Intervening changes are the reviewed contract and existing F-02 locator correction; no 15-minute implementation exists.
- Original accepted Sprint 1 candidate: `da3fa630be862955c973cc9e0c8cddcc5e1dcd6e` (the supplied task text omitted characters; this is the repository-recorded identity). Lab 6 accepted release: `12f30b725ce290839a4321b67a04a56a89111f71`.
- The test source was uncommitted on base `56ec6b885b1c13f1f423c2d22972817c28d5749f` during the original RED executions. It was subsequently committed as RED commit `46a0ae338ab42a2af0d6cd34929e7d3d876b0316` and associated with PR #86. Its execution-time SHA-256 is preserved in [static checks](evidence/l7-03/static-checks.txt). No historical evidence was rewritten.

## Test implementation and clock

`server/src/l7-auth.integration.test.ts` contains 12 executable cases covering the eight approved STS IDs. Vitest/Supertest exercise real API middleware with isolated PostgreSQL.

Only `Date` is faked via `vi.useFakeTimers({ toFake: ["Date"] })` and `vi.setSystemTime`; timers and database/HTTP I/O remain real. `afterEach` and teardown restore real time. Authentication's actual `new Date()` is controlled; the business-rule provider is not used as a substitute. Fixture time is `2099-11-29T03:00:00.000Z`; stored timestamps are explicit millisecond instants. No production clock abstraction or source edit was introduced.

Real-login checks verify the API creates the fixed 8-hour absolute expiry. Since PostgreSQL timestamp defaults use the database clock, setup explicitly aligns that new session's creation/activity with the controlled login instant, without changing its API-produced absolute expiry. No protected request is used to prepare an idle-boundary fixture.

Each route boundary has separate session/Event fixtures. TEST-08 first executes an independent valid-session control against a separate Event and confirms the route's normal success (201 or 200). Mutation requests use Origin matching `CLIENT_ORIGIN`, so CSRF/role/resource failure does not substitute for the intended auth result.

## Database safety and cleanup

Shell database variables were initially unset. The ignored root environment file's development `DATABASE_URL` was classified unsafe and was not used. Its existing E2E configuration passed the exact `127.0.0.1:5433/eventcheck_test?schema=public` guard. Only the child test process uses that isolated URL; no environment file or credentials were changed or printed.

A read-only preflight verified `current_database() = eventcheck_test`, `current_schema() = public`, and all five required tables. The initial sandbox connection check was blocked; the approved outside-sandbox preflight succeeded. No migration, reset, truncation or provisioning command was run.

New fixtures have UUID-scoped synthetic users, Events and sessions. Creation is sequential and tracked; teardown deletes only run-owned Attendance, Registration, Event, Session and User records in foreign-key order, reports cleanup failures, and disconnects in `finally`. The original read-only cleanup check found zero L7 synthetic users and zero L7 synthetic Events; see [cleanup-check.txt](evidence/l7-03/cleanup-check.txt). That cleanup evidence predates the approximately 01:20 ICT reproduction and does not establish a new post-reproduction database query. The existing baseline suite used its established isolated-test fixtures; it was not executed on development or UAT data.

## Actual executions — 29 November 2026, Asia/Bangkok

The existing baseline started at 01:07:19 before the new test source was added, as recorded by the contemporaneous execution chronology. The original wrapper `/private/tmp/eventcheck-l7-03-run.mjs` is available and confirms that the baseline transcript's `HEAD: ... + uncommitted test/evidence files` suffix was a hardcoded generic header: it appended that text to `git rev-parse HEAD` for every action and never captured `git status`. The baseline run used the committed production implementation at `56ec6b885b1c13f1f423c2d22972817c28d5749f`; the Lab 7 test source was added afterward according to the recorded run sequence. The exact contents of the working tree at baseline time cannot be independently reconstructed from that wrapper, Git history or preserved log. The header does not prove that the L7 test file existed then, nor does it prove a clean tree. Original logs are preserved unchanged. The later portable-runner reproduction records actual short status and source hashes. Exact timestamps, commands, base SHA, output and exit codes remain in the individual transcripts.

| Execution | Result | Exit | Evidence |
| --- | --- | --- | --- |
| Existing F-01 baseline | 7 passed, 0 failed, 0 skipped | 0 | [baseline.txt](evidence/l7-03/baseline.txt) |
| Literal exact-boundary tests | 2 failed, 10 excluded by name filter | 1 | [exact.txt](evidence/l7-03/exact.txt) |
| Complete new Lab 7 suite | 5 passed, 7 failed, 0 skipped | 1 | [suite.txt](evidence/l7-03/suite.txt) |
| Preserved-behavior subset | 5 passed, 7 excluded by name filter | 0 | [preserved.txt](evidence/l7-03/preserved.txt) |
| Server/client TypeScript | PASS | 0 | [typecheck.txt](evidence/l7-03/typecheck.txt) |
| Runner syntax / production diff / whitespace | PASS | 0 | [static-checks.txt](evidence/l7-03/static-checks.txt) |

The filters intentionally isolate scenarios; they do not disable tests in source. The full new suite executes all 12 cases without skips. Baseline/subset reruns do not add unique cases.

Exact npm commands executed with the verified isolated environment:

```sh
npm run test --workspace server -- src/auth.integration.test.ts --no-file-parallelism
npm run test --workspace server -- src/l7-auth.integration.test.ts --no-file-parallelism -t TEST-L7-01-02
npm run test --workspace server -- src/l7-auth.integration.test.ts --no-file-parallelism
npm run test --workspace server -- src/l7-auth.integration.test.ts --no-file-parallelism -t 'TEST-L7-01-01|TEST-L7-01-04|TEST-L7-01-05|TEST-L7-01-06|TEST-L7-01-07'
npm run typecheck
node --check server/scripts/l7-03-red-check.mjs
git diff --check
```

The original executions used `node /private/tmp/eventcheck-l7-03-run.mjs baseline|exact|suite|preserved`, invoked separately in that order. They are preserved unchanged in the four original transcripts. The portable helper `server/scripts/l7-03-red-check.mjs` now records the Git HEAD and complete short working-tree status at launch, the configuration source (`shell DATABASE_URL` or `E2E_DATABASE_URL` loaded from `.env`), SHA-256 hashes of the test source and production authentication source, and the child process exit, signal, timeout or spawn error separately. It uses timestamped new log names and refuses to overwrite an existing file. It rejects any effective target other than `127.0.0.1:5433/eventcheck_test?schema=public`, then verifies the connected database/schema read-only before invoking Vitest. No credential values are written to logs. The original wrapper runs remain the source of the historical RED results; the portable helper's exact/suite reruns are separate reproducibility checks.

**Reproducibility check — 29 November 2026, approximately 01:20 ICT:** the owner executed the portable helper on macOS with `DATABASE_URL` unset, so it loaded `E2E_DATABASE_URL` from `.env`. Both logs record HEAD `56ec6b885b1c13f1f423c2d22972817c28d5749f`, the working tree at launch, the isolated database identity, and matching source hashes (test `bc92d295f39c2032903294c49504462d459be3d79904614fcb68c0379a33db86`; production auth `1fd92dd7b5f3c7ad6f19ad56c42fc5d18044c0c6ad0c97541dee74b6b1a5a486`). Exact-boundary reproduction: 2 expected failures, 10 name-filtered, HTTP 200 received where 401 was expected, exit 1, no signal/process error: [exact reproduction log](evidence/l7-03/exact-2026-11-28T18-20-06-281Z.txt). Full-suite reproduction: 5 pass, 7 expected failures, 0 skipped, exit 1, no signal/process error: [full-suite reproduction log](evidence/l7-03/suite-2026-11-28T18-20-16-212Z.txt). The seven failures correspond to TEST-L7-01-02 (2 roles), -03 (registration), and -08 (4 protected routes); each fails at the expected HTTP status assertion because the unchanged production policy still permits the request. The original execution logs remain intact and continue to document the earlier run. These later executions reproduce the same result and are separately recorded, not substituted for the originals.

The runner records future invocation metadata and does not place credentials in its header. Its child output sanitizes session-cookie and PostgreSQL URL patterns before logging. Source SHA values above were independently recomputed from the current files and match both reproduction logs. The read-only cleanup check recorded zero run-prefixed synthetic users and Events after execution; no cleanup/deletion operation was performed by that check. No GREEN assertions have yet run past their first expected RED status failures.

## Meaningful RED result

Actual exact-boundary output:

```text
TEST-L7-01-02: exact literal 15-minute cutoff rejects role fixture 0
TEST-L7-01-02: exact literal 15-minute cutoff rejects role fixture 1
AssertionError: expected 200 to be 401
- Expected: 401
+ Received: 200
Tests 2 failed | 10 skipped (12)
```

Both roles authenticated at exactly 15 minutes because production still allows 30 minutes. The complete suite also observed registration/check-in HTTP 201 and cancellation/summary HTTP 200 at the new cutoff; these must instead be 401 under the prospective rule. All seven failures occurred at the first status assertion in `denied()`, not from compilation, connection, CSRF, fixture, ownership or time-mocking failures. The normal-success route controls and preserved tests passed. These old-code successes may commit synthetic domain records under the still-valid old policy; teardown removed them.

The later cookie/invalidation/no-refresh/no-domain-write assertions are implemented but are **not verified passing** for the RED scenarios: execution stops at the failing status assertion. They must execute after the L7-04 fix. No GREEN execution is claimed.

## AC → actual tests → observed old-code result

All cases are in `server/src/l7-auth.integration.test.ts`.

| AC | STS | Actual scenario | Expected old-code result | Actual result |
| --- | --- | --- | --- | --- |
| AC-L7-01-01 | TEST-L7-01-01 | Both roles at 14m59.999s; persisted activity and absolute expiry | PASS | PASS |
| AC-L7-01-02 | TEST-L7-01-02 | Exact literal cutoff, two role fixtures | RED: 200 instead of 401 | 2 expected failures |
| AC-L7-01-03 | TEST-L7-01-03 | Eligible Participant registration at 15m00.001s | RED: 201 instead of 401 | Expected failure |
| AC-L7-01-04 | TEST-L7-01-04 | Real login; activity at 14m/28m; fixed absolute expiry | PASS under old and new policy | PASS |
| AC-L7-01-05 | TEST-L7-01-05 | Exact 8-hour expiry with recent activity; fresh login for both roles | PASS | PASS |
| AC-L7-01-06 | TEST-L7-01-06 | Anonymous discovery, no public activity refresh, role and owner denials, authorized reads | PASS | PASS |
| AC-L7-01-07 | TEST-L7-01-07 | Both-role logout, cookie clearing, persisted invalidation and replay | PASS | PASS |
| AC-L7-01-02 | TEST-L7-01-08 | Four independent valid-route controls and exact-cutoff registration/cancellation/attendance/summary requests | RED: 201/200 instead of 401 | 4 expected failures |

TEST-04 verifies persisted refresh and fixed absolute lifetime; its success alone does not distinguish a 15-minute implementation from the old 30-minute implementation. TEST-02/08 supply the decisive prospective-boundary checks. No contract expansion is needed or silently made.

## Isolation and handoff

Production `server/src/auth.ts` remains unchanged: `IDLE_MS = 30 * 60 * 1000`, `ABSOLUTE_MS = 8 * 60 * 60 * 1000`. Routes, Session schema and migrations were not edited. Existing tests, approved contracts and historical evidence were not weakened, skipped or rewritten.

For L7-04, the seven expected failures must turn green without weakening their literal cutoff/status assertions. The five already passing preservation cases and existing F-01 baseline must stay passing. Existing TEST-F01-06/07 uses the implementation constant for its old boundary setup; retain historical 30-minute results and document any necessary prospective test revision rather than letting that constant-derived test replace the independent new oracle.

## CI integration handoff chronology

At the original RED evidence capture, the CI integration runner invoked `npm run test:integration --workspace=server` but its `server/scripts/integration-check.mjs` suite list omitted `src/l7-auth.integration.test.ts`. The backend unit phase also did not execute the database-dependent Lab 7 tests without isolated database configuration because the suite used `describe.skipIf(!isIsolatedTestDatabase())`. That was the runner state when the RED test was expected to fail against the 30-minute implementation; it was not evidence that CI had verified the 15-minute policy. L7-05 / PR #88 subsequently added the suite to the guarded integration runner, and the successful staging integration run is recorded in [regression/integration evidence](regression-integration.md).

Original handoff plan (subsequently completed):

1. **L7-04 / Issue #74:** implement the approved 15-minute idle policy while retaining the eight-hour absolute lifetime. Run the unchanged Lab 7 assertions on isolated PostgreSQL; expected GREEN is all 12 cases passing, including the exact boundary, expired request response/cookie/session assertions and no-mutation checks. The five preservation cases and existing authentication baseline must also pass. Do not soften the literal 15-minute oracle.
2. **L7-05 / Issue #75:** update `server/scripts/integration-check.mjs` to include `src/l7-auth.integration.test.ts` in its guarded PostgreSQL suite list, then verify `.github/workflows/ci-docker.yml` executes it through the existing `npm run test:integration --workspace=server` step. Retain every existing suite and the strict `127.0.0.1:5433/eventcheck_test?schema=public` guard. CI evidence must show all 12 Lab 7 cases executed and passed with zero database-related skips before staging integration.

The two steps above were the handoff plan at the RED evidence checkpoint. L7-04 / Issue #74 and L7-05 / Issue #75 were subsequently completed through PRs #87 and #88; L7-05 added the suite to CI and integrated it into staging. See the linked GREEN and regression/integration records for separate execution evidence. Main release and deployment remain under Issue #76.

At the time of the RED executions, the test source was uncommitted and production remained unchanged. The RED test and original evidence were committed at `46a0ae338ab42a2af0d6cd34929e7d3d876b0316` on `feature/73-l7-03-red-test`, then reviewed and merged through PR #86 (final reviewed head `3ed550e2c1ec24562b79a05ca4bd41255f688a36`; staging merge `7dc10791f9a44c11a905acd315b5a491de65d6b2`). The former statement that a documentation correction was currently pending commit described the evidence-authoring working tree at that time only; it is not current repository status. Subsequent GREEN and regression results are recorded in the L7-04/L7-05 evidence. No main release or deployment is claimed here.
