# F-08 Progress and Sprint 3 Remaining Work

**Snapshot:** 2026-12-03
**Target completion:** 2026-12-13
**Pre-implementation contract baseline:** `5c8ca563fea5b9a9f87a785de7dde875990838dd` on `feature/f08-registration-attendance-summary`.
**F-08 contract status:** Draft v0.6 at [F-08 contract](f-08-registration-attendance-summary.md); v0.1 was committed before source/test changes. D-10/BR-18 were approved on 2026-11-27 and remain accepted policy. Substantive peer review, review disposition, draft AC/STS acceptance, and full feature acceptance remain pending.
**Implementation status:** FD-01 integrated the Organizer summary UI at `e1cb13dae57bc20bd2547624d4f898e2d6428843`. Current root tests pass, including 38/38 client tests, but the server PostgreSQL integration cases were skipped because no isolated database was available. The prior isolated PostgreSQL run at `25664f864a5b70a2d6fc1675c0c663a61a0d80bd` and PR #64 CI run [#46028201987](https://github.com/Ttime52/EventCheck/actions/runs/46028201987) are historical evidence; their current remote status could not be refreshed. Lifecycle, concurrent-writer, F-08 Playwright, manual viewport, release, and acceptance work remain open. See [FD-01 completion](fd-01-completion.md) for current checks and limits.

## Sprint 3 scope and contract coverage

The [Feature Inventory](../../features.md) allocates F-01 to F-04 to Sprint 1, F-05 to F-07 to Sprint 2, and F-08 as the only new feature in Sprint 3. The [SRS](../../srs.md) Sprint 3 row allocates FR-22, FR-23, BR-18, final cross-product NFR verification, and NFR-07 quantitative measurement. The [Sprint Plan](../plan.md) explicitly includes F-01 to F-07 only for integration, regression, and defect correction, not as new Sprint 3 scope. No additional product feature is proposed.

The complete F-08 Feature-Level SDS, UI/API/data proposals, draft AC-F08-01 to 06, planned TEST-F08-01 to 07, DoD, and decision history are in the linked contract. The [Group Work Specification](../../group_work_specs_v1.pdf) requires feature contracts before implementation with Feature-Level SDS, applicable UI/API/data specs, stable AC, STS, DoD, and evidence links (Section 8.2, page 10); Sprint 3 contracts, working progress, and remaining work are required at the 29 November checkpoint (Section 7, page 9; Deliverable 2 Part C, page 12). The repository copy is labelled a draft for instructor review.

| Remaining item | Sprint 3 contract/evidence coverage |
| --- | --- |
| F-08 | Draft contract v0.6 covers the feature design, AC, STS, and DoD. The Organizer summary UI and API are implemented under approved D-10/BR-18 rules; independent review and feature acceptance remain pending. |
| SR-01 | F-08 owner/role/privacy design and TEST-F08-05. |
| SR-02 | Single-statement PostgreSQL snapshot, aggregate reconciliation, read-only behavior, and TEST-F08-02 to 04. Whole-product regression remains. |
| SR-03 | Loading/empty/error/retry/refresh, keyboard, responsive behavior, TEST-F08-06/07, and final manual viewport review. |
| SR-04 | Contract history, approved decisions, AC-to-actual-test evidence, tested SHA, substantive peer review, and release record. Peer review is not yet recorded. |
| SR-05 | Existing shared deployment responsibility; no new F-08 configuration or secret is proposed. Exact candidate/deployment evidence remains open. |
| SR-06 | Existing NFR-07 workload for F-03 operations, not a new feature or F-08 performance target. D-12 approval and TEST-SR06-01 are pending. |

**Part C status:** The Feature Inventory/SRS identify F-08 as the only remaining new Sprint 3 feature; F-01 to F-07 are regression/integration only. Contract v0.1 preceded source/test implementation and includes the SDS, UI/API/data design, draft AC/STS, DoD, dependencies, and history. D-10/BR-18 decisions are recorded. FD-01 implemented the summary UI and its component tests pass. Current PostgreSQL integration was not run; historical PostgreSQL/CI results are labelled as such in the [FD-01 completion record](fd-01-completion.md). Formal review disposition, lifecycle/concurrency/browser verification, integration target/dependency decision, and final release acceptance remain open.

