# L7-05 regression and integration evidence

## Baseline and environment

- Final local verification: 2026-11-29, approximately 12:26–12:28 Asia/Bangkok.
- Branch: `feature/l7-05-regression-integration`.
- Baseline SHA: `46c59e97e52aac0526343dfcbe6ec38e0cb15e5d`, the local history's PR #87 staging merge. That history also includes PR #85 and #86 merges. Tested code SHA: `05f3ae4e9aba33571f8a2e07ea77870a00bd2edd` (L7-05 runner commit). Evidence documents and console logs were added afterward; they do not change the tested code.
- Node.js v25.8.0; PostgreSQL 16.16; Playwright 1.65.0. CI uses Node.js 24 and PostgreSQL 16 Alpine.
- Database: `eventcheck_test/public` at `127.0.0.1:5433`, verified by read-only query. Prisma reported all seven migrations applied. The development database on port 5432 was not used.
- `server/src/auth.ts` retains the 15-minute idle limit and independent 8-hour absolute lifetime.
- CI workflow: `.github/workflows/ci-docker.yml`, job `test-and-docker`. It starts PostgreSQL with a health check, runs migrations and seed, then invokes the guarded integration runner. [CI run 46229329347](https://github.com/Ttime52/EventCheck/actions/runs/46229329347) passed on PR head `756f3b28af5595716c352bf5a7fd334237db4519`; see the [sanitized CI summary](evidence/l7-05/ci-run-46229329347.md).
- Tracking Issue: [#75](https://github.com/Ttime52/EventCheck/issues/75). [PR #88](https://github.com/Ttime52/EventCheck/pull/88) was approved and merged into `sprint-2-staging`. Its final reviewed head was `922c3edf11da6b25b94e47d21b35e2a0f9804f1a`; the integrated staging revision is `45f56764c2bd2dd2641edc9da4566efa63eae548`.

## Execution record

All results below are **local**, on code commit `05f3ae4e9aba33571f8a2e07ea77870a00bd2edd`. Full output: [PostgreSQL integration](evidence/l7-05/postgres-integration.txt) and [E2E](evidence/l7-05/e2e.txt).

| Evidence | Suite | Command | Passed | Failed | Skipped | Result |
|---|---|---|---:|---:|---:|---|
| L7-05-01 | Backend typecheck | `npm.cmd run typecheck --workspace=server` | 1 check | 0 | 0 | Passed |
| L7-05-02 | Backend default Vitest | `npm.cmd test --workspace=server -- --run` | 64 | 0 | 102 | Unit tests passed; database suites skipped by default command |
| L7-05-03 | Frontend Vitest | `npm.cmd test --workspace=client -- --run` | 37 | 0 | 0 | Passed |
| L7-05-04 | PostgreSQL integration | `npm.cmd run test:integration --workspace=server` with isolated `DATABASE_URL` | 102 | 0 | 0 | Passed, including restart verification |
| L7-05-05 | Full Playwright E2E | `npm.cmd run test:e2e` | 30 | 0 | 0 | Passed |
| L7-05-06 | Missing database configuration guard | `npm.cmd run test:integration --workspace=server` with `DATABASE_URL` unset | 0 | 0 tests executed | 0 | Correctly failed with exit code 2 before tests; [output](evidence/l7-05/missing-database-config.txt) |

The runner now includes `src/l7-auth.integration.test.ts`, prints verbose test names, and verifies database identity before launching suites. Missing or unavailable test database configuration exits nonzero. The initial failed attempts were superseded by successful full reruns after port 5433 became available. No test assertion or production authentication logic changed.

## Regression matrix

Backend rows use L7-05-04. Browser rows use L7-05-05 where a relevant E2E test exists.

| Feature | Test files | Authentication-dependent behavior verified | Actual result | Evidence |
|---|---|---|---|---|
| F-01 | `auth.integration.test.ts`, `l7-auth.integration.test.ts`, `e2e/f01-auth.spec.ts` | Both roles, server identity, logout/replay, exact 15-minute cutoff, refresh, independent 8-hour cutoff, protected routes | 7/7 existing and 12/12 Lab 7 integration passed; E2E passed | 04, 05 |
| F-02 | `events.integration.test.ts`, `e2e/f02-event-publishing.spec.ts` | Publishing, ownership, participant denial, expired Organizer session | 7/7 integration passed; E2E passed | 04, 05 |
| F-03 | `public-events.integration.test.ts`, `registration.integration.test.ts`, `e2e/f03-registration.spec.ts` | Public discovery, registration, duplicates, My Registrations | 5/5 and 11/11 integration passed; E2E passed | 04, 05 |
| F-04 | `organizer-registrations.integration.test.ts`, `e2e/f04-organizer-registrations.spec.ts` | Organizer list, ownership and role restrictions | 7/7 integration passed; E2E passed | 04, 05 |
| F-05 | `f05.integration.test.ts`, `e2e/f05-capacity-deadline.spec.ts` | Owner capacity/deadline, closed registration | 13/13 integration passed; E2E passed | 04, 05 |
| F-06 | `f06.integration.test.ts`, `e2e/f06-registration-cancellation.spec.ts` | Cancellation, re-registration, ownership and history | 16/16 integration passed; E2E passed | 04, 05 |
| F-07 | `f07.integration.test.ts`, `e2e/f07-check-in.spec.ts`, `e2e/f06-registration-cancellation.spec.ts` | Check-in role, eligibility, attendance visibility and persistence | 17/17 integration passed; E2E passed | 04, 05 |
| F-08 | `f08.integration.test.ts` | Organizer Event Summary session, role, ownership and read-only denials | 3/3 integration passed; no dedicated F-08 E2E test identified | 04 |

The PostgreSQL runner also passed 4/4 production provisioning integration tests and the F-06 restart check. They are included in its 102-test total.

### AC and test traceability for the regression matrix

The AC ranges below identify relevant contract criteria, not a claim that every criterion has complete UI coverage. Verification methods distinguish real PostgreSQL API assertions from browser workflows. F-08 AC remain draft and have partial coverage as noted in the Sprint 3 contract.

| Feature | Relevant AC IDs | Specific executed test IDs | Verification method |
|---|---|---|---|
| F-01 | AC-F01-01–08, AC-F01-10–12; L7-01 approved idle criterion | TEST-F01-01–08, TEST-F01-10/11, TEST-L7-01-01–08 | Isolated PostgreSQL API requests with controlled clock; Playwright login, identity, logout and expired-session flows |
| F-02 | AC-F02-01–08 | TEST-F02-02–10, TEST-F02-12/13/14 | PostgreSQL event API ownership and validation assertions; Playwright publishing and expiration-message workflow |
| F-03 | AC-F03-01–12 | TEST-F03-01/02/04–12, TEST-F03-16/19/20 | Public and authenticated API assertions against PostgreSQL; Playwright discovery, registration and My Registrations |
| F-04 | AC-F04-01–10 | TEST-F04-01–10 | PostgreSQL owner-scoped registration reads and denials; Playwright Organizer/Participant persisted registration workflow |
| F-05 | AC-F05-01–12 | TEST-F05-01–12 | PostgreSQL capacity/deadline boundary, concurrency and rollback checks; Playwright settings and closed-registration flows |
| F-06 | AC-F06-01–13 | TEST-F06-01–15, TEST-I15-02 | PostgreSQL cancellation, re-registration, ownership, locking and restart checks; Playwright lifecycle workflow |
| F-07 | AC-F07-01–12 | TEST-F07-01–12, TEST-I15-01 | PostgreSQL check-in window, role, ownership and attendance assertions; Playwright check-in and attendance flows |
| F-08 | Draft AC-F08-01–06 | TEST-F08-01/02/04/05 | PostgreSQL Organizer Event Summary totals, rate, session, role and ownership assertions; dedicated F-08 browser coverage remains a gap |

## Failure and defect record

| ID | Feature | Expected | Initial observation | Root cause | Outcome |
|---|---|---|---|---|---|
| L7-05-F01 | Database-backed suites | Test database reachable | `ECONNREFUSED` at port 5433 | No listener answered on the required isolated port at the time; why it subsequently started is not known | Port 5433 later became available; full integration and E2E reruns passed |
| Historical F-02 | Expired Organizer E2E | Expiration message on login | Earlier strict locator collision | Generic status locator matched two elements | Current test targets `.login-card > [role="status"]`, retains the message assertion, and passed in L7-05-05 |

## CI and staging integration

The earlier [CI run #46229329347](https://github.com/Ttime52/EventCheck/actions/runs/46229329347) was a successful PR #88 run before the final traceability-documentation update. It remains historical evidence for its tested PR head; it is not the latest integrated-candidate run.

PR #88 was reviewed by KwanchanokThungsuk, approved at final head `922c3edf11da6b25b94e47d21b35e2a0f9804f1a`, and merged into `sprint-2-staging` as `45f56764c2bd2dd2641edc9da4566efa63eae548` on 2026-11-29. The successful [CI run #46230445422](https://github.com/Ttime52/EventCheck/actions/runs/46230445422) tested generated merge revision `690844d051cff40ed54a4a4a839ffa9c4d7c4c70`. That revision and the integrated staging merge have identical parents and tree SHA `7932abc7c8752287f8920addb055b087a1eb98bc`, so the run tested the exact integrated Git tree.

Run #46230445422 completed successfully: PostgreSQL integration 102/102 (including Lab 7 12/12 and the existing F-01 regression 7/7); backend unit phase 64 passed with 102 database tests skipped in that separate default invocation; client 37/37; Playwright 30/30; typecheck/build and Docker build passed. The PostgreSQL step applied the seven existing migrations to its isolated CI database and ran the guarded integration runner, including the Lab 7 suite. The integration runner also completed the F-06 restart check. Counts from separate unit and integration phases are not combined as unique tests.

**L7-05 status: COMPLETE and handed off to L7-06 / Issue #76.** No main merge, deployment, or post-deployment verification is claimed by this L7-05 record.
