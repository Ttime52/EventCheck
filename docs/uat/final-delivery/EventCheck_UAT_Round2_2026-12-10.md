# EventCheck UAT: Round 2 re-test (10 Dec 2026)

**Prepared by:** UAT team role, CPE334 Team 47 (Section 01). **Product under test:** EventCheck, https://eventcheck-4otxlp3nna-as.a.run.app/

Requested by the EventCheck Product Team after round 1. Their message asked for the blocked parts only and gave a revised procedure for FD-10 (set the deadline through My Events → Event Settings). Round 1 (9 Dec 2026) observations are in `EventCheck_Final_UAT_Report.md`; its case classifications were later reconciled against the plan. This file holds the Round 2 observations.

**Run token:** `FD05-1210B`. **Tester:** Noppawit Tanmanee. **Browser and OS:** Google Chrome 158.0.8127.108, Windows 11 (10.0.26300). **Deployment:** same URL. Release still declared as `5bf38ce` / `eventcheck-00018-vmv`, still not verifiable (`/api/health` 404). **Method:** as in round 1 (tester signed in per role; same-origin `fetch` from the tab; no passwords or cookies recorded). Times below are taken from the server's HTTP `Date` header and shown in Thai time (ICT, UTC+7). **No server clock was changed.** Time windows were reached by creating events a few minutes in the future and waiting in real time.

## 1. Fixtures

| Label | Event ID | Set-up |
|---|---|---|
| E4 | `d1a66cdb-f7f2-4d2e-984f-62f6d07b73e7` | "FD05-1210B E4 registration deadline". Created 10:38:36 by Organizer A (201). Start 16:00, end 17:00 on 10 Dec, capacity 3. Deadline set in the UI to **11:10** (see FD-10). |
| E5 | `99e83bf9-2edc-4b42-b145-5e54350cbc37` | "FD05-1210B E5 check-in window". Created 10:38:36 (201). Start **11:10**, end 13:00 on 10 Dec, capacity 3, no deadline (closes at start). |

| Registration | Who / event | Created | Final state |
|---|---|---|---|
| `7603e54a-5fba-42dd-aefb-7f8358bfdaac` | Participant A on E4 | 10:40:23 | ACTIVE |
| `8d357e54-301b-4c32-a65f-3ce228b9d096` | Participant A on E5 | 10:40:23 | ACTIVE, checked in (attendance `aa6079d3-9965-46af-bb0e-2e36de08457c`) |
| `f7818a3b-addb-4c09-a687-33d3e5eaf61a` | Participant B on E5 | 10:41:37 | ACTIVE, not checked in |

## 2. Results

| ID | Time (ICT) | Role | Step and actual result | Status |
|---|---|---|---|---|
| R2-FD-10a | 10:38 to 10:39 | Organizer A | My Events → E4 → Event Settings → "Registration deadline (optional)" set to 10/12/2026 11:10 → **Save settings**: "Event settings saved". After a page reload the card shows "Registration deadline: 10 Dec 2026, 11:10", the field still holds 11:10, and the API returns `registrationDeadline: 2026-12-10T04:10:00.000Z` (= 11:10 ICT). Summary before any registration: active 0, remaining 3. [UI evidence](screenshot/round-2/R2_FD-10_deadline_after_refresh_2026-12-10.jpg). | PASS |
| R2-FD-10b | 10:40:23 | Participant A (never registered on E4) | Register on E4 **before** the deadline: 201, ACTIVE, `7603e54a`. Remaining places **3 → 2**. | PASS |
| R2-FD-10c | 11:11:24 | Participant B (never registered on E4) | Register on E4 **after** the deadline: **409 `REGISTRATION_CLOSED`** ("Registration is closed"). Public detail: `registrationOpen: false`. Remaining places **2 → 2** (unchanged). Participant B has 0 registrations on E4. | PASS |
| R2-FD-10d | n/a | n/a | Registration **exactly at** 11:10:00 (deadline edge). Needs a controlled server clock; none available. | BLOCKED (no server-clock control) |
| R2-FD-13a | 10:40:29 and 11:56:53 | Participant A | Participant tries to check in its own registration `8d357e54` (`POST /api/v1/organizer/registrations/{id}/attendance`): **403 `FORBIDDEN`** ("Access denied"), both before and **during** the check-in window. Participants have no self check-in route (`POST /api/v1/me/registrations/{id}/attendance` → 404); `GET` of the same path returns the participant's own attendance only. | PASS |
| R2-FD-13b | 11:55:44 | Organizer A | E5 in its window (UI label "ONGOING"). First check-in of `8d357e54`: **201**, attendance `aa6079d3`, `checkedInAt 11:55:44`, recorded by Organizer A. | PASS |
| R2-FD-13c | 11:55:44 | Organizer A | Duplicate check-in of the same registration: **409 `ATTENDANCE_ALREADY_EXISTS`** ("Registration is already checked in"). The attendance list still has 1 row. | PASS |
| R2-FD-13d | n/a | n/a | Exact window edges (`startAt` 11:10:00 inclusive, `endAt` 13:00:00 exclusive). Needs a controlled server clock. | BLOCKED (no server-clock control) |
| R2-FD-14 | 11:55:44 | Organizer A | E5 summary **before** check-in: capacity 3, active 2, cancelled 0, remaining 1, checked in 0, not checked in 2, rate 0. **After** check-in and the duplicate: active 2, cancelled 0, remaining 1, **checked in 1, not checked in 1, rate 50**. The UI Registrations page shows the same figures (50.0%) and marks Participant A "Checked In — 10 Dec 2026, 11:55". The duplicate did not change any number. [UI evidence](screenshot/round-2/R2_FD-13_FD-14_checkin_summary_2026-12-10.jpg). | PASS |
| R2-FD-12a | 11:11:28 | Participant B | Cancel own ACTIVE registration `f7818a3b` on E5 **after the event started**: **409 `CANCELLATION_CLOSED`** ("Cancellation is closed because the event has started"). Still ACTIVE, `cancelledAt` null, E5 remaining 1 → 1. | PASS |
| R2-FD-12b | 11:56:53 | Participant A | Cancel own **checked-in** registration `8d357e54`: **409 `REGISTRATION_CHECKED_IN`** ("A checked-in registration cannot be cancelled"). Still ACTIVE, attendance kept, remaining 1 → 1. (The event had also started, but the server gave the checked-in reason.) | PASS |
| R2-FD-12c | n/a | n/a | Cancellation exactly at `startAt`. Needs a controlled server clock. | BLOCKED (no server-clock control) |
| R2-FD-09a | 10:41:37 → 10:58:09 | Participant B | **15-minute idle expiry.** Last request of the session at **10:41:37** (registration `f7818a3b`). The tab was then left untouched. Retry at **10:58:09** (idle 16 min 32 s): `GET /api/v1/me` and `GET /api/v1/me/registrations` both **401 `UNAUTHENTICATED`**; reloading the page shows the login screen. [UI evidence](screenshot/round-2/R2_FD-09_idle_expired_login_page_2026-12-10.jpg). | PASS |
| R2-FD-09b | n/a | n/a | 8-hour absolute expiry, and the exact 15:00 idle edge. Needs a controlled server clock or an 8-hour active session. | BLOCKED (no server-clock control) |

