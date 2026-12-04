# FD-03 F-08 browser lifecycle evidence

**Date:** 2026-12-04 (Asia/Bangkok)  
**Branch / review baseline SHA:** `test/fd-03-f08-lifecycle-e2e` / `f70d8f50e1a2658fe117c669608726a957955e0d`
**Scope:** review changes in the working tree after this SHA; no new commit or remote push is claimed. The reviewer independently reported 31/31 Playwright, 106/106 PostgreSQL integration, 40/40 frontend unit, 64 server unit, typecheck, and production build PASS at `f70d8f5`. Those are reviewer results for the baseline, not reruns of the changed working tree.

## Contract and coverage review

The source of expected values is F-08 contract v0.7, especially approved D-10/BR-18 and draft AC-F08-01–06 / TEST-F08-07. F-01–03, F-06–07 contracts, Sprint 1–3 plans, SRS/SDS, traceability, existing E2E files, seed setup, FD-01 and FD-02 records were reviewed. F-08 AC/STS remain draft pending formal review. `PublicationState` has only `PUBLISHED`, so an unpublished Event cannot be exercised.

| Workflow ID | Feature | Preconditions | User action | Expected summary impact | Test ID |
| --- | --- | --- | --- | --- | --- |
| W-01 | F-01/F-02/F-08 | Organizer account; empty new Event | Log in, create and publish; open management | Capacity 2; active/cancelled/checked-in/not-checked-in 0; remaining 2; rate N/A | TEST-F08-07 |
| W-02 | F-03/F-08 | Published Event | Participant discovers and registers | ACTIVE 1, CANCELLED 0, checked-in 0, remaining 1; UI/API/DB agree before cancellation | TEST-F03-01/04/06/07; TEST-F08-07 |
| W-03 | F-06/F-08 | ACTIVE row, before start | Cancel, inspect committed summary, then re-register | After cancellation: ACTIVE 0, CANCELLED 1, remaining 2, rate N/A. After re-registration: ACTIVE 1, CANCELLED 1, remaining 1; no duplicate active count | TEST-F06-15; TEST-F08-07 |
| W-04 | F-07/F-08 | One eligible ACTIVE row; check-in window | Organizer checks in | Checked-in 1, not-checked-in 0, rate 100.0%; registration totals unchanged | TEST-F07-11; TEST-F08-07 |
| W-05 | F-08 | Committed lifecycle rows | Refresh and browser reload | UI, API, PostgreSQL agree; result persists | TEST-F08-07 |
| W-06 | F-03/F-05 | Capacity/deadline boundary | Attempt registration after deadline | Register action unavailable; capacity overflow remains untested in this FD-03 run | TEST-F05-08/09 |
| W-07 | F-01/F-08 | Other Organizer in separate browser context | Open My Events and request another Organizer's summary | Event absent in UI; direct API returns 404 EVENT_NOT_FOUND without summary data | TEST-F08-07; TEST-F08-05 server integration covers additional denial classes separately |

## Execution

| Command | Result |
| --- | --- |
| `npm.cmd run typecheck` | PASS, exit 0 |
| `npm.cmd run build --workspace server` | PASS, exit 0 |
| `npx.cmd playwright test e2e/f08-event-lifecycle.spec.ts --reporter=line` | Initial run FAIL: test harness waited on a native confirmation dialog before accepting it; trace in `test-results/`. Fixed dialog handling. Rerun PASS, 1/1 in 7.1 s. |
| `npx.cmd playwright test e2e/f03-registration.spec.ts e2e/f06-registration-cancellation.spec.ts e2e/f07-check-in.spec.ts e2e/f08-event-lifecycle.spec.ts --reporter=line` | PASS, 13/13, 0 failed, 0 skipped, 11.3 s. |
| `npx.cmd playwright test e2e/f02-event-publishing.spec.ts e2e/f05-capacity-deadline.spec.ts --reporter=line` | PASS, 8/8, 0 failed, 0 skipped, 6.5 s. |
| `npx.cmd playwright test e2e/f08-event-lifecycle.spec.ts --reporter=line` after review changes | PASS, 1/1, 0 failed, 0 skipped, 11.8 s. |
| `npx.cmd playwright test e2e/f08-event-lifecycle.spec.ts --repeat-each=3 --reporter=line` after review changes | PASS, 3/3, 0 failed, 0 skipped, 11.5 s. |
| `npx.cmd playwright test --reporter=line` after review changes | PASS, 31/31, 0 failed, 0 skipped, 18.6 s. |

