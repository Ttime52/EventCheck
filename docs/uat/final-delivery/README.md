# FD-05 final UAT package — gap analysis and execution plan

**Prepared:** 5 December 2026 (Asia/Bangkok). **Current status:** Round 1 and 2 attempted; 6 PASS, 9 PARTIAL; formal acceptance pending. **Repository planning baseline:** `926056810f21d3261244d041da9e71684d8b0ac9` on `qa/fd-05-final-uat-defect-retest`. This is not a deployed release SHA.

## Evidence hierarchy and gaps

The approved SRS, [feature inventory](../../features.md), [traceability matrix](../../traceability.md), Sprint 1 and 2 contracts, F-08 draft v0.7 and D-10/BR-18 policy, and Lab 7 L7-01 change record define expected behavior. Lab 6 [independent retest](../../labs/lab-06/independent-uat-retest.md) and [acceptance](../../labs/lab-06/independent-uat-acceptance.md) apply only to Sprint 1 commit `12f30b725ce290839a4321b67a04a56a89111f71` and recorded revision `eventcheck-00013-kmb`. The proposed extension to revision 00014 remains unapproved. FD-01 through FD-04 provide developer/automated support, not final independent acceptance. The last documented Cloud baseline in [Lab 7 deployment](../../labs/lab-07/release-deployment.md) is main SHA `19a4a0921985ff4378e08fbeca245fd274dd3798`, revision `eventcheck-00016-hfp`, observed 29 November. It is not proven to serve the final candidate. The current PR #116 and CI run were refreshed through GitHub API on 11 December; individual issue states below were not refreshed.

| Gap | Consequence | Required handoff/action |
|---|---|---|
| Served URL observed, but serving revision, image digest and release SHA unverified | Case observations apply to the URL and dates recorded, without proven release identity | FD-09 owner supplies timestamped deployment metadata and safe readiness evidence. |
| Independent execution reported; several plan assertions unobserved | 6 PASS, 9 PARTIAL; no formal final acceptance | Independent testers confirm or amend the [reconciled ledger](execution-records.md); authorized stakeholder decides acceptance. |
| Private account-role mapping, especially two Organizers and two Participants, unverified for final environment | Cross-owner, capacity and identity cases may block | Environment owner supplies account identifiers/roles and credentials privately; document identifiers only. |
| Original Lab 6 run report absent | Original 6 PASS / 2 BLOCKED cannot be assigned accurately to every original case | Preserve aggregate and original template; use the later five-item independent retest as separate evidence. |
| F-08 overall contract remains draft | Policy is approved, full feature acceptance is pending | Review v0.7/0.8 contract. TEST-F08-04 uses the agreed single-SELECT/MVCC procedure; do not require an extra timing experiment. |
| Lab 7 L7-01 idle timeout changed to 15 minutes | Historical 30-minute session result is stale | Final run checks the approved 15-minute idle and 8-hour absolute rules with controlled clock/test facility or records blocked verification. |

## Previous UAT review

The original `UAT-01`–`UAT-08` rows in [Sprint 1 execution template](../sprint-1/uat-execution-results.md) are `NOT RUN` as *per-case evidence*, because the referenced original run report is absent. The Lab 6 report separately states an aggregate **6 PASS / 2 BLOCKED** at reported commit `3821443a9414950185650b029ef1a88f93e5a1d9`; its identified blocked cases were UAT-05 and UAT-07. Do not distribute the six passes among unspecified IDs. Lab 6's later five-item run is recorded below, including OBS-07's initial failure.