Request-format note (not a defect): a cancel request with no JSON body returns 422 `INVALID_CANCELLATION_REQUEST` ("Request must be an empty JSON object"). The step was repeated with `{}` as the UI sends.

## 3. Updated case status after round 2

| Case | Round 1 | After round 2 |
|---|---|---|
| UAT-FD-09 | BLOCKED | PARTIAL: 15-min idle expiry PASS; 8-hour absolute and exact edge BLOCKED |
| UAT-FD-10 | PARTIAL | PARTIAL: edit, UI deadline setting, before-deadline and after-deadline PASS; exact-deadline edge BLOCKED |
| UAT-FD-12 | PARTIAL | PASS for other-user, after-start and checked-in; exact-start edge BLOCKED |
| UAT-FD-13 | PARTIAL | PASS for denials, participant check-in rejected, first check-in, duplicate; exact window edges BLOCKED |
| UAT-FD-14 | PASS (register/cancel), check-in part BLOCKED | PASS, including check-in transitions |

Overall after both rounds, reconciled against the complete [FD-05 plan](README.md): **15 cases: 6 PASS, 9 PARTIAL, 0 FAIL, 0 wholly BLOCKED, 0 NOT RUN; 0 new defects reported**. UAT-01/02/06/07 and FD-11 lack observations required for a full PASS, in addition to the unresolved time-boundary substeps. See the [canonical ledger](execution-records.md). The Round 2 time-boundary limitations remain independent UAT gaps despite passing automated tests.

**OBS-F3 update:** the deadline cannot be sent on create, but it can be set afterwards in Event Settings (FD-10a). Treated as by design; OBS-F3 is closed.

## 4. Evidence files

The following screenshots are available in this repository. They were visually inspected on 11 Dec and show synthetic demo data only, with no visible credentials, cookies, student number or unrelated records. Their JPEG EXIF fields are empty. They corroborate the displayed UI states, not the exact server-side times, API responses or deployment identity.

- [FD-10 deadline after refresh](screenshot/round-2/R2_FD-10_deadline_after_refresh_2026-12-10.jpg): E4 Event Settings, deadline 11:10.
- [FD-09 login page after idle](screenshot/round-2/R2_FD-09_idle_expired_login_page_2026-12-10.jpg): login page; elapsed idle duration comes from the tester's recorded request times.
- [FD-13/14 check-in summary](screenshot/round-2/R2_FD-13_FD-14_checkin_summary_2026-12-10.jpg): E5 Registrations page, 1 checked in and 50.0% rate.

## 5. AI-use note

Claude (Anthropic) wrote and ran the requests and drafted this file. The tester signed in for each role and is responsible for reviewing the results.

