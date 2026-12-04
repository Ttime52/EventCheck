# [FD-03] Add F-08 lifecycle and cross-feature E2E verification

Related: FD-03, F-08 Issue #55, FD-01, FD-02. Issue #98 separately tracks the missing `sprint-3-staging` CI target.

## Coverage

`TEST-F08-07` exercises event publishing, initial registration, cancellation, re-registration, Organizer check-in, summary refresh/reload, and O2/non-owner denial. At each committed lifecycle state, the test compares the visible F-08 metrics with the summary API and persisted PostgreSQL Event, Registration, and Attendance rows. A separate browser context verifies that O2 cannot see the event in My Events and receives `404 EVENT_NOT_FOUND` from the summary API. Cleanup invalidates the final Organizer session and attempts each fixture removal independently.

The workflow maps to FR-22/23, BR-09/18, and draft AC-F08-01–06 / TEST-F08-03/07. [FD-03 evidence](fd-03-e2e-evidence.md) and [traceability](../../traceability.md) distinguish executable test results from complete draft AC/STS acceptance.

## Verification

- Reviewer independently verified commit `00f9d35`: F-08 repeated 3/3, full Playwright 31/31, typecheck and production build PASS; normal-path session and fixture cleanup PASS.
- After the cleanup change, `npx.cmd playwright test e2e/f08-event-lifecycle.spec.ts --repeat-each=3 --reporter=line`: 3/3 PASS, 0 failed, 0 skipped, 19.2 s. This result applies to the local working tree after `00f9d35` until committed.

No production defect was identified. Multi-participant capacity and mixed-attendance browser coverage remain outside this `TEST-F08-07` scenario and are not blocking findings for this review. Formal F-08 contract acceptance and final integration/release verification remain separate.