**Sprint 2 baseline status:** The Sprint 2 candidate identity recorded in [Issue 54 release verification](../sprint-2/release-verification.md) is `c5f355aad2e2a4ca719f529b07c7570ce85d035d` (PR #62 merge); PR #63 later added release documentation to staging. Preserve that candidate as a distinct release identity. Any F-08-inclusive integrated candidate needs its own exact commit and verification record. Formal Sprint 2 release acceptance and a release tag are not recorded. A local `sprint-3-staging` ref existed at FD-01 start, but the PR workflow only covers sprint-1-staging, sprint-2-staging, and main. Confirm the team-approved integration target and Sprint 2 dependency. GitHub status/base could not be refreshed from this environment.

## 2026-11-27 checkpoint evidence (historical)

At the 2026-11-27 checkpoint, F-08 was **PARTIAL**. This section preserves the implementation/test evidence recorded at that point; it does not describe the current UI state. The summary API is owner-scoped, uses one parameterized PostgreSQL statement for a consistent statement snapshot, returns aggregate fields only, and performs no writes.

| Evidence | What it actually verifies | Result / tested version |
| --- | --- | --- |
| [`server/src/event-summary.test.ts`](../../../server/src/event-summary.test.ts), TEST-F08-01 | Zero-active null rate; one-active zero rate; 1/3, 2/3, and 3/3 rates; remaining/not-checked-in calculations; negative, unsafe, and contradictory values rejected. | 2/2 tests passed with `npm.cmd run test --workspace server -- src/event-summary.test.ts` at `25664f864a5b70a2d6fc1675c0c663a61a0d80bd`. Initial expected RED was missing helper module; after implementation the same tests passed. |
| [`server/src/f08.integration.test.ts`](../../../server/src/f08.integration.test.ts), TEST-F08-02 | Isolated PostgreSQL fixture with capacity 10, three ACTIVE rows, two CANCELLED rows for one Participant, and one ACTIVE Attendance; exact aggregate response, no participant/row data, and before/after domain-row equality. | 1/1 passed under `npm.cmd run test --workspace server -- src/f08.integration.test.ts`. |
| [`server/src/f08.integration.test.ts`](../../../server/src/f08.integration.test.ts), supplemental zero-active API check / read-only part of TEST-F08-04 | Owned Event with no Registrations returns zero counts, remaining capacity, and API `attendanceRate: null`. | 1/1 passed in the F-08 isolated PostgreSQL suite. UI N/A remains unimplemented. |
| [`server/src/f08.integration.test.ts`](../../../server/src/f08.integration.test.ts), TEST-F08-05 | Anonymous, Participant, non-owner, malformed/nonexistent Event IDs, expired and revoked sessions; safe 401/403/404 outcomes and no Event/Registration/Attendance changes. | 1/1 passed in the same F-08 isolated PostgreSQL suite. |
| [`server/scripts/integration-check.mjs`](../../../server/scripts/integration-check.mjs) | Full guarded PostgreSQL server integration suite; 90 tests across auth, events, registration, organizer management, F-05/F-06/F-07/F-08, and provisioning. | `npm.cmd run test:integration --workspace server` exited 0; 90/90 passed and the F-06 API restart verification passed. One F-07 injected-failure test logged its expected controlled error while passing. |
| Root quality commands | Server/client typecheck and build; Prisma schema validation. | `npm.cmd run typecheck`, `npm.cmd run build`, and `npm.cmd run prisma:validate` all exited 0. |
| [GitHub Actions run #46028201987](https://github.com/Ttime52/EventCheck/actions/runs/46028201987) | Historical PR #64 CI: full PostgreSQL integration, Playwright, and Docker build. | 90/90 PostgreSQL integration tests and 30/30 Playwright tests passed; Docker build passed. This does not verify FD-01's later UI commit. |
| Historical [`client/src/App.test.tsx`](../../../client/src/App.test.tsx) and [`e2e/f06-registration-cancellation.spec.ts`](../../../e2e/f06-registration-cancellation.spec.ts) | F-07-labelled mocked metrics and earlier real UI/API/isolated-PG lifecycle counts. | 29 client tests and 30 Playwright tests passed on `107c93e`; preserved as historical partial evidence, not current F-08 API verification. |

The original checkpoint recorded fixture failure-safety changes after CI run #46028201987. That historical run did not verify those later edits; the current FD-01 result is documented separately below.

The PostgreSQL tests ran on a temporary PostgreSQL 18 cluster bound to `127.0.0.1:5433`, in a new `eventcheck_test` database after applying the seven existing migrations. The configured `eventcheck` database and the PostgreSQL service on port 5432 were not used. No F-08 migration/schema change was made. Source commit `25664f864a5b70a2d6fc1675c0c663a61a0d80bd` is recorded for the tested code. No screenshot or Playwright F-08 run is claimed.

### Draft AC status at the 2026-11-27 checkpoint

The F-08 contract ACs remain draft pending independent review and feature acceptance. D-10/BR-18 policy was approved on 2026-11-27; evidence status remains limited to what the current API/tests demonstrate.

| Draft AC | Status | Executed evidence / remaining limit |
| --- | --- | --- |
| AC-F08-01 | VERIFIED against approved policy; feature acceptance pending | TEST-F08-02 returns committed ACTIVE/CANCELLED record totals, including two historical rows for the same Participant. Independent review and full workflow verification remain open. |
| AC-F08-02 | VERIFIED against approved policy; feature acceptance pending | TEST-F08-01/02 verifies capacity minus ACTIVE count and cancelled-history exclusion. Independent review and full workflow verification remain open. |
| AC-F08-03 | PARTIAL - API arithmetic verified | TEST-F08-01/02 verifies checked-in and not-checked-in counts for ACTIVE records. Cancellation/re-registration/check-in transition workflow remains TEST-F08-03/07. |
| AC-F08-04 | PARTIAL - API rate/null verified | At this checkpoint the UI N/A display, loading, failure, retry, refresh, and keyboard behavior remained TEST-F08-06/07. FD-01 results are recorded below. |
| AC-F08-05 | VERIFIED for tested API behavior; acceptance pending | TEST-F08-05 covers session/role/owner concealment and safe denial shapes. Independent peer review and UI integration remain pending. |
| AC-F08-06 | VERIFIED against draft wording; acceptance pending | Meaningful committed-PostgreSQL summary workflow passed TEST-F08-02 on source commit `25664f864a5b70a2d6fc1675c0c663a61a0d80bd`. The AC remains draft and unaccepted until review. |

At the checkpoint, TEST-F08-03 (lifecycle transition/retrieval sequence), TEST-F08-04 concurrent-writer snapshot experiment, TEST-F08-06 (UI), TEST-F08-07 (Playwright), and TEST-SR06-01 were NOT RUN. The one-statement query supports the documented snapshot design, but no concurrent API experiment had verified it.

## FD-01 current implementation and verification

FD-01 implemented the Organizer summary panel against the existing `/summary` endpoint. It displays the seven approved metrics from the backend response, formats a numeric rate to one decimal and a null rate as `N/A`, hides stale values while loading or after an error, and provides retry and explicit refresh. A successful check-in triggers a new summary request. Registration and attendance APIs remain for participant rows and check-in controls. Implementation commit: `e1cb13dae57bc20bd2547624d4f898e2d6428843` on `feat/f08-registration-summary`.

The current root test command passed: client 38/38; server 64 passed and 102 skipped across 9 passing and 11 skipped files. Database integration tests were among the skips. Typecheck, build, and Prisma validation passed. The isolated PostgreSQL integration command did not complete because the configured test database on port 5433 was unavailable; the service on port 5432 was not used. No F-08 Playwright run or manual viewport review is claimed. See the [FD-01 completion record](fd-01-completion.md) for requirement-by-requirement status, TDD results, and handoffs.

## Accepted policy and implementation boundary

| Item | Status | Evidence / implication |
| --- | --- | --- |
| FR-22 / FR-23 | Planned Must requirements for Sprint 3; D-10/BR-18 detailed policy approved 2026-11-27. | Keep IDs and allocation. Do not claim all requirements are fully implemented. |
| D-10 / BR-18 | ACCEPTED 2026-11-27. | Approved event-level on-screen summaries with no export; count cancelled Registration records (including repeated records for a Participant); compute remaining capacity and attendance from ACTIVE records; round attendance percentage to one decimal; use API null/UI N/A for zero active registrations; read a consistent committed snapshot; restrict access to the owning Organizer. See the SRS and contract decision history. |
| F-08 contract | Draft v0.6; NOT PEER REVIEWED OR ACCEPTED. | Student 1/team review and findings/dispositions are required before contract acceptance and release integration. |
| Historical UI-derived counts | IMPLEMENTED and partially TESTED through the earlier F-07 view. | See the historical Issue 15 evidence; it is distinct from F-08 API/database and FD-01 component evidence. No separate F-08 release or acceptance is claimed. |
| Checkpoint summary API | IMPLEMENTED; historic PostgreSQL tests passed at `25664f8`. | PR #64 and CI run #46028201987 are historical records; remote status was not refreshed. The current database integration suite was skipped. No merge or release is claimed. |
| F-08 Organizer UI | IMPLEMENTED and component-tested in FD-01. | 38 client tests passed in the current root test run. Manual keyboard/viewport review and real browser/API workflow remain. |
| Lifecycle refresh, concurrent-writer test, Playwright flow | PARTIAL / NOT RUN. | Component check-in refresh is tested; full cancellation/re-registration/check-in/reload is not. FD-02/FD-03 own database concurrency and real browser workflow coverage. |

The historical UI-derived counts, the API slice, and FD-01's API-backed summary UI are Sprint 3 progress. F-08 remains partial pending formal review disposition, lifecycle/concurrency/browser tests, integration target/dependency resolution, final regression, deployment, and release work.

## Remaining-work plan

Owners below are **proposed assignments**, not a record of accepted team allocation. The repository identifies Student 1 as the Issue 16 reviewer but does not record a named owner for Issue 18. Confirm the owners in the project issue tracker and revise this table if needed. Target dates are planning targets no later than 13 December 2026.

| Feature / AC / gap ID | Current status | Completed and verified work | Missing implementation or verification | Dependencies | Next action | Responsible student (proposed) | Target date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F-08 / D-10 / BR-18 / REVIEW-F08-01 | CONTRACT DRAFT v0.6; policy accepted; substantive review/disposition pending | Pre-implementation contract v0.1 committed at `5c8ca563`; v0.6 records approved policy, draft AC/STS, current UI implementation, and linked evidence | Record review disposition; resolve Sprint 2 release and integration-target dependencies | Reviewer; release owner; agreed integration target | Record findings and dispositions without changing the accepted policy silently | Team; Student 1 review; individual author to confirm | 2026-11-29 |
| F-08 summary implementation | UI IMPLEMENTED in FD-01; current DB integration NOT RUN | Summary UI at `e1cb13d`; client suite 38/38; typecheck/build/Prisma validation passed. API's PostgreSQL tests are historic at `25664f8`. | Repeat TEST-F08-02/05 against an isolated PostgreSQL database; complete viewport review | Contract review; database target; Sprint 2 release dependency; team integration target | Rerun DB tests and complete documented review/viewport work | Owner to confirm | 2026-12-06 |
| F-08 AC/STS verification | PARTIAL | Current UI component coverage passes; prior API unit/PostgreSQL results are separately dated and identified | TEST-F08-03 lifecycle API sequence; concurrent TEST-F08-04; manual portion of TEST-F08-06; TEST-F08-07 Playwright; rerun TEST-F08-02/05 | Reviewed contract, isolated database, browser setup, reproducible candidate | Execute remaining STS; report skips and failures explicitly | Owner/reviewer to confirm | 2026-12-09 |
| F-08 integration / release candidate | Remote PR/base status NOT REFRESHED; no integration performed by FD-01 | Local implementation commit `e1cb13d`; local docs contain historical PR #64/CI evidence. No push or PR was made in FD-01. | Confirm team target, Sprint 2 dependency, review disposition, exact candidate verification; then integration/release | Reviewer; confirmed target; preserved Sprint 2 candidate identity | Confirm disposition and target before any integration action | Author/reviewer split to confirm | 2026-12-12 |
| LAB6-GAP-01 / LAB7-GAP-01 / UAT-GAP-01 | OPEN EVIDENCE GAP | Sprint 1 UAT test/handoff/execution templates exist on the Sprint 1 staging history; UAT execution remains NOT RUN | Lab 6 and Lab 7 reports were not found in inspected refs; UAT lacks URL/revision/run/sign-off | Locate source submissions; identify safe non-production test revision | Review actual Lab/UAT submissions, record each finding and re-test, or explicitly report unavailable evidence | Student 1 + Student 2; assignment to confirm | 2026-12-03 |
| NFR-07 / SR-06 | PROPOSED TARGET; measurement not run | Workload/method is documented in SRS/F-03 contract; TEST-SR06-01 is planned in the F-08 contract coverage | Team approval/revision of numerical target and actual benchmark with p95, counts, errors, environment, and persisted outcomes | Stable integrated candidate and realistic fixtures | Confirm target; run the accepted workload on real API/database and record results | Owner/reviewer to confirm | 2026-12-10 |
| Issue 17 candidate regression and release | Release acceptance not recorded | Issue 15 reports 87/87 PostgreSQL integration, 30/30 Playwright and passing build/typecheck/Prisma checks on 107c93e; CI run 45869394130 passed on corrected head | Repeat required full suite on exact candidate, record release decision, tag/commit, and any remaining defects | PR #61 staging integration; exact candidate commit | Record candidate SHA, test commands/counts/skips, review/release decision, GCP deployment/revision and smoke/persistence evidence or mark unavailable | Student 1 + Student 2; reviewer/author split to record | 2026-12-12 |
| Deliverable 2 self-contained PDF | NOT ASSEMBLED in Issue 16 | Repository documentation and evidence map prepared | Copy complete engineering documents/evidence into one PDF, then assign real page numbers and verify pages | Issue 17 completion and approved final candidate | Assemble, render and inspect PDF; fill page references in the evidence map after assembly | Student 1 + Student 2 | 2026-12-13 |

## Source links

- [SRS](../../srs.md), [Feature Inventory](../../features.md), and [Requirements Traceability Matrix](../../traceability.md).
- [System-Level SDS](../../system-sds.md) and [Sprint plan](../plan.md).
- [F-08 draft contract](f-08-registration-attendance-summary.md), [Issue 18 PR description draft](issue-18-pr-description.md), and [Group Work Specification](../../group_work_specs_v1.pdf).

## AI-use declaration

OpenAI Codex assisted repository/Group Work Specification review, Sprint 3 scope/traceability analysis, contract drafting, API/test implementation, FD-01 UI integration, and evidence/status updates through 2026-12-03. The requestor approved D-10/BR-18 on 2026-11-27. Both students remain responsible for checking the source, recording review disposition, and supervising final integration and release. No full F-08 acceptance is claimed.
- [Sprint 2 AC verification](../sprint-2/ac-verification.md) and [Issue 15 integration evidence](../sprint-2/integration-verification.md).
- [Issue 16 Deliverable 2 rubric-to-evidence map](../../deliverable-2-evidence-map.md).