| UAT ID | Feature | Previous result | Previous version | Finding | Final action |
|---|---|---|---|---|---|
| UAT-01 | F-01–F-04 journey | Original per-case unknown; OBS-04 retest PASS | `12f30b7` / 00013 | Singular place label corrected; E-04–E-08. Extra full-capacity API attempt not performed. | Re-run full journey and full-capacity rejection on final release. |
| UAT-02 | F-03 duplicate | Original per-case unknown | `3821443` reported aggregate only | No attributable original record. | Run on final release. |
| UAT-03 | F-03 capacity | Original per-case unknown; OBS-07 initial FAIL, rerun PASS | `12f30b7`; later exact revision ambiguous | Synthetic Participant names initially collided; E-13, E-19–E-24 preserve failure and rerun. | Reconfirm two account identities and full-capacity behavior. |
| UAT-04 | F-01/F-02/F-04 access | Original per-case unknown | `3821443` reported aggregate only | No attributable original record. | Run final authentication/role denials. |
| UAT-05 | F-02/F-04 ownership | Original BLOCKED; retest PASS | `12f30b7`; revision for all checks not exact | Second Organizer later available; 404 owner concealment, E-09–E-12. | Re-run with two separate browser contexts and final accounts. |
| UAT-06 | F-02 validation | Original per-case unknown; OBS-03 retest PASS | `12f30b7` / 00013; E-26 later | Stale error cleared; E-01–E-03, E-26. Server-side capacity-zero path not independently exercised. | Re-run validation, persistence and relevant API rejection. |
| UAT-07 | F-01/F-03/F-04 persistence | Original BLOCKED; retest PASS, qualified | `12f30b7` / 00013 acceptance; some later 00014 observations | E-14–E-18, E-25 and DEP-01/02 support persistence; exact traffic switch and full config diff unknown. | Re-run refresh/login; FD-09 owns release restart/persistence proof. |
| UAT-08 | F-01 credentials/identity | Original per-case unknown | `3821443` reported aggregate only | No attributable original record. | Re-run valid/invalid login and logout. |

## Final case inventory and instructions

The final cases were attempted in Round 1 and Round 2. The [reconciled execution records](execution-records.md) show **6 PASS, 9 PARTIAL**, with formal acceptance pending. Preserve `UAT-01`–`UAT-08`; new IDs start at `UAT-FD-09`. Each row is a scenario with concrete steps and expected results. A case passes only when all its stated checks are observed. If a precondition is missing at execution, use `BLOCKED` with the reason. Use a distinct browser profile or private window per role, never share session cookies, and use only owner-approved synthetic accounts and data. Capture screenshots with sensitive fields hidden. Do not reset shared data or run destructive cleanup.

Create a unique `FD05-<run-token>` prefix for titles. For ordinary event cases use generic description `Synthetic UAT event`, location `CPE Test Hall A`, capacity 2 or as stated, and a future 09:00–11:00 Asia/Bangkok event at least seven days away. Boundary cases need owner-controlled event times and server clock; never alter production time or data. Record created IDs for later reconciliation. Obtain credentials through the private course handoff.

