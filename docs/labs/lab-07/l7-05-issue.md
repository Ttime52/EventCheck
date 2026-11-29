# L7-05: Regression & Integration Testing — F-01 Idle Session Timeout

## Dependencies

- L7-01 change request and agreement: #71
- L7-02 contract revision: #72 and PR #85
- L7-03 RED evidence: #73 and PR #86
- L7-04 GREEN implementation: #74 and PR #87
- All three PRs are merged into `sprint-2-staging`; L7-05 baseline is `46c59e97e52aac0526343dfcbe6ec38e0cb15e5d`.

## Scope

Run approved F-01 changed-behavior and preserved-behavior tests against a real isolated PostgreSQL database. Verify both roles, server-derived identity, logout, revoked sessions, exact 15-minute idle cutoff, activity refresh, and the independent 8-hour absolute lifetime. Run relevant F-02 through F-08 backend regression suites and the full E2E command. Do not change production authentication policy or unrelated business rules.

## PostgreSQL CI requirements

- The CI job must start a dedicated `eventcheck_test/public` PostgreSQL service, verify readiness, apply migrations, and seed it before tests.
- `server/src/l7-auth.integration.test.ts` must execute in the guarded integration runner, with test names, passed, failed, and skipped counts visible in the log.
- Missing or invalid `DATABASE_URL` must fail the job; a skipped Lab 7 suite must not be counted as a pass.
- Test data must be isolated and cleaned up. Do not log credentials.
- Preserve the existing integration, unit, frontend, E2E, and Docker checks.

## Regression and E2E requirements

- F-02: Organizer publishing and owner authorization; Participant denial; expired Organizer session returns to login with the expiration message.
- F-03: public discovery, registration, duplicate prevention, and My Registrations.
- F-04: Organizer registration management and ownership restrictions.
- F-05: capacity and deadline enforcement.
- F-06: cancellation, re-registration, ownership, and persisted history.
- F-07: check-in authorization, eligibility, and attendance persistence.
- F-08: Organizer Event Summary session, role, ownership, and read-only restrictions.
- Investigate the historical F-02 strict locator failure without skipping the test or weakening its message assertion.

## Evidence and review

Record the tested SHA and working-tree state, commands, environment, database identity, per-suite counts, regression matrix, failures, CI run ID and URL, reviewer decision, merge SHA, and post-merge verification. Distinguish local execution from CI execution.

Peer reviewer checklist:

- [x] Confirm Lab 7 tests actually run against PostgreSQL in CI and no required suite silently skips.
- [x] Reproduce the test results and verify assertions were not weakened.
- [x] Check test data isolation and cleanup.
- [x] Check F-02 expiration-message locator and F-01 through F-08 relevant coverage.
- [x] Confirm 15-minute idle and 8-hour absolute policies remain unchanged.
- [x] Confirm evidence names the tested commit and reports failed/skipped tests truthfully.

## Completion criteria

- [x] Local PostgreSQL integration and full E2E results recorded.
- [x] Required CI checks pass and show the Lab 7 suite executing.
- [x] Teammate provides substantive review and approval.
- [x] PR merges into `sprint-2-staging`; merge SHA and post-merge verification recorded.

Do not merge into `main` or deploy to GCP in L7-05.

Local execution evidence: `docs/labs/lab-07/regression-integration.md`. L7-05 review and staging integration are complete: PR #88 was approved and merged at staging revision `45f56764c2bd2dd2641edc9da4566efa63eae548`; CI run [#46230445422](https://github.com/Ttime52/EventCheck/actions/runs/46230445422) passed on an identical Git tree. The release PR and deployment remain with L7-06 / Issue #76.
