# EventCheck final UAT report

## Issue #116 verification addendum (11 Dec 2026; product engineering)

The Round 1 observations below remain the independent team's historical record; case classifications were reconciled against the complete plan after review. [Round 2](EventCheck_UAT_Round2_2026-12-10.md) records the later observed idle expiry, before/after deadline, cancellation denials, check-in and FD-14 reconciliation. The four linked screenshots were inspected on 11 Dec: they show synthetic demo data and no visible credentials, cookies or student number; their JPEG EXIF fields are empty. Screenshots corroborate displayed states but do not establish exact server instants or deployment identity.

| Gap | Contract and existing automated case | Round 2 | Issue #116 local result | Current status |
|---|---|---|---|---|
| FD-09 idle/absolute | SRS FR-04/05; SDS §6; F-01 TEST-F01-06/07; Lab 7 15-minute amendment | Idle at 16m32s PASS; exact idle and 8h BLOCKED | Injected-clock exact-time tests passed in CI | Independent exact-edge and 8h observations remain BLOCKED |
| FD-10 deadline | FR-10/12/13/16, BR-14; TEST-F05-08/09 | Before/after PASS; exact deadline BLOCKED | Exact deadline, public availability, row count and capacity tests passed in CI | Independent exact edge remains BLOCKED |
| FD-12 cancellation | FR-17/18, D-05; TEST-F06-03/04/05/06 and F-07-09 | After-start and checked-in rejection PASS; exact start BLOCKED | Millisecond-before/at/after and persistence tests passed in CI | Independent exact edge remains BLOCKED |
| FD-13 check-in | FR-19/20, D-09; TEST-F07-01/02/03/04/05/09 | Participant denial, owner success and duplicate denial PASS; edges BLOCKED | Window, ownership, duplicate, timestamp and rollback tests passed in CI | Independent exact edges remain BLOCKED |
| FD-14 summary | FR-22/23, D-10/BR-18; TEST-F08 suite | PASS after check-in and duplicate | Candidate regression suite passed in CI | Round 2 PASS |