| ID | Feature / requirements / contract | Roles and preconditions | Execution steps | Expected result |
|---|---|---|---|---|
| UAT-01 | F-01–F-04; FR-01,06,08,09,11–15; Sprint 1 AC as in original case | Organizer A, Participant A; fresh event | Create/publish capacity 3; inspect owner list and empty registrations; log out; discover/details/register as Participant; inspect personal and owner lists. | Published details match after refresh; one ACTIVE ID appears in both authorized views; remaining 2; no private data in public view. |
| UAT-02 | F-03; FR-13,14,16; BR-08; AC-F03-08 | Participant A, Organizer A; fresh capacity-2 event | Register once, then repeat same-origin POST as same Participant; refresh personal and owner views. | Duplicate rejected; original ACTIVE ID and count unchanged. |
| UAT-03 | F-03/F-05; FR-12,13,16; BR-09; AC-F03-09/AC-F05-04 | Organizer A, Participants A/B; fresh capacity-1 event | A registers; B opens details and attempts registration through UI or same-origin request; refresh. | B rejected as full; one ACTIVE; zero remaining; identities distinct. |
| UAT-04 | F-01/F-02/F-04; FR-05,06,08,15; BR-01/04 | Anonymous, Participant A, Organizer A | Try protected pages/operations while signed out; try Organizer create/list as Participant; logout and retry old protected view. | No protected data or mutation; signed-out session cannot act. |
| UAT-05 | F-02/F-04; FR-05,09,15; BR-02/03/04 | Organizer A/B in separate contexts; A-owned event with A Participant registration | B searches own list and requests A event registrations by ID; A refreshes own list. | B cannot see A-owned details/registrants; A's data unchanged. |
| UAT-06 | F-02; FR-07/08; BR-05/12; AC-F02-03/04/05/14 | Organizer A; fresh title | Try missing fields, equal/reversed times, zero/noninteger capacity; correct values and publish; refresh. | Invalid forms rejected with actionable errors; corrected error clears; only valid event persists. |
| UAT-07 | F-01/F-03/F-04; FR-03/14/15; NFR-04 | Organizer A, Participant A; fresh registration | Capture ID/status/time; logout/login and refresh both authorized views; coordinate FD-09 restart check if approved. | Same committed ID/status/time persists; restart claim only if actual revision event and evidence recorded. |
| UAT-08 | F-01; FR-01–04; NFR-03; AC-F01-01/02/04/05 | Participant A, Organizer A; private credentials | Each role signs in/out; try invalid credentials; inspect displayed role; attempt old session after logout. | Correct identity/role; invalid login denied without session; logout revokes access. |
| UAT-FD-09 | F-01/L7-01; FR-04; NFR-03; AC-L7-01-01–07 | Both roles; approved clock/test procedure | Observe idle cutoff at 15 minutes and absolute cutoff at 8 hours using authorized controlled setup; retry protected action. | Expired session rejected according to L7-01; no uncontrolled long wait claim. |
| UAT-FD-10 | F-05; FR-10/12/13/16; BR-09/14/15 | Owner, Participant; boundary fixtures | Edit capacity safely/unsafely; set optional deadline; attempt registration before and at/after effective deadline. | Safe edit persists, unsafe edit rejected; strict-before deadline enforced; active capacity unchanged on rejection. |
| UAT-FD-11 | F-06; FR-17/18; BR-08/09/13/14; AC-F06-02–11 | Participant A; ACTIVE un-attended future-event registration | Cancel, refresh, repeat cancellation, re-register, inspect history and owner view. | Cancellation persists and releases one place once; repeated cancel idempotent; permitted re-registration creates a new ACTIVE row while CANCELLED history remains. |
| UAT-FD-12 | F-06; FR-17/18; BR-03/13 | Participant A/B; checked-in or boundary fixture | Attempt other-user cancellation, cancellation at/after start, and checked-in cancellation where safely available. | Invalid attempts denied; rows, attendance and capacity unchanged. |
| UAT-FD-13 | F-07; FR-19–21; BR-02/16/17 | Owner, non-owner, Participant; eligible ACTIVE event in `[startAt,endAt)` | Owner lists and checks in; refresh; repeat; non-owner/Participant attempt; inspect cancelled row. | First check-in creates one Attendance. Duplicate POST returns HTTP 409 `ATTENDANCE_ALREADY_EXISTS`; original Attendance ID, actor and `checkedInAt` remain unchanged. Cancelled/ineligible and unauthorized checks are denied. |
| UAT-FD-14 | F-08; FR-22/23; BR-09/18; AC-F08-01–04 | Owner; fresh zero-registration event then lifecycle fixtures | View summary at zero; register, cancel, re-register, check in; refresh after each step and compare IDs/statuses. | Counts reconcile with committed records; only ACTIVE occupies capacity; CANCELLED history counts once each; checked-in and not-checked-in partition ACTIVE; zero-active rate N/A, otherwise one decimal. |
| UAT-FD-15 | F-08; FR-05/22/23; BR-02/04/18; AC-F08-05 | Owner, non-owner, Participant, anonymous | Request same Event summary in separate contexts; refresh owner view. | Owner sees event-level aggregate; others denied without private leakage; summary unchanged. |

F-08 TEST-F08-04's agreed database snapshot method belongs to FD-02 evidence; UAT-FD-14 checks visible persisted reconciliation after transitions. FD-03 browser tests and FD-04 security/NFR tests support this plan but do not fill the human execution fields.

The [independent tester handoff](tester-handoff.md) gives authorized API paths, session/Origin requirements, synthetic fixture and clock procedures. Follow it for negative and time-boundary cases; record an attempted case `BLOCKED` if its required facility is unavailable.

## Execution and handoff sequence

1. FD-09 owner supplies final URL, deployed SHA/tag, revision/digest and observation time. QA records the exact identity in the execution sheet before any case.
2. Environment owner confirms synthetic account identifiers/roles, isolated contexts and safe boundary fixtures through private handoff. Do not place passwords or tokens in this repository.
3. Designated independent tester executes cases and returns timestamped per-case actual results and evidence references. Use `FAIL` for observed mismatch, `BLOCKED` for unavailable precondition, `NOT RUN` for untouched cases.
4. QA logs each confirmed defect with original failure evidence, issue/owner and fix SHA; after deployment of that fix, the independent tester appends a separate retest row and targeted regression results.
5. Authorized stakeholders record final acceptance only after reviewing the report. Until then, the [acceptance report](acceptance-report.md) is pending.

**FD-08:** rerun automated regression on exact release. **FD-09:** deployment identity, synthetic account handoff, persistence/restart. **FD-10:** carry unresolved limitations, F-08 review and release DoD. No production code changes or direct data writes are part of this QA package.
