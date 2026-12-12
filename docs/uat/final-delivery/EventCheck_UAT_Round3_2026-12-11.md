# EventCheck UAT: Round 3 retest on release c6c86bb (11 Dec 2026)

**Prepared by:** UAT team role, CPE334 Team 47 (Section 01). **Product under test:** EventCheck, https://eventcheck-4otxlp3nna-as.a.run.app/

Requested by the EventCheck Product Team after Issue #116 (PR #116, merged 11 Dec 2026 06:39Z) and the Sprint 3 staging merge (PR #120). This round runs the Issue #116 focused retest package (`issue-116-retest-package.md`) (FD-09, FD-10, FD-12, FD-13/14). It also re-runs the assertions that the reconciled ledger (`execution-records.md`) listed as missing for UAT-01, UAT-02, UAT-06, UAT-07 and UAT-FD-11, plus a short regression of UAT-03, 04, 05, 08 and FD-15. Round 1 and Round 2 records are unchanged.

## 1. Run record

| Field | Entry |
|---|---|
| Run token | `FD05-1211C` |
| Tester | ______ (Team 47 student to fill in) |
| Date and time (ICT) | 11 Dec 2026, 16:42 to 17:17 (server `Date` header) |
| Browser / OS | Headless Chromium 159.0.8154.6 driven by Playwright 1.66 (`playwright-core`), Ubuntu Linux (kernel 6.8). Viewport 1280x900, time zone Asia/Bangkok. |
| URL | https://eventcheck-4otxlp3nna-as.a.run.app/ |
| Full SHA | `c6c86bb626ade6ae1e977e4903841b159d3a28bf` (merge of PR #120; parents `5bf38ce` and PR #116 merge `7b6830e`) |
| Revision | `eventcheck-00019-tfk` |
| Image digest | `asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck@sha256:b63e9530fdeb8089be2fc4956e922eb32b1fb8c91dc8f9c98e782989efdf7b7c` |
| Deployment evidence | GitHub Actions run [48743298053](https://github.com/Ttime52/EventCheck/actions/runs/48743298053), head `c6c86bb`, conclusion success. Job `ci / test-and-docker` success. Job `deploy-and-smoke-test` log, read by the tester through the GitHub API: image pushed with digest `sha256:b63e9530...`; at 08:21:14Z "revision [eventcheck-00019-tfk] has been deployed and is serving 100 percent of traffic"; smoke `PASS /health`, `PASS /api/ready`. |
| Live checks by tester | `/health` 200 `{"status":"ok"}`, `/api/ready` 200, `/api/health` 404 (not an approved route). Static `index.html` `Last-Modified: Fri, 11 Dec 2026 08:19:41 GMT`, consistent with the 08:19Z build. |
| Identity limit | The tester could not read the live Cloud Run service directly (`gcloud run services describe` returned `PERMISSION_DENIED` for the tester's account). Revision and digest are therefore verified from the deploy workflow log at 08:21Z, not from a live traffic query during the run. The app still has no version endpoint, and the login banner still reads "Deployment verification v2". |
| Accounts | Organizer A `4d1228a0`, Organizer B `7e1d8b82`, Participant A `9ecd34c3`, Participant B `b22cf9db`. Four distinct display names. Credentials supplied privately and not recorded. |
| Server clock | Not changed. Time windows were reached by creating events a few minutes ahead and waiting in real time. |
| Database | No direct access. Before and after state comes from the API and UI only. |

**Method.** A Playwright script signed in through the real login form for each role, each in its own isolated browser context, so roles held separate sessions at the same time. Passwords were read from private files and typed into the form; they appear in no log, screenshot or file here. UI steps (create, Event Settings, register, cancel with confirm dialog, check in, logout) clicked the real page elements. API checks were same-origin `fetch` calls from the signed-in tab with `credentials: 'include'`, as the tester handoff specifies, so the browser supplied the Origin header and no cookie was read or copied. Screenshots are full-page PNG captures from the headless browser.

## 2. Fixtures (all synthetic)

| Label | Event ID | Set-up |
|---|---|---|
| E-CI | `5aeb91f5-59ae-4aa0-8722-102d6caf6541` | "FD05-1211C E-CI check-in window". Created in the UI 16:42:28. Start 16:57, end 17:57 on 11 Dec, capacity 3, no deadline. |
| E-DL | `69c3b429-b599-457d-86e8-961479680f4c` | "FD05-1211C E-DL registration deadline". Created in the UI 16:42:29 with capacity 3. Start 18:43, end 19:43. Event Settings: capacity 2, deadline 16:55. |
| E6 | `89c92366-e278-4b06-a54e-1d7716a1faf9` | "FD05-1211C UAT-06 validation", 21 Dec 09:00 to 11:00, capacity 2. The only event that the UAT-06 form sequence created. |
| E1 | `b05cc1f3-1e9e-4729-af71-dea8a6f3f2d7` | "FD05-1211C UAT-01 journey", 21 Dec 09:00 to 11:00, capacity 3. |
| E2 | `b91cb039-c51b-478d-8349-506d58a07c40` | "FD05-1211C UAT-02 duplicate and FD-11 cancel", 21 Dec, capacity 2. |
| E3 | `a9605acd-8a97-416a-9076-37e94abc47a4` | "FD05-1211C UAT-03 capacity one", 21 Dec, capacity 1. |

| Registration | Who / event | Final state |
|---|---|---|
| `86b58819-7a84-40aa-b5da-44663bfc9f57` | Participant A on E-DL, 16:42:35 | ACTIVE |
| `2055884c-d86a-43e1-b8a8-c99cacd32ea4` | Participant A on E-CI, 16:42:37 | ACTIVE, checked in (attendance `8c40a367-c52a-42cd-bae3-8fc3267c24d1`, 16:57:51, by Organizer A) |
| `2bb859ff-776d-49c3-b7e1-0210a77d96a7` | Participant B on E-CI, 16:42:40 | ACTIVE, not checked in |
| `71c8afcc-efcc-4cbc-8e4e-44ef7ca8a724` | Participant A on E1, 16:44:27 | ACTIVE |
| `9a3bd30a-bdb6-4659-9d40-95dce42d9bb2` | Participant A on E2, 16:45:24 | CANCELLED 16:45:31 |
| `aa7aec8d-99d3-4e0d-937e-bfae4fbd19a0` | Participant A on E2 (re-register), 16:46:19 | ACTIVE |
| `194061c0-1b2d-444e-bdea-2d45cb8fcc0e` | Participant A on E3, 16:46:28 | ACTIVE |

## 3. Issue #116 focused retest

| ID | Time (ICT) | Role | Step and actual result | Status |
|---|---|---|---|---|
| R3-FD-09a | 16:42:57 to 16:59:02 | Participant B | Last protected request `GET /api/v1/me/registrations` 200 at 16:42:57. Tab left untouched; the script logged every API request from the tab and recorded none during the idle period. At 16:59:02 (server idle 965 s, 16 min 5 s) `GET /api/v1/me` and `GET /api/v1/me/registrations` both **401 `UNAUTHENTICATED`**. Reload shows the login screen. [Screenshot](screenshot/round-3/R3_FD-09_partB_idle_expired_login.png) | PASS |
| R3-FD-09b | 16:42:59 to 16:59:03 | Organizer B | Same procedure with `GET /api/v1/organizer/events` as last request. After 964 s idle, `/api/v1/me` and `/api/v1/organizer/events` both **401 `UNAUTHENTICATED`**; reload shows login. [Screenshot](screenshot/round-3/R3_FD-09_orgB_idle_expired_login.png) | PASS |
| R3-FD-09c | 16:43:01 to 16:57:32 | Participant A (control) | Separate session idle 871 s (14 min 31 s): `GET /api/v1/me` still **200**. The session had not expired before 15 minutes. | PASS (supporting) |
| R3-FD-09d | 16:59:28 to 17:15:28 | Participant B | Second idle session. Cookie names before idle: `eventcheck_session`. After 960 s idle (no API request from the tab), `GET /api/v1/me` **401 `UNAUTHENTICATED`** with `Set-Cookie: eventcheck_session=<value not recorded>; Path=/; HttpOnly; Max-Age=0; SameSite=Lax; Secure`. Browser cookie jar afterwards: empty. Reload shows the login screen. | PASS |
| R3-FD-09e | n/a | n/a | Exact 15:00 idle edge and 8-hour absolute expiry. Needs a controlled server clock or an 8-hour session. | BLOCKED (no server-clock control) |
| R3-FD-10a | 16:42:29 to 16:42:32 | Organizer A | My Events, E-DL, Event Settings: Capacity 3 to **2** (safe, 0 active) and deadline **11/12/2026 16:55**, then **Save settings**: PATCH 200. After a page reload the card shows "Capacity 2", "Registration deadline 11 Dec 2026, 16:55", and the fields hold `2026-12-11T16:55` and `2`. Owner API `registrationDeadline: 2026-12-11T09:55:00.000Z` (16:55 ICT), capacity 2. Summary: active 0, remaining 2. [Screenshot](screenshot/round-3/R3_FD-10a_settings_after_reload.png) | PASS |
| R3-FD-10b | 16:42:35 | Participant A | Register on E-DL **before** the deadline through the UI Register button: **201 ACTIVE** `86b58819`. Public detail before: remaining 2, `registrationOpen: true`; after: remaining **1**. [Screenshot before](screenshot/round-3/R3_FD-10b_partA_detail_before_deadline.png) | PASS |
| R3-FD-10c | 16:55:47 to 16:55:50 | Participant B | **After** the deadline: the UI shows "Availability Closed" with no Register button. `POST /api/v1/events/<E-DL>/registrations` `{}` returns **409 `REGISTRATION_CLOSED`**. Public detail: `registrationOpen: false`, remaining **1** (unchanged). Participant B has 0 rows on E-DL. Owner summary: active 1, remaining 1; owner list has only Participant A's `86b58819`. [Screenshot](screenshot/round-3/R3_FD-10c_partB_detail_after_deadline.png) | PASS |
| R3-FD-10d | 16:42:41 | Organizer A | Unsafe edits on E-CI (2 ACTIVE): `PATCH {capacity: 1}` **409 `CAPACITY_BELOW_ACTIVE_COUNT`**; `PATCH {capacity: 0}` **422 `VALIDATION_ERROR`**. E-CI re-read: capacity 3, no partial update. | PASS |
| R3-FD-10e | n/a | n/a | Registration exactly at 16:55:00. Needs a controlled server clock. | BLOCKED (no server-clock control) |
| R3-FD-12a | 16:57:45 | Participant B | Cancel own ACTIVE `2bb859ff` on E-CI **after start**: **409 `CANCELLATION_CLOSED`** ("Cancellation is closed because the event has started"). Re-read: ACTIVE, `cancelledAt: null`. | PASS |
| R3-FD-12b | 16:57:52 | Participant A | Cancel own **checked-in** `2055884c`: **409 `REGISTRATION_CHECKED_IN`**. Re-read: ACTIVE, `cancelledAt: null`; own attendance still `8c40a367`, `checkedInAt 09:57:51.432Z`. Summary afterwards unchanged (see FD-14). [Screenshot](screenshot/round-3/R3_FD-12b_partA_my_registrations_checked_in.png) | PASS |
| R3-FD-12c | 16:46:33 | Participant B | Cancel Participant A's `71c8afcc`: **404 `REGISTRATION_NOT_FOUND`**. | PASS |
| R3-FD-12d | n/a | n/a | Cancellation exactly at `startAt`. Needs a controlled server clock. | BLOCKED (no server-clock control) |
| R3-FD-13a | 16:42:41 | Organizer A | Before the window: check-in of `2055884c` **409 `CHECK_IN_WINDOW_CLOSED`**; summary checked-in 0. | PASS |
| R3-FD-13b | 16:57:47 to 16:57:49 | Participant A, Organizer B | In the window: Participant self check-in via `POST /api/v1/organizer/registrations/<id>/attendance` **403 `FORBIDDEN`**. Organizer B (non-owner) **404 `REGISTRATION_NOT_FOUND`**. | PASS |
| R3-FD-13c | 16:57:51 | Organizer A | Registrations page shows "ONGOING". Clicked **Check in participant** for Participant A: **201**, attendance `8c40a367`, `checkedInAt 2026-12-11T09:57:51.432Z`, `recordedByOrganizerId 4d1228a0`. [Before](screenshot/round-3/R3_FD-13_registrations_before_checkin.png) | PASS |
| R3-FD-13d | 16:57:52 | Organizer A | Duplicate POST: **409 `ATTENDANCE_ALREADY_EXISTS`**. `GET .../attendance` afterwards: exactly 1 row for the registration, with the **same ID, actor and `checkedInAt`** as the 201 response (compared field by field). | PASS |
| R3-FD-13e | n/a | n/a | Exact window edges (`startAt` inclusive, `endAt` exclusive). Needs a controlled server clock. A CANCELLED-registration check-in fixture was not repeated this round (Round 1 observed 409 `REGISTRATION_NOT_ACTIVE`). | BLOCKED (no server-clock control) |
| R3-FD-14 | 16:57:49 to 16:57:58 | Organizer A | E-CI summary before check-in: capacity 3, active 2, cancelled 0, remaining 1, checked in 0, not checked in 2, rate 0. After check-in, duplicate and both denied cancellations: active 2, cancelled 0, remaining 1, **checked in 1, not checked in 1, rate 50**. After a reload the UI shows the same figures with **50.0%** and Participant A "Checked In 11 Dec 2026, 16:57". [Screenshot](screenshot/round-3/R3_FD-13_FD-14_checkin_summary_after_reload.png) | PASS |

## 4. Gap closure and regression

| Case | What was done and observed | Status |
|---|---|---|
| UAT-01 | Organizer A created E1 (capacity 3) in the UI. Owner Registrations page: 0 registrations, remaining 3 ([screenshot](screenshot/round-3/R3_UAT-01_owner_zero_registrations.png)). **Logged out in the UI** (204; `/me` then 401), and Participant A signed in on the same tab. Discover detail "3 (3 remaining)"; Register 201 ACTIVE `71c8afcc`; detail now **"3 (2 remaining)"** ([screenshot](screenshot/round-3/R3_UAT-01_partA_registered_2_remaining.png)). Public API detail has only event fields (id, title, description, location, times, capacity, remainingPlaces, registrationAvailable, registrationDeadline, registrationOpen) and no participant data. After reload, **My Registrations** shows E1 "Status: ACTIVE" ([screenshot](screenshot/round-3/R3_UAT-01_partA_my_registrations.png)). Owner list after re-login and refresh shows the same ID `71c8afcc` ([screenshot](screenshot/round-3/R3_UAT-01_UAT-07_owner_list_after_relogin.png)). | PASS |
| UAT-02 | E2 capacity 2. Participant A registered in the UI (201, `9a3bd30a`); repeat same-origin POST **409 `REGISTRATION_DUPLICATE`**. After refresh, My Registrations has one E2 row, ACTIVE, with the same ID. Owner view after refresh: 1 registration, same ID, active 1 ([screenshot](screenshot/round-3/R3_UAT-02_owner_after_duplicate.png)). | PASS |
| UAT-03 | E3 capacity 1. A registered (201). Participant B detail: "1 (0 remaining)", "Availability Full", no Register button ([screenshot](screenshot/round-3/R3_UAT-03_partB_full.png)). B POST **409 `EVENT_FULL`**. Owner list: only A's `194061c0`. | PASS |
| UAT-04 | Anonymous: `/me`, `/me/registrations`, `/organizer/events` and `POST /events` all **401**. Participant B: create event and organizer list **403 `FORBIDDEN`**. After UI logout (Organizer A and Participant A), `/me` **401**. | PASS |
| UAT-05 | Organizer B in its own context: own list (1 event) does not contain E1. E1 registrations, detail, summary and `PATCH {capacity: 5}` all **404 `EVENT_NOT_FOUND`**. Organizer A's E1 list afterwards unchanged (1 ACTIVE). Contexts were separate and concurrent, which closes the Round 1 limitation "role contexts used successively". | PASS |
| UAT-06 | UI: valid fields with End equal to Start, then Publish: 1 POST, 422, "endAt must be later than startAt", End field `aria-invalid=true` ([screenshot](screenshot/round-3/R3_UAT-06_equal_times_error.png)). Corrected End only and set capacity 0: **0 POSTs**, browser message "Value must be greater than or equal to 1.", time error gone, `aria-invalid=false` ([screenshot](screenshot/round-3/R3_UAT-06_capacity0_blocked_error_cleared.png)). Capacity 2: **201**, "Event published. Event ID: 89c92366..." ([screenshot](screenshot/round-3/R3_UAT-06_corrected_published.png)). Server path: `POST /api/v1/events` with capacity 0 **422 `VALIDATION_ERROR`** (field capacity). After a reload, My Events and the owner API each show exactly **one** "FD05-1211C UAT-06" event (`89c92366`, capacity 2). | PASS |
| UAT-07 | E1 registration `71c8afcc`: ID, ACTIVE, `registeredAt 2026-12-11T09:44:27.031Z` captured. Participant A UI logout, login, reload: same ID, status and `registeredAt` (exact match), UI detail "ACTIVE, Registered 11 Dec 2026, 16:44" ([screenshot](screenshot/round-3/R3_UAT-07_partA_after_relogin_refresh.png)). Organizer A UI logout, login, reload: owner list holds the same ID and `registeredAt`. Restart: see OBS-R3-04. | PASS (restart claim not made) |
| UAT-08 | All four accounts signed in with the correct identity and role. Wrong password in the UI: **401 `INVALID_CREDENTIALS`**, `/me` stays 401 ([screenshot](screenshot/round-3/R3_UAT-08_invalid_credentials.png)). UI logout revoked access for Organizer A and Participant A (204, then `/me` 401). | PASS |
| UAT-FD-11 | E2: cancel through the UI button with the confirm dialog ("Cancel your registration for ...? You can register again ..."): **200 CANCELLED**, `cancelledAt 09:45:31.329Z`, remaining 1 to 2. Repeat cancel: **200**, same `cancelledAt`, remaining still 2. The detail page then shows **Register again**; re-registered: 201, new ID `aa7aec8d`. After refresh, My Registrations shows both rows, ACTIVE `aa7aec8d` and "CANCELLED, Cancelled 11 Dec 2026, 16:45" `9a3bd30a` ([screenshot](screenshot/round-3/R3_FD-11_partA_history_after_refresh.png)). Owner view after refresh: Active Registrations 1 and Registration History 1 CANCELLED; summary active 1, cancelled 1, remaining 1 ([screenshot](screenshot/round-3/R3_FD-11_owner_history_after_refresh.png)). | PASS |
| UAT-FD-15 | Organizer A sees the E-CI aggregate. Organizer B **404 `EVENT_NOT_FOUND`**, Participant A **403**, Participant B on E1 **403**. Denied bodies contain only the error object. Anonymous summary was not repeated this round (Round 1: 401). | PASS |

## 5. Status after Round 3

| Case | After Round 2 (ledger) | After Round 3 |
|---|---|---|
| UAT-01 | PARTIAL | PASS |
| UAT-02 | PARTIAL | PASS |
| UAT-03 | PASS | PASS (regression) |
| UAT-04 | PASS | PASS (regression) |
| UAT-05 | PASS | PASS (separate concurrent contexts) |
| UAT-06 | PARTIAL | PASS |
| UAT-07 | PARTIAL | PASS for logout, login and refresh persistence; no restart claim |
| UAT-08 | PASS | PASS (regression) |
| UAT-FD-09 | PARTIAL | PARTIAL: idle expiry PASS for both roles (964 to 965 s), cookie cleared, 14.5-minute control still valid; exact edge and 8 h BLOCKED |
| UAT-FD-10 | PARTIAL | PARTIAL: safe and unsafe edits, UI deadline, before and after all PASS; exact deadline BLOCKED |
| UAT-FD-11 | PARTIAL | PASS |
| UAT-FD-12 | PARTIAL | PARTIAL: other-user, after-start and checked-in PASS; exact start BLOCKED |
| UAT-FD-13 | PARTIAL | PARTIAL: all user-facing checks PASS, including the original actor and `checkedInAt` comparison; exact edges BLOCKED |
| UAT-FD-14 | PASS | PASS |
| UAT-FD-15 | PASS | PASS (regression) |

**Totals on `c6c86bb` / `eventcheck-00019-tfk`:** 15 cases, **11 PASS, 4 PARTIAL, 0 FAIL, 0 wholly BLOCKED, 0 NOT RUN. 0 new defects.** The four PARTIAL cases have one remaining gap: exact time edges that need a controlled server clock. The Issue #116 package assigns those instants to injected-clock automated tests ("live testers need not reproduce exact instants"), and CI job `ci / test-and-docker` in run 48743298053 passed on this exact SHA. Whether that CI evidence closes the four cases is for the Product Team and stakeholders to decide. This report does not count it as a tester PASS.

## 6. FD-09 cookie clearing

The first idle run's listener used Playwright `headers()`, which hides cookie headers, so it recorded nothing about the cookie. A second Participant B idle session (R3-FD-09d) read `allHeaders()` and the cookie names only: the expiry response clears the session cookie (`Max-Age=0`) and the browser jar is empty afterwards. Cookie values were never read or logged.

## 7. Observations (not classified as defects)

| ID | Observation | Disposition |
|---|---|---|
| OBS-R3-01 | After the deadline, public `GET /api/v1/events/<E-DL>` returns `registrationOpen: false` but `registrationAvailable: true` (capacity is still free). The UI correctly shows "Closed". | API naming only. A client that reads `registrationAvailable` alone would show the event as open. Product Team may want to document the difference. |
| OBS-R3-02 | OBS-F1 repeats: a participant's Discover list loaded before an event was created does not show that event when switching tabs; a reload is needed. | Same as Round 1 OBS-F1. Not a defect for the tested scope. |
| OBS-R3-03 | Past events (for example "Example Event", 22 to 24 Nov) are still listed in Discover, marked Full or Closed. | Same as earlier OBS-05. |
| OBS-R3-04 | Round 2 records created under `eventcheck-00018-vmv` are still readable after the deploy to `eventcheck-00019-tfk`. Seen on 11 Dec: E5 `99e83bf9` (capacity 3, no deadline) and its owner page with Participant A "Checked In 10 Dec 2026, 11:55", summary 2 active, 1 checked in, 50.0%. | Supports persistence across a new revision. It is not a controlled restart test, so AC-F03-13 and AC-F04-09 restart claims are left to FD-09 release evidence. |
| OBS-R3-05 | Tester note: while mapping the UI before the run, the script clicked "Save settings" once on the ended Round 2 event E5 without changing any field. A re-read at 16:40:45 showed E5 unchanged (capacity 3, deadline null). | No data change. Recorded for transparency. |
| OBS-R3-06 | The login banner still says "EventCheck, Deployment verification v2" and there is no version endpoint. | Release identity can only be tied to the deploy workflow log (section 1). |

## 8. Limits of this run

- Exact time edges (15:00 idle, 8 h absolute, deadline instant, cancellation at start, check-in window edges) were not observed. No server clock control was available, and none was attempted.
- No database access. "Exactly one Attendance row" and unchanged registration state come from owner and participant API reads, not DB queries.
- Live revision and traffic were not queried during the run (no Cloud Run read permission). Identity rests on the deploy workflow log and the `/health` and `/api/ready` checks.
- The browser was headless Chromium on Linux, not desktop Chrome on Windows as in Round 2. No mobile or other browser was tested.
- A script, not a person, clicked the UI. A student supplied the credentials privately but did not watch each step live. The screenshots and logs are the record.
- Restart persistence was not tested (no restart permission).

## 9. Evidence files

- `screenshot/round-3/` in this repository: 21 full-page PNGs named `R3_<case>_<what>.png`, synthetic data only. The UAT-08 screenshot shows the synthetic Organizer A login identifier with a masked wrong password.
- `logs/run.log`: timed FD-09/10/12/13/14 run. `logs/gaps.log`: UAT-01 to 08, FD-11, FD-15. `logs/fd09.log`: idle runs. Each line has the request, HTTP status, server time in ICT and response body. The logs were scanned and contain no password, cookie value or login identifier.

## 10. Decision

| Field | Value |
|---|---|
| Final decision | ______ (Accepted / Accepted with minor limitations / Not Accepted) |
| Testers | ______ |
| Date and time | ______ |
| Release | `c6c86bb626ade6ae1e977e4903841b159d3a28bf` / `eventcheck-00019-tfk` / `sha256:b63e9530...7b7c` |

This report does not make the decision.

## 11. AI-use note

Claude (Anthropic), running in Claude Code, wrote and ran the Playwright scripts, read the responses and drafted this file. A Team 47 student supplied the synthetic account credentials privately and is responsible for reviewing the results and recording the decision.
