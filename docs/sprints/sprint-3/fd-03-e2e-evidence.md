# FD-03 F-08 browser lifecycle evidence

**Date:** 2026-12-04 (Asia/Bangkok)  
**Branch / baseline SHA:** `test/fd-03-f08-lifecycle-e2e` / `115ce97bc4360ca189381b1b26bb91cd1fc2f686`  
**Scope:** working-tree changes after this SHA; no commit or remote push is claimed.

## Contract and coverage review

The source of expected values is F-08 contract v0.7, especially approved D-10/BR-18 and draft AC-F08-01–06 / TEST-F08-07. F-01–03, F-06–07 contracts, Sprint 1–3 plans, SRS/SDS, traceability, existing E2E files, seed setup, FD-01 and FD-02 records were reviewed. F-08 AC/STS remain draft pending formal review. `PublicationState` has only `PUBLISHED`, so an unpublished Event cannot be exercised.

| Workflow ID | Feature | Preconditions | User action | Expected summary impact | Test ID |
| --- | --- | --- | --- | --- | --- |
| W-01 | F-01/F-02/F-08 | Organizer account; empty new Event | Log in, create and publish; open management | Capacity 2; active/cancelled/checked-in/not-checked-in 0; remaining 2; rate N/A | TEST-F08-07 |
| W-02 | F-03/F-08 | Published Event | Participant discovers and registers | ACTIVE row persists; covered by F-03 browser test; F-08 final state reconciles it | TEST-F03-01/04/06/07; TEST-F08-07 |
| W-03 | F-06/F-08 | ACTIVE row, before start | Cancel, then re-register | One historical CANCELLED and one new ACTIVE row; remaining 1; no duplicate active count | TEST-F06-15; TEST-F08-07 |
| W-04 | F-07/F-08 | One eligible ACTIVE row; check-in window | Organizer checks in | Checked-in 1, not-checked-in 0, rate 100.0%; registration totals unchanged | TEST-F07-11; TEST-F08-07 |
| W-05 | F-08 | Committed lifecycle rows | Refresh and browser reload | UI, API, PostgreSQL agree; result persists | TEST-F08-07 |
| W-06 | F-03/F-05 | Capacity/deadline boundary | Attempt registration after deadline | Register action unavailable; capacity overflow remains untested in this FD-03 run | TEST-F05-08/09 |
| W-07 | F-01/F-08 | Anonymous, Participant, other Organizer | Request protected summary | 401/403/404; no private data | TEST-F08-05 server integration; not exercised in this browser run |

## Execution

| Command | Result |
| --- | --- |
| `npm.cmd run typecheck` | PASS, exit 0 |
| `npm.cmd run build --workspace server` | PASS, exit 0 |
| `npx.cmd playwright test e2e/f08-event-lifecycle.spec.ts --reporter=line` | Initial run FAIL: test harness waited on a native confirmation dialog before accepting it; trace in `test-results/`. Fixed dialog handling. Rerun PASS, 1/1 in 7.1 s. |
| `npx.cmd playwright test e2e/f03-registration.spec.ts e2e/f06-registration-cancellation.spec.ts e2e/f07-check-in.spec.ts e2e/f08-event-lifecycle.spec.ts --reporter=line` | PASS, 13/13, 0 failed, 0 skipped, 11.3 s. |
| `npx.cmd playwright test e2e/f02-event-publishing.spec.ts e2e/f05-capacity-deadline.spec.ts --reporter=line` | PASS, 8/8, 0 failed, 0 skipped, 6.5 s. |

The Playwright configuration restricted execution to `127.0.0.1:5433/eventcheck_test?schema=public`. The test creates a unique synthetic Event, uses the configured synthetic seeded accounts, compares the summary API response to every visible metric and committed PostgreSQL Event/Registration/Attendance rows, then removes only its own Event and associated rows. The Event start time is advanced within that isolated fixture to reach the F-07 check-in window after the allowed F-06 cancellation and re-registration.

## Evidence and traceability

| Test ID | Requirement / AC / STS | Workflow | Expected result | Actual result | Status | Commit |
| --- | --- | --- | --- | --- | --- | --- |
| TEST-F08-07 | FR-22/23, BR-09/18; draft AC-F08-01–04/06; TEST-F08-07 | W-01, W-03–05 | Zero, history, active attendance and rate reconcile through UI/API/DB and reload | Assertions passed, including API fields, labelled UI values and committed rows after each measured state | PASS | baseline `115ce97`; uncommitted test |
| TEST-F03-01/04/06/07 | F-03 registration AC/STS | W-02 | Published Event discovered; registration persisted | Browser regression passed | PASS | baseline `115ce97` |
| TEST-F06-15 | F-06 cancellation/re-registration AC/STS | W-03 | Historical row and new ACTIVE row | Browser regression passed | PASS | baseline `115ce97` |
| TEST-F07-11/12 | F-07 check-in AC/STS | W-04 | Eligible check-in and attendance persistence | Browser regression passed | PASS | baseline `115ce97` |
| TEST-F02-01/02/03/05/06/14; TEST-F05-01/03/06/07/08/09/12 | F-02/F-05 AC/STS | W-01/W-06 | Publishing, validation, role controls, deadline boundaries | Browser regression passed, 8/8 | PASS | baseline `115ce97` |
| TEST-F08-05 | draft AC-F08-05 | W-07 | Owner-scoped denials | Not run in FD-03 browser execution | INCOMPLETE | — |

## Defects, limits, and handoff

No application defect was found in the executed scenarios. The initial test failure was a test dialog-handling error and was fixed before the passing run. `test-results/` contains the failure trace locally; a screenshot is not treated as proof of persistence.

FD-03 still needs direct browser/API authorization cases for other Organizer, Participant and anonymous requests; per-transition summary checks immediately after cancellation; and multi-participant capacity and attendance interaction. These must remain **INCOMPLETE** for assessment. FD-01 owns any F-08 production defect found in later testing. FD-02 retains concurrency verification. FD-04 owns system-wide security/NFR checks. FD-08 should run final candidate regression and CI after review and integration. Formal F-08 contract acceptance and the Sprint 3 integration/release gates remain open.