The Playwright configuration restricted execution to `127.0.0.1:5433/eventcheck_test?schema=public`. The test creates a unique synthetic Event and a second synthetic Organizer, uses the configured synthetic seeded accounts, compares the summary API response to every visible metric and committed PostgreSQL Event/Registration/Attendance rows, then removes only its own Event and associated rows. The Event start time is advanced within that isolated fixture to reach the F-07 check-in window after the allowed F-06 cancellation and re-registration. Both Organizer browser sessions explicitly log out; cleanup also invalidates the captured final Organizer session if still active. The second Organizer's session rows and account are removed after the browser context closes.

## Evidence and traceability

| Test ID | Requirement / AC / STS | Workflow | Expected result | Actual result | Status | Commit |
| --- | --- | --- | --- | --- | --- | --- |
| TEST-F08-07 | FR-22/23, BR-09/18; draft AC-F08-01–06; TEST-F08-07 | W-01–05, W-07 non-owner only | Zero, initial registration, cancellation, re-registration, check-in, reload, and non-owner denial | Executable test passed 3/3 repeated runs and full Playwright 31/31; UI/API/DB checks after every listed committed state; O2 UI exclusion and 404 response | PASS for exercised steps; draft AC/STS overall INCOMPLETE | baseline `f70d8f5` + uncommitted changes |
| TEST-F03-01/04/06/07 | F-03 registration AC/STS | W-02 | Published Event discovered; registration persisted | Browser regression passed | PASS | baseline `115ce97` |
| TEST-F06-15 | F-06 cancellation/re-registration AC/STS | W-03 | Historical row and new ACTIVE row | Browser regression passed | PASS | baseline `115ce97` |
| TEST-F07-11/12 | F-07 check-in AC/STS | W-04 | Eligible check-in and attendance persistence | Browser regression passed | PASS | baseline `115ce97` |
| TEST-F02-01/02/03/05/06/14; TEST-F05-01/03/06/07/08/09/12 | F-02/F-05 AC/STS | W-01/W-06 | Publishing, validation, role controls, deadline boundaries | Browser regression passed, 8/8 | PASS | baseline `115ce97` |
| TEST-F08-05 | draft AC-F08-05 | W-07 | Anonymous, Participant, revoked/expired, non-owner, invalid-ID denials | Existing server integration coverage reported PASS by reviewer at `f70d8f5` (106/106 suite); this FD-03 browser test adds only O2/non-owner UI and direct API 404 | PARTIAL browser coverage; server suite PASS at baseline | `f70d8f5` + uncommitted browser test |

## Defects, limits, and handoff

No application defect was found in the executed scenarios. The initial test failure was a test dialog-handling error and was fixed before the passing run. `test-results/` contains the failure trace locally; a screenshot is not treated as proof of persistence.

The executable lifecycle test now covers every measured transition in draft TEST-F08-03 and the O2/non-owner step of draft TEST-F08-07. This does **not** complete all draft F-08 AC/STS: browser coverage still lacks a second Participant, a full-capacity rejection, mixed checked-in/not-checked-in participants, and a cancellation of one participant while another remains checked in. Anonymous, Participant, revoked/expired, and invalid-ID summary denials are covered by server integration tests rather than this browser test. FD-01 owns any F-08 production defect found in later testing. FD-02 retains concurrency verification. FD-04 owns system-wide security/NFR checks. FD-08 should run final candidate regression and CI after review and integration. Issue #98 owns the missing `sprint-3-staging` GitHub Actions target. Formal F-08 contract acceptance and the Sprint 3 integration/release gates remain open.