**Automated verification:** [GitHub Actions run 48612747869](https://github.com/Ttime52/EventCheck/actions/runs/48612747869) completed successfully for [PR #116](https://github.com/Ttime52/EventCheck/pull/116) head `ec1e4951038cd5c3a2efd6529093806dd72f6253`, with generated merge commit `6b3b7f810e535f9f145c19281c194bb9bb3f32df` (parents: base `9dd73bde577f01c7ff1f1485818ad5130ad0a848` and that PR head). The review reports PostgreSQL integration 107/107, frontend 40/40, Playwright 31/31, typecheck, build and Docker. Run conclusion, head and merge parents were verified through GitHub API on 11 Dec. The earlier local run based on `e2351a4ed8020ec48a410e438c811e0cbcc488d1` passed typecheck, build, 64 server unit tests and 40 client tests, but skipped 107 integration tests and could not start Playwright without PostgreSQL. CI supersedes that local automated-test limitation. It does not supply independent human observations of the exact time edges or the deployed release.

**Deployment identity:** `5bf38ce` resolves in local Git to full SHA `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`. The approved SDS routes include `GET /health` and `GET /api/ready`; `/api/health` is not approved, so its 404 is not a defect. The repository deploy workflow tags the image with the full Git SHA and `deploy/release.sh` resolves a digest before updating Cloud Run. No accessible live Cloud Run revision, digest, traffic, or workflow record corroborates `eventcheck-00018-vmv` for the Round 1/2 run. OBS-06 and final deployment verification remain BLOCKED; release owner must supply timestamped revision/traffic metadata, digest and matching workflow run.

**Independent retest:** No post-change independent UAT execution has occurred. [Focused retest package](issue-116-retest-package.md) is ready for the independent team. They should record their own execution and decision; engineering automated evidence may close exact-time gaps only after the relevant tests execute successfully. Product engineering owns the isolated PostgreSQL/CI verification and PR; release owner owns deployment identity; independent testers own user-facing retest and final decision.

**Prepared by:** UAT team role, CPE334 Team 47 (Section 01). **Date of execution:** 9 Dec 2026, about 21:20 to 22:00 ICT.
**Product under test:** EventCheck (EventCheck Product Team, repository https://github.com/Ttime52/EventCheck)
**Deployment:** https://eventcheck-4otxlp3nna-as.a.run.app/
**Plan followed:** the EventCheck FD-05 final UAT package (README plan, execution records, tester handoff, defect register).

## 1. Summary

| Item | Value |
|---|---|
| Cases in the plan | 15 (UAT-01 to UAT-08, UAT-FD-09 to UAT-FD-15) |
| Executed to a full PASS after both rounds | 6: UAT-03, UAT-04, UAT-05, UAT-08, UAT-FD-14, UAT-FD-15 |
| Partly executed after both rounds | 9: UAT-01, UAT-02, UAT-06, UAT-07, UAT-FD-09, UAT-FD-10, UAT-FD-11, UAT-FD-12, UAT-FD-13 |
| Wholly blocked after both rounds | 0 |
| Failed | 0 |
| New defects found | 0 |
| Defect re-tests (OBS-03, OBS-04, OBS-07) | 3 of 3 PASS on the final deployment |
| Release identity verified | **No.** The commit and revision are declared by the partner only (section 3) |

Round 1 reported 11 PASS, 3 PARTIAL and 1 BLOCKED. Reconciliation against every plan assertion changes the combined result to 6 PASS and 9 PARTIAL. Round 2 completes UAT-FD-14's check-in half; it does not fill the missing observations in the other PARTIAL cases. See the [canonical ledger](execution-records.md).

## 2. Scope and method

All cases of the FD-05 plan were attempted. Role-based cases used the four synthetic accounts handed over privately (Organizer A, Organizer B, Participant A, Participant B). Passwords are not recorded here or in any evidence file.

The browser held one signed-in session at a time. For each role, a Team 47 student signed in to the tab and the requests were made as same-origin `fetch` calls from that tab, as the tester handoff describes: the browser supplies the Origin header, session cookies are never read or copied, and no request left the EventCheck origin. Claude (Anthropic) wrote the requests, ran them and read the responses; the students signed in, supplied the accounts and reviewed the results. The role order was Organizer A (fixtures and validation), Participant A, Participant B, Organizer B, then Organizer A again. The UI-only checks (the validation form and the discovery labels) were driven in the actual page.

All data is synthetic and carries the run token `FD05-1209A`. No data was reset or deleted. No server clock was changed.

## 3. Release under test

| Field | Value |
|---|---|
| URL | https://eventcheck-4otxlp3nna-as.a.run.app/ |
| Commit (declared by the Product Team) | `5bf38ce` |
| Cloud Run revision (declared) | `eventcheck-00018-vmv` |
| Deploy date (declared) | 9 Dec 2026 |
| Can the application confirm it? | No. `/api/health` returns 404. `/api/ready` returns `{"status":"ready"}` and shows no version. |

The identity is the Product Team's statement, not something this run could observe. It matches their open item OBS-06 (release identity). Anyone relying on this report should treat the results as "on the deployment served at the URL on 9 Dec 2026, which the Product Team states is `5bf38ce`".

## 4. Accounts and data

| Role | Display name | ID prefix |
|---|---|---|
| Organizer A | Production Demo Organizer | `4d1228a0` |
| Organizer B | Production Demo Organizer B | `7e1d8b82` |
| Participant A | Production Demo Participant A | `9ecd34c3` |
| Participant B | Production Demo Participant B | `b22cf9db` |

Events created (all 19 to 20 Dec 2026, 09:00 to 11:00 Bangkok, location "CPE Test Hall A"):

| Label | Event ID | Use |
|---|---|---|
| E1 | `a305ab81-a775-4a14-b0f4-a9395248d0be` | UAT-01 journey (capacity 3, edited to 4) |
| E2 | `038d6fff-f99b-4bfc-81e3-9f7dd203cb29` | UAT-02, FD-11, FD-14 (capacity 2) |
| E3 | `ce982336-796b-4265-bafb-bae0dfa66fbb` | UAT-03 (capacity 1) |
| E-B | `0f7bd0ac-0cfb-412b-bf0b-5fbfc88a22b1` | Organizer B's own event |

Registrations: R1 `de9f7ac5` (A on E1); `28a8477c` (A on E2, later cancelled); `f7662c6b` (A on E2, re-registered); `18d2c60c` (B on E2); `ab331f31` (A on E3). One UI test event was never created, because the form blocked it (see UAT-06).

## 5. Results by case

| ID | Role(s) | What was done and observed | Status |
|---|---|---|---|
| UAT-01 | Organizer A, Participant A | Created an event (201). Public detail matched (capacity 3, 3 remaining). Owner list and summary were empty/zero. Participant A registered (201, ACTIVE) and remaining places dropped 4 to 3. The owner's registrations list showed the same registration ID for Participant A. Public event data held no registrant data. After a reload the Discover page showed "3 PLACES" and "4 (3 remaining)". Missing: an explicit Participant personal-list observation and a documented logout between Organizer creation and Participant discovery. The capacity edit from 3 to 4 is reported, but the original plan's capacity-3 remaining-2 path is not demonstrated. | PARTIAL |
| UAT-02 | Participant A | First registration 201 ACTIVE. A repeat POST returned 409 `REGISTRATION_DUPLICATE`. No new row; count unchanged. Missing: refreshed personal and owner view observations confirming the original ID/status. | PARTIAL |
| UAT-03 | Organizer A, Participants A, B | A took the only place. B's attempt returned 409 `EVENT_FULL`; B has no row; remaining stayed 0. The UI shows "FULL" and "1 (0 remaining)". A and B are distinct accounts. | PASS |
| UAT-04 | Anonymous, Participant | Signed out, nine protected endpoints returned 401 `UNAUTHENTICATED`: current user, my registrations, organizer events, create event, organizer registrations, organizer summary, register, cancel, logout. Participants A and B got 403 `FORBIDDEN` on create event, organizer list, summary and owner registrations. | PASS |
| UAT-05 | Organizers A, B | Organizer B saw 0 of A's events and got 404 `EVENT_NOT_FOUND` on A's registrations, summary, attendance list, detail and edit; a check-in attempt returned 404 `REGISTRATION_NOT_FOUND`. A's event was unchanged. B could create and own its own event. | PASS |
| UAT-06 | Organizer A | **API:** capacity 0, -1, 1.5 and "abc", equal times, reversed times, empty title and empty location each returned 422 `VALIDATION_ERROR` with a field message, and the owner's event count did not change. **UI:** equal times showed the End Time error with `aria-invalid=true`. Correcting only End Time cleared the error and `aria-invalid`. Capacity 0 was then blocked ("Value must be greater than or equal to 1") and no event was created. UI and API are separate observations. [Sanitized UI screenshot](screenshot/round-1/UAT-06_capacity0_blocked_2026-12-09.jpg). Missing: corrected valid publication and refresh proving that only the valid event persists. | PARTIAL |
| UAT-07 | Participant A, Organizer A | Registration `de9f7ac5`, made in Participant A's session, was read back unchanged (same ID, ACTIVE) in Organizer A's session after three logout/login switches. Persistence across a restart was **not** tested (that belongs to the release deployment check). Missing: timestamp comparison and refreshed observations in both authorized views. | PARTIAL |
| UAT-08 | All four | All four accounts signed in with the right identity and role. Invalid credentials returned 401 `INVALID_CREDENTIALS` with no session. After `POST /auth/logout` (204), the current user, organizer list and create event all returned 401. | PASS |
| UAT-FD-09 | Both roles | The 15-minute idle and 8-hour absolute expiry need a controlled server clock or a disposable fixture. None was provided and no uncontrolled wait was done. | BLOCKED |
| UAT-FD-10 | Organizer | `PATCH capacity:0` returned 422 and the event was unchanged. `PATCH capacity:4` returned 200 and persisted. The create API rejects `registrationDeadline` ("not accepted"), so a deadline fixture cannot be created and strict-before/at-deadline registration could not be staged. | PARTIAL: edit PASS, deadline BLOCKED |
| UAT-FD-11 | Participant A | Cancel returned 200 and freed one place (1 to 2 remaining). Repeat cancel returned 200 with the same `cancelledAt` and no extra place. Re-registering gave a new ACTIVE ID (`f7662c6b`), leaving the CANCELLED row in history. Missing: refreshed personal and owner views confirming persisted history and the new ACTIVE row. | PARTIAL |
| UAT-FD-12 | Participants A, B | Participant B cancelling A's registrations returned 404 `REGISTRATION_NOT_FOUND`; rows and capacity were unchanged. Cancellation at/after start and of a checked-in registration need a boundary or checked-in fixture. | PARTIAL: other-user PASS, boundary and checked-in BLOCKED |
| UAT-FD-13 | Organizers A, B | On a future event: check-in returned 409 `CHECK_IN_WINDOW_CLOSED`; a cancelled registration returned 409 `REGISTRATION_NOT_ACTIVE`; a wrong event ID returned 404; a missing event ID returned 422; Organizer B returned 404. The attendance list stayed empty and the summary check-in count stayed 0 after every denied attempt. The first check-in (201), the duplicate (409 `ATTENDANCE_ALREADY_EXISTS`) and the exact `[startAt, endAt)` edges need an event in its window and a server clock. The attendance POST was not tried as a Participant. | PARTIAL: denials PASS, rest BLOCKED |
| UAT-FD-14 | Organizer A | Summary at zero: active 0, cancelled 0, remaining = capacity, checked-in 0, rate null. E2 after register, cancel, re-register and B's register: capacity 2, active 2, cancelled 1, remaining 0, checked-in 0, not checked-in 2, rate 0. This matches the three registration rows. E1: active 1, remaining 3. E3: active 1, remaining 0. Check-in transitions were not exercised. | PASS for register/cancel/re-register; check-in part BLOCKED |
| UAT-FD-15 | Organizers A, B, Participant, anonymous | Owner saw the aggregate. Organizer B got 404 `EVENT_NOT_FOUND`, Participant 403 `FORBIDDEN`, anonymous 401 `UNAUTHENTICATED`, with no private data in the denied bodies. | PASS |

## 6. Defect re-test on the final deployment

| Defect | Observed | Status |
|---|---|---|
| OBS-03 / #65: stale time error after correction | The UAT-06 UI sequence: the error and `aria-invalid` cleared after correcting End Time only; capacity 0 stayed blocked; no invalid event; the server also rejects capacity 0. | PASS |
| OBS-04 / #66: "1 PLACES" label | After a reload: "1 PLACE", "FULL" and "3 PLACES". | PASS |
| OBS-07 / #67: indistinguishable test accounts | The four accounts resolve to different names and IDs. | PASS |

## 7. Observations (not classified as defects)

| ID | Observation | Disposition |
|---|---|---|
| OBS-F1 | A Discover list loaded before a registration made outside the UI did not refresh until a reload (it showed "2 PLACES / 2 remaining" while the API said 1). The client does not poll. After a reload it was correct. | Not a defect for the tested scope. The Product Team may want to refresh on focus or after actions. |
| OBS-F2 | Login with the first set of credentials supplied failed for all four accounts (401 `INVALID_CREDENTIALS`) until the testers signed in through the browser. Cause not established. | Possible handoff mismatch, related to their OBS-02. Not retried with guesses. |
| OBS-F3 | `registrationDeadline` is not accepted on event creation, so the registration deadline defaults to the event start and cannot be set. | Confirm with the Product Team whether the optional deadline is in the accepted scope (FR-10 / BR-14). Blocks FD-10 deadline testing. |

## 8. Limits of this run

- The release identity is declared, not verified (section 3).
- Blocked cases are listed in sections 5 and 9. They need an owner-approved server clock or an event inside its live window; no pass is inferred from automated tests or browser clock changes.
- The requests were made through the signed-in browser tab by one operator per role in turn, not by two separate people in two browser profiles at the same time. Cross-role cases were run sequentially, each in the right role's own session.
- Restart persistence (the FD-09 deployment check) was not tested here.
- The [UAT-06 screenshot](screenshot/round-1/UAT-06_capacity0_blocked_2026-12-09.jpg) shows the UI capacity error. The other evidence is the recorded status codes and bodies in section 5. Round 2's three images are linked in its evidence section.

## 9. Conditions and decision

**Open conditions for any acceptance:**
1. UAT-FD-09 (session expiry), the FD-10 deadline, FD-12 start/checked-in, FD-13 positive check-in/duplicate/boundaries and the FD-14 check-in half are not verified.
2. The tested release identity (`5bf38ce`, `eventcheck-00018-vmv`) is declared by the Product Team, not observed.

**Decision:** Pending independent tester and stakeholder confirmation of the reconciled 6 PASS / 9 PARTIAL result, missing observations, screenshot evidence and release identity. No acceptance category is proposed on the incomplete record.

| Field | Value |
|---|---|
| Final decision | ______ (Accepted / Accepted with minor limitations / Not Accepted) |
| Testers | ______ |
| Date and time | ______ |
| Release | `5bf38ce` / `eventcheck-00018-vmv` (declared) |

This report does not make the decision. The testers fill in the table above.

## 10. AI-use note

Claude (Anthropic) wrote and ran the requests and drafted this report. The students signed in for each role, supplied the accounts, and are responsible for reviewing the results and recording the decision. The numbers in section 5 come from the recorded responses.
