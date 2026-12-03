# FD-01 - F-08 Contract and Implementation Completion

**Snapshot:** 2026-12-03<br>
**Feature:** F-08 Registration and Attendance Summaries (Issue #55)<br>
**Working branch:** `feat/f08-registration-summary`<br>
**Baseline at start:** `5d42ac33cbea4061b87779102bdfc91f54a75082`<br>
**Implementation commit:** `e1cb13dae57bc20bd2547624d4f898e2d6428843`<br>
**Contract:** [F-08 v0.6 status update](f-08-registration-attendance-summary.md)<br>
**Overall status:** UI implementation complete for FD-01; F-08 feature acceptance and release integration remain pending.

## 1. Outcome

The Organizer summary panel now reads all seven approved metrics from `GET /api/v1/organizer/events/:eventId/summary`. It no longer computes aggregate counts from separate registration and attendance responses. The component shows loading and error states, supports retry and explicit refresh, renders `null` attendance rate as `N/A`, and requests a fresh summary after a successful check-in. Registration and attendance endpoints remain in use for the participant rows and check-in controls.

No server implementation change was needed in FD-01: the owner-scoped, aggregate-only, single-statement summary API was already present. Its PostgreSQL integration coverage passed in the earlier run recorded at source commit `25664f864a5b70a2d6fc1675c0c663a61a0d80bd`; the current environment could not rerun that database suite. D-10/BR-18 are accepted policy. Contract peer review, AC/STS acceptance, and feature acceptance are still pending.

No push or PR was made. The code is in local commit `e1cb13d` on the working branch.

## 2. TDD record

The component tests were run before implementation with:

```text
npm.cmd run test --workspace client -- src/App.test.tsx
30 tests: 25 passed, 5 failed (expected RED for the missing summary integration)
```

Four failures demonstrated missing F-08 behavior: backend summary values/rate were not displayed, zero-active rate did not show `N/A`, summary failure had no retry path, and successful check-in did not refresh the summary. A fifth failure was an existing date-sensitive F-06 fixture whose event date (2026-12-01) had passed by the test date (2026-12-03). The fixture was moved to 2099; its assertions were unchanged.

After implementation, the full root test command passed. The client suite now has 38 passing tests, including the summary tests. The separate PostgreSQL integration suite is not part of that passing result and is recorded as skipped below.

## 3. Requirement and acceptance gap analysis

Status terms: **IMPLEMENTED / PARTIAL VERIFICATION** means code is present, but required database, browser, review, or release evidence is incomplete. **NOT RUN** means no execution evidence was produced in this FD-01 run.

| ID | Expected behavior | Implementation and current evidence | Status / remaining action |
| --- | --- | --- | --- |
| FR-05 | Protected data requires a valid authenticated session and role. | Summary request uses the existing authenticated API path; 401 returns to the existing session-expired flow. API authorization was exercised in the historical F-08 PostgreSQL suite, not rerun here. | **PARTIAL VERIFICATION** — rerun the direct API authorization cases on an isolated PostgreSQL target and candidate. |
| FR-22 | Owning Organizer sees capacity, active count, historical cancelled count, and remaining seats. | The UI consumes the backend summary fields; component tests assert backend-provided values. PostgreSQL correctness was tested at `25664f8`. | **IMPLEMENTED / PARTIAL VERIFICATION** — rerun TEST-F08-02 against PostgreSQL and complete review/acceptance. |
| FR-23 | Owning Organizer sees active checked-in/not-checked-in counts and attendance rate, with zero active shown as N/A. | The UI renders the API rate to one decimal or `N/A`; check-in success refreshes the summary. Component tests pass. Full lifecycle/API browser flow is not run. | **IMPLEMENTED / PARTIAL VERIFICATION** — execute lifecycle and real browser coverage. |
| BR-02 | Event data is visible only to its owner. | Server query scopes by Event ID and session Organizer ID. Historic TEST-F08-05 covers owner/non-owner outcomes. | **PARTIAL VERIFICATION** — rerun database-backed authorization test. |
| BR-04 | Protected summary access requires authentication and Organizer role. | Existing summary route authorization; current UI handles session expiry. Historic TEST-F08-05 covered anonymous, wrong role, expired, and revoked sessions. | **PARTIAL VERIFICATION** — rerun direct API tests on the candidate. |
| BR-09 | Remaining seats equal capacity minus active registrations; cancelled rows do not consume capacity. | Summary panel displays API values; unit and PostgreSQL checks previously covered the formula. FD-01 does not change write-side capacity enforcement. | **PARTIAL VERIFICATION** — rerun TEST-F08-01/02; concurrency remains with FD-02. |
| BR-18 | All counts reconcile to one committed snapshot; rate is one decimal and null at zero active. | Backend single-statement design is unchanged. Component tests verify presentation and refresh; PostgreSQL and one-statement evidence is historical. | **PARTIAL VERIFICATION** — rerun database checks; FD-02 owns the coordinated concurrent-writer experiment. |
| NFR-01 | Backend enforces authorization without private-data leakage. | Aggregate-only API and owner scope are present; historic API denial/privacy tests passed. No database-backed run completed in this environment. | **PARTIAL VERIFICATION** — rerun TEST-F08-05. |
| NFR-04 | Summary reflects persisted domain data and does not write domain records. | Summary remains API-sourced and read-only by design. Historic integration test checked rows before/after; current root test run skipped PostgreSQL cases. | **PARTIAL VERIFICATION** — rerun TEST-F08-02/03 and lifecycle/reload test. |
| NFR-05 | Capacity and uniqueness invariants withstand concurrent writes. | FD-01 makes no write-path changes. No coordinated writer/snapshot test was run. | **NOT VERIFIED FOR F-08** — FD-02 to perform the repeated concurrency and snapshot experiment. |
| NFR-06 | Failures do not produce false success or misleading values. | UI hides metrics on summary error, exposes Retry, and restores values after success; component tests cover the behavior. Database failure injection was not run. | **PARTIAL VERIFICATION** — retain UI tests and add/execute API failure handling coverage in integration work. |
| NFR-08 | Loading, empty, error, refresh and success states are accessible and responsive. | Component tests cover loading, error/retry, successful values, `N/A`, and post-check-in refresh. Buttons are keyboard-operable. No manual 1280px/390px viewport or visual review was performed. | **PARTIAL VERIFICATION** — FD-03 to run real browser lifecycle and viewport/keyboard review. |
| NFR-09 | Contracts, implementation, and meaningful review stay traceable. | Contract, traceability, design, and evidence docs are updated. Contract review-before-implementation was not met; substantive peer review and dispositions are still pending. | **PARTIAL** — reviewer must record findings and disposition; do not infer acceptance from this implementation. |
| NFR-10 | Verification is reproducible and skips are explicit. | Current commands/results and skipped DB suites are recorded here. Typecheck, build, and Prisma validation pass; current isolated PostgreSQL run is unavailable. | **PARTIAL** — rerun required DB/browser checks on a candidate and retain the exact commit. |
| AC-F08-01 | Active/cancelled values equal persisted Registration rows, counting every cancelled row. | UI component verifies returned metric display; historical PostgreSQL test used repeated cancellations for one Participant. | **PARTIAL VERIFICATION** — repeat TEST-F08-02 on the candidate. |
| AC-F08-02 | Remaining seats equal capacity minus active count. | UI displays API result; unit and historic database coverage exist. | **PARTIAL VERIFICATION** — repeat TEST-F08-01/02. |
| AC-F08-03 | Checked-in count includes only active rows; not-checked-in reconciles; refresh follows lifecycle updates. | Component tests verify metrics and refresh after check-in; real cancellation/re-registration/check-in sequence is not run. | **PARTIAL** — TEST-F08-03 and TEST-F08-07 remain. |
| AC-F08-04 | Rate is rounded to one decimal; zero-active API null displays as N/A. | UI tests cover numeric rate and N/A; helper/API calculation was previously tested. | **PARTIAL VERIFICATION** — rerun PostgreSQL calculation/API cases. |
| AC-F08-05 | Deny unauthenticated, wrong-role, and non-owner access without disclosure. | Historical database integration suite covered API access outcomes; current component tests do not replace those checks. | **PARTIAL VERIFICATION** — rerun TEST-F08-05. |
| AC-F08-06 | At least one summary rule passes against committed PostgreSQL data on a recorded commit. | Earlier F-08 TEST-F08-02 passed at `25664f8`; current FD-01 root test run skipped PostgreSQL tests. | **HISTORICALLY VERIFIED; CURRENT CANDIDATE NOT RERUN** — repeat on a candidate before acceptance. |

## 4. Verification matrix

| Check | Result in this FD-01 run | Notes |
| --- | --- | --- |
| RED: `npm.cmd run test --workspace client -- src/App.test.tsx` | Expected failure: 25 passed, 5 failed | Four F-08 gaps plus one pre-existing date-sensitive F-06 fixture; fixture date stabilized without changing assertions. |
| GREEN: `npm.cmd test` | PASS | Server: 9 files passed, 11 skipped; 64 passed, 102 skipped. Client: 3 files passed, 38/38 passed. Database integration tests were skipped because no isolated test database was available. |
| `npm.cmd run typecheck` | PASS | Server and client. |
| `npm.cmd run build` | PASS | Server TypeScript build and client Vite build. |
| `npm.cmd run prisma:validate` | PASS | Prisma schema validation. |
| `npm.cmd run test:integration --workspace server` | NOT COMPLETED | Port 5433 test database was unavailable. Attempts to start a temporary isolated PostgreSQL 18 instance failed before the integration command could run. The existing service on port 5432 was deliberately not used. No migrations or integration writes were applied to it. |
| TEST-F08-01 | PASS historically; 2 unit tests also pass in current root suite | Historic F-08 run at `25664f8`; current helper unit cases run without a database. |
| TEST-F08-02 / TEST-F08-05 | PASS historically; skipped in current root suite | Three F-08 PostgreSQL tests passed in the earlier isolated run at `25664f8`; they were not rerun at `e1cb13d`. |
| TEST-F08-03 | NOT RUN | Full cancellation/re-registration/check-in/reload lifecycle remains. Component check-in refresh test is not a substitute. |
| TEST-F08-04 | PARTIAL historical evidence | The query shape is one statement and previous empty/read-only checks passed. Coordinated concurrent-writer experiment is not run; FD-02 owns it. |
| TEST-F08-06 | PASS for component coverage | Current client suite covers summary metrics, numeric and N/A rate, loading/error/retry, refresh, and check-in refresh. Manual keyboard/viewport review remains. |
| TEST-F08-07 | NOT RUN | No F-08 Playwright workflow was run. FD-03 owns browser lifecycle coverage. |
| TEST-SR06-01 | NOT RUN | NFR-07/D-12 performance measurement remains outside FD-01 and is not an F-08 endpoint target. |
| `git diff --check` | PASS before documentation close-out | Run again after doc edits. |

## 5. Open dependencies and handoff

| Workstream | Handoff |
| --- | --- |
| Contract review / feature acceptance | Reviewer/team to substantively review draft contract v0.6, AC, STS, and evidence; record findings and dispositions. D-10/BR-18 policy acceptance does not accept the contract or feature. |
| FD-02 | Run concurrency cases, including a coordinated writer against the summary read, and verify each returned result corresponds to one committed snapshot. |
| FD-03 | Run real API/PostgreSQL browser lifecycle coverage for cancellation, re-registration, check-in refresh, reload/re-entry, ownership denial, and the 1280px/390px keyboard and layout review. |
| FD-04 / FD-08 | Complete cross-feature security/NFR and full regression/CI verification on an exact integrated candidate. |
| FD-09 | Complete deployment/release verification and preserve the accepted Sprint 2 candidate identity. |
| Integration target | A local `sprint-3-staging` ref existed at the starting baseline, but the checked-in PR CI workflow does not include it. GitHub issue/PR status and remote base could not be refreshed because outbound GitHub access was blocked in this environment. Confirm the team-approved target and Sprint 2 release dependency before integration. |

## 6. Source and evidence links

- [F-08 contract](f-08-registration-attendance-summary.md)
- [Sprint 3 remaining work](remaining-work.md)
- [Feature Inventory](../../features.md), [traceability matrix](../../traceability.md), [System-Level SDS](../../system-sds.md), [SRS](../../srs.md)
- UI implementation and tests: [`client/src/App.tsx`](../../../client/src/App.tsx), [`client/src/App.test.tsx`](../../../client/src/App.test.tsx), [`client/src/styles.css`](../../../client/src/styles.css)
