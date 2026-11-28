# EventCheck Sprint 1 — Independent UAT Retest Results

> **Repository-safe redacted derivative.** The tester-authored source is preserved unchanged outside this repository. The student ID was removed as unnecessary personal data; no test result, finding, timestamp, or evidence reference was altered.

**Execution status:** Run T47-20261128-01 executed by Sec01-Team047 on 28 Nov 2026. OBS-03, OBS-04 and UAT-05 passed; OBS-07 failed on its first run (Participant A display name) and passed on the rerun after the Product Team's update; UAT-07 passed after the Product Team's new revision (`eventcheck-00014-4l9`). The revision details for `00014` are not yet confirmed. **The Product Team has since supplied the release commit (`12f30b7…`), Cloud Run revision (`eventcheck-00013-kmb`), creation time and image digest. The commit includes the PR #68–#70 fixes, so the three PASS results below are on the corrected build. The OBS-07 database correction is a separate matter and is still unconfirmed** (see Section A and Section F).

## A. Tester information

| Field | Value |
| --- | --- |
| Tester Name | Noppawit Tanmanee (student ID redacted) |
| Tester Team | Sec01-Team047 |
| Execution Date/Time and Timezone | 28 Nov 2026 (ICT, UTC+7): approx. 18:04–18:27 for the first run (OBS-03, OBS-04, UAT-05, UAT-07 steps 1–4, OBS-07 first check) and 19:45–20:15 for the OBS-07 rerun and UAT-07 steps 5–7. Registration timestamps recorded by the app: 18:05, 18:06, 18:08, 18:23 ICT. |
| Application URL | https://eventcheck-4otxlp3nna-as.a.run.app (supplied by the Product Team; the deploy run's summary lists this URL as the Cloud Run service) |
| Tested Commit SHA | `12f30b725ce290839a4321b67a04a56a89111f71` (merge of PR #79 `sprint-1-staging` into `main`; GitHub Actions "Deploy to Cloud Run" run #46130827323). Checked read-only on GitHub: this commit is a descendant of the PR #68, #69 and #70 merge commits (PR #70 merged into `sprint-1-staging` 28 Nov 2026 08:20 UTC), and the run's deploy log states revision `eventcheck-00013-kmb` was deployed from it. |
| Container Image Digest, if available | `asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck@sha256:6b3ce9e3cf8d6406bb5319b451ae546b0723ac49b4abe5bb4123c1004086cb7c` (`status.imageDigest` from `gcloud run revisions describe`, Product Team screenshots IMG_6082 / IMG_6083). The deploy run's summary shows a different digest, `sha256:ff3678a135a301bd4d7691bb8358ea028e6fee2f9b6012bd95ad9385329d1c9a`. That is the manifest list pushed by the same run; its log shows the platform manifest `sha256:6b3ce9e3…cb7c` exported in the same build, so the two digests describe the same image. |
| Cloud Run Revision | `eventcheck-00013-kmb` was serving 100% of traffic at 6:07 PM ICT on 28 Nov 2026 (Product Team Cloud Shell screenshot), so OBS-03 and OBS-04 (about 18:00–18:06 ICT) ran on it. Service `eventcheck`, region `asia-southeast1`, project `cpe334-th-008`. **A later revision, `eventcheck-00014-4l9`, was then deployed by a Product Team member using `gcloud` and now has 100% of traffic** (Product Team console screenshot IMG_6086, shown as deployed "1 hour ago"; `00013-kmb` "3 hours ago", `00012-s6r` and `00011-bbm` "21 hours ago"). Its exact creation time and image digest were not supplied, so for checks after 18:07 ICT the serving revision is `00013` or `00014`. |
| Revision 00014 observation | The login banner read "Deployment verification v3" at about 18:00 ICT and reads "Deployment verification v2" at 20:09 ICT. The OBS-03 and OBS-04 fixes are still present at 20:09 (`1 PLACE` badge; the old time error clears; E-25, E-26). The Product Team should say what `00014` deployed (image digest, changed settings). |
| Deployment Date/Time and Timezone | Deploy run #46130827323 started 28 Nov 2026 09:30:58 UTC (16:30:58 ICT) and finished 09:36:15 UTC. Revision `creationTimestamp` 09:35:49 UTC = 16:35:49 ICT (UTC+7), about 1 h 25 min before this retest started. No later deployment was seen: the revision was still at 100% of traffic when read at 18:07 ICT. |
| Earlier run | Original independent execution by Sec01-Team047 on 26 Nov 2026 (re-test of UAT-03 on 27 Nov), version `3821443a9414950185650b029ef1a88f93e5a1d9`, Run ID `20261126-JAKKA`, report `EventCheck_UAT1_Note.md`: 6 PASS, 2 BLOCKED (UAT-05, UAT-07 restart). OBS-03, OBS-04 and OBS-07 in this retest are the observations from that run. |
| Browser / Device | Google Chrome on macOS, driven through browser automation; all values read from the rendered pages. |
| Run ID | T47-20261128-01 |

Observation: the login page shows the banner "EventCheck — Deployment verification v3". It does not identify a commit or revision and is not used as the tested version.

## B. Retest results

Add a new row for each rerun; do not overwrite earlier observations. Use `PASS`, `FAIL`, `BLOCKED`, or `NOT RUN`.

| Finding / Case | Actual Result | Status | Evidence ID | Defect Reference | Tester | Date/Time and Timezone |
| --- | --- | --- | --- | --- | --- | --- |
| OBS-03 / UAT-06 | As Organizer A, title `UAT-T47-20261128-01-OBS03`, start and end both 10 Dec 2026 09:00 ICT, capacity 2, submit: field error "endAt must be later than startAt" and form message "Event details are invalid"; end field marked invalid; no Event created. Then end set to 11:00 and capacity set to 0: the time error and the invalid mark cleared; the browser blocked submit with "Value must be greater than or equal to 1." on Capacity. My Events listed no Event with the OBS03 title. Notes: the time error shows the raw field name `endAt`; capacity 0 was stopped by browser validation, so server-side rejection of 0 was not exercised. Observed on the build in Section A: `eventcheck-00013-kmb` / commit `12f30b7`. | PASS | E-01, E-02, E-03 | #65 | Noppawit Tanmanee | 28 Nov 2026, approx. 18:00 ICT |
| OBS-04 / UAT-01 | Organizer A published `UAT-T47-20261128-01-OBS04-ONE` (capacity 2, Event ID `0fc57b5b-61af-4152-b047-7f5f55438d03`) and `UAT-T47-20261128-01-OBS04-MANY` (capacity 5, Event ID `4156f162-44a1-4e9a-9e63-3d672f5b9950`). Participant A registered for ONE (Registration ID `1e3f1165-0098-4d0a-8d6a-2ad44550e0ac`). Discover showed ONE as `1 PLACE` (capacity "2 (1 remaining)") and MANY as `5 PLACES` ("5 (5 remaining)"); neither was full. Participant B registered for ONE (Registration ID `7c8951e8-3e14-4815-b50a-15a299857af5`): "Registration confirmed", capacity "2 (0 remaining)", availability `Full`, Discover badge `FULL`, Register button disabled and labelled "Registered". A further registration attempt was not tried through the API (endpoint not documented); the only evidence that it cannot succeed is the disabled button. Observed on the build in Section A: `eventcheck-00013-kmb` / commit `12f30b7`. | PASS | E-04, E-05, E-06, E-07, E-08 | #66 | Noppawit Tanmanee | 28 Nov 2026, approx. 18:02–18:06 ICT |
| OBS-07 / UAT-03 | Retest after the Product Team's OBS-07 verification evidence (28 Nov 2026, build as in Section A). **Participant A** (`participant-demo@example.com`, User ID `9ecd34c3-b406-4a4c-9937-fd6087b6162f`, role PARTICIPANT): login succeeds, welcome heading and the owner's registration list show `Production Demo Participant`. Expected `Production Demo Participant A`. **Mismatch.** **Participant B** (`participant-b@example.test`, User ID `b22cf9db-8870-40c7-b323-d7795d3aefff`, role PARTICIPANT): login succeeds, displays `Production Demo Participant B`. Matches. The two User IDs differ, match the IDs in the Product Team's evidence, and keep their roles and login ability. Existing registration `ff7dfa35-3bd6-48a6-87fb-57bdbce64b0b` (event `UAT-20261126-JAKKA-03 One Place`) is present for Participant A: ACTIVE, registered 26 Nov 2026 19:49 ICT; A's other earlier registrations are also still ACTIVE. The Product Team's own database query result (screenshot supplied by them, E-21) also shows Participant A as `Production Demo Participant`, so the UI matches the database and the expected name for A has not been applied. Before/after comparison: the earlier Sec01-Team047 run (26–27 Nov 2026, version `3821443a`) recorded Participant A with display name "Production Demo Participant" and Participant B also as "Production Demo Participant", plus six registrations for A (`02b4f95c`, `fd6b564c`, `ff7dfa35`, `fcd22d4c`, `afefa592`, `65fcd307`). Now all six are present and ACTIVE with the same registration times, A's name is unchanged, and only B's name has changed to "…Participant B". | FAIL | E-13, E-19, E-20, E-21 | #67 (reopen; see Section D) | Noppawit Tanmanee | 28 Nov 2026, approx. 18:26–18:27 ICT (before the 18:33 update) |
| OBS-07 / UAT-03 (rerun) | Rerun after the Product Team reported the Participant A display name was updated. **Participant A** (`participant-demo@example.com`, User ID `9ecd34c3-b406-4a4c-9937-fd6087b6162f`, role PARTICIPANT): welcome heading `Production Demo Participant A`. **Participant B** (`participant-b@example.test`, User ID `b22cf9db-8870-40c7-b323-d7795d3aefff`, role PARTICIPANT): `Production Demo Participant B`. The two names are distinct and both logins succeed. The owner's registration list for `UAT-T47-20261128-01-OBS04-ONE` (Organizer A) shows `Production Demo Participant A` with Participant ID `9ecd34c3-…` and `Production Demo Participant B` with `b22cf9db-…`, both ACTIVE, with the same Registration IDs and times as before. Participant A still has all 9 registrations, all ACTIVE with unchanged times, including the six from the earlier run (`02b4f95c`, `fd6b564c`, `ff7dfa35`, `fcd22d4c`, `afefa592`, `65fcd307`) and `ff7dfa35-3bd6-48a6-87fb-57bdbce64b0b` from the Product Team's evidence. The earlier FAIL row above is kept as the first observation. The Participant A display name was updated by Vera Intharathang at 18:33 ICT on 28 Nov 2026 (as reported to the tester): after the FAIL observation at about 18:27, before this rerun at 19:45. The tester did not edit the database. | PASS | E-22, E-23, E-24 | #67 (fixed) | Noppawit Tanmanee | 28 Nov 2026, 19:45 ICT (A), approx. 19:46–19:50 (B, owner list) |
| UAT-05 — cross-organizer restriction | Organizer A (`organizer-demo@example.com`, "Production Demo Organizer") published `UAT-T47-20261128-01-05 Owner Fixture` (capacity 2, Event ID `8967d54c-e751-4a60-bae9-c2fe0ab7a86f`); Participant A registered (Registration ID `142d1d89-b0cb-4a9e-8961-eb0072559847`, ACTIVE, 28 Nov 2026 18:08 ICT). Owner list showed "1 registration" with that ID. Organizer B (`organizer-b@example.test`, "Production Demo Organizer B", distinct identity): My Events showed "No published events yet", the fixture was not listed. Same-origin `fetch('/api/v1/organizer/events/8967d54c-e751-4a60-bae9-c2fe0ab7a86f/registrations', { credentials: 'include' })` returned status 404, body `{"error":{"code":"EVENT_NOT_FOUND","message":"Event not found"}}`, with no registration, participant or owner data. Organizer A then reopened the list: still "1 registration", same Registration ID, Participant ID and time. Observed on the build in Section A: `eventcheck-00013-kmb` / commit `12f30b7`. | PASS | E-09, E-10, E-11, E-12 | | Noppawit Tanmanee | 28 Nov 2026, approx. 18:07–18:12 ICT |
| UAT-07 — restart persistence | Steps 1–4 passed on 28 Nov 2026 18:20–18:26 ICT (revision `00013` or `00014`, Section A): Organizer A published `UAT-T47-20261128-01-07 Persistent Registration` (capacity 2, Event ID `12b34fe4-96d0-4851-b460-2f67de295000`); Participant A registered, Registration ID `55a08be7-b01b-42b1-83db-d5ebb14622f4`, ACTIVE, 28 Nov 2026 18:23 ICT; log out showed the Login form ("Signed out", no Participant name); a new login, and a refresh with the details reopened, showed the same ID, event, ACTIVE status and time, with one registration. **Steps 5–7 (after the Product Team's new revision `eventcheck-00014-4l9`, checked 20:09–20:15 ICT):** the app URL was available and the login page loaded. Participant A signed in: all 9 registrations present, ACTIVE, same IDs and times, including `55a08be7…` (28 Nov 18:23) and `afefa592-22f7-4b91-ba43-e952072a018e` (26 Nov 2026 19:49, created by the earlier run, which predates revisions `00011`–`00014` per the Product Team's revision list). Organizer A: the registration list for `UAT-T47-20261128-01-07` (event `12b34fe4…`) shows one row, Participant A, `55a08be7…`, ACTIVE, 18:23; the list for `UAT-20261126-JAKKA-07` (event `34689633-e533-41a0-8cde-ad2bd96dd8ad`) shows one row, Participant A, `afefa592…`, ACTIVE, 26 Nov 19:49. Not confirmed by the Product Team: `00014`'s creation time and image digest, and a written statement that the UAT database was not reset (the 26 Nov records still exist, which a reset would have removed). Whether `55a08be7` (created 18:23) predates `00014` is unknown. The serving revision cannot be read from the app. The Product Team's revision list is the only source. | PASS (via `afefa592`; `55a08be7` pending `00014` creation time) | E-14, E-15, E-16, E-17, E-18, E-25, E-27 | | Noppawit Tanmanee | 28 Nov 2026, approx. 18:20–18:26 and 20:09–20:15 ICT |

## C. Evidence index

| Evidence ID | Test Case | Description | Screenshot Filename | Tested Version |
| --- | --- | --- | --- | --- |
| E-01 | OBS-03 | Equal start/end time: "endAt must be later than startAt" and "Event details are invalid" | E-01-OBS03-equal-time-error.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-02 | OBS-03 | Corrected times, capacity 0: time error cleared, browser capacity message | E-02-OBS03-corrected-time-capacity0.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-03 | OBS-03 | My Events (Organizer A); the OBS03 title is absent (confirmed from page text) | E-03-OBS03-my-events-no-invalid-event.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-04 | OBS-04 | ONE event published, Event ID shown | E-04-OBS04-ONE-published.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-05 | OBS-04 | Participant A registration details, ID `1e3f1165-…` | E-05-OBS04-participantA-registration.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-06 | OBS-04 | Discover card for ONE: `1 PLACE`, "2 (1 remaining)" | E-06-OBS04-ONE-1-place.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-07 | OBS-04 | Discover card for MANY: `5 PLACES`, "5 (5 remaining)" | E-07-OBS04-MANY-5-places.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-08 | OBS-04 | After Participant B registers: "2 (0 remaining)", availability Full, Register disabled | E-08-OBS04-participantB-last-place-full.jpg | eventcheck-00013-kmb / 12f30b7 |
| E-09 | UAT-05 | Owner view of the fixture event details | E-09-UAT05-fixture-owner-details.jpg | see Section A (00013 or 00014) |
| E-10 | UAT-05 | Owner registration list before Organizer B's request: 1 registration | E-10-UAT05-owner-list-before.jpg | see Section A (00013 or 00014) |
| E-11 | UAT-05 | Organizer B My Events: "No published events yet" | E-11-UAT05-organizerB-my-events-empty.jpg | see Section A (00013 or 00014) |
| E-12 | UAT-05 | Owner registration list after: unchanged | E-12-UAT05-owner-list-after.jpg | see Section A (00013 or 00014) |
| E-13 | OBS-07 | OBS04-ONE registration list showing both Participants' names and IDs | E-13-OBS07-ONE-registrations-both-participants.jpg | see Section A (00013 or 00014) |
| E-19 | OBS-07 | Retest: Participant A welcome heading "Production Demo Participant" (expected "…Participant A") | E-19-OBS07-retest-participantA-name.jpg | see Section A (00013 or 00014) |
| E-20 | OBS-07 | Retest: Participant B welcome heading "Production Demo Participant B" | E-20-OBS07-retest-participantB-name.jpg | see Section A (00013 or 00014) |
| E-21 | OBS-07 | Cloud SQL query result supplied by the Product Team: A = "Production Demo Participant", B = "Production Demo Participant B"; repository copy masks Cloud billing banner | E-21-OBS07-product-team-db-query-result-REDACTED.jpg | UAT database (time not shown in screenshot) |
| E-22 | OBS-07 | Rerun: Participant A welcome heading "Production Demo Participant A" | E-22-OBS07-rerun-participantA-name-fixed.jpg | see Section A (00013 or 00014) |
| E-23 | OBS-07 | Rerun: Participant B welcome heading "Production Demo Participant B" | E-23-OBS07-rerun-participantB-name.jpg | see Section A (00013 or 00014) |
| E-24 | OBS-07 | Rerun: owner list for OBS04-ONE with both names and Participant IDs | E-24-OBS07-rerun-owner-list-names-and-ids.jpg | see Section A (00013 or 00014) |
| E-25 | UAT-07 | After the revision change: Participant A signs in, "Production Demo Participant A", Discover list with `1 PLACE` badges | E-25-UAT07-post-restart-participantA-login.jpg | 20:09 ICT, `00014` reported serving |
| E-26 | OBS-03 | Recheck after the revision change: equal times show the error, corrected times clear it, capacity 0 blocked by the browser | E-26-OBS03-recheck-after-00014.jpg | 20:09 ICT, `00014` reported serving |
| E-27 | UAT-07 | Product Team console screenshot: revision history with `00014-4l9` at 100% traffic; repository-safe derivative masks personal email/billing/avatar | E-27-product-team-revision-history-00014-REDACTED.jpg | n/a (Product Team evidence) |
| E-14 | UAT-07 | UAT-07 event published, Event ID shown | E-14-UAT07-event-published.jpg | see Section A (00013 or 00014) |
| E-15 | UAT-07 | Step 1: registration details, ID `55a08be7-…`, ACTIVE, 18:23 | E-15-UAT07-step1-registration-details.jpg | see Section A (00013 or 00014) |
| E-16 | UAT-07 | Step 2: Login form after log out, "Signed out" | E-16-UAT07-step2-logged-out.jpg | see Section A (00013 or 00014) |
| E-17 | UAT-07 | Step 3: same registration after a new login | E-17-UAT07-step3-after-new-login.jpg | see Section A (00013 or 00014) |
| E-18 | UAT-07 | Step 4: same registration after refresh | E-18-UAT07-step4-after-refresh.jpg | see Section A (00013 or 00014) |

The 404 response for UAT-05 step 3 was read from the page and is recorded as text in Section B; it has no screenshot.

## D. New or remaining defects

| Field | Observation |
| --- | --- |
| Defect ID | OBS-07 remaining defect (Issue #67). **Status: fixed. Verified in the rerun on 28 Nov 2026 at 19:45 ICT (E-22, E-24).** |
| Related Test Case | OBS-07 / UAT-03 |
| Steps to Reproduce | Sign in as `participant-demo@example.com` (User ID `9ecd34c3-b406-4a4c-9937-fd6087b6162f`); read the welcome heading. Or sign in as the owning Organizer and open the registration list for any Event holding this Participant. Or run the Product Team's own query on the `User` table for this login identifier (their screenshot, E-21). |
| Expected Result | "Production Demo Participant A", the expected display name in the Product Team's own OBS-07 verification evidence. |
| Actual Result | "Production Demo Participant" in the UI and in the Product Team's own database query. Participant B shows "Production Demo Participant B" as expected. The Product Team's evidence text says the corrected names were verified; their query screenshot shows otherwise for Participant A. |
| Severity and Impact | Low (proposed). The two names are already distinct and login, roles and registrations are intact. The expected label for Participant A is not applied, so the approved correction is incomplete. A single data update for the one user row would fix it. |
| Screenshot Evidence | E-13, E-19, E-21 |
| Tested Version / Cloud Run Revision | eventcheck-00013-kmb / 12f30b7 |
| Reporter | Noppawit Tanmanee, Sec01-Team047 |

No other defect was observed. The raw `endAt` field name in the OBS-03 time error is a wording observation, not recorded as a defect.

## E. Retest summary

| Field | Value |
| --- | --- |
| Total retest cases | 5 |
| PASS | 5 (OBS-03, OBS-04, UAT-05, OBS-07 on rerun, UAT-07). OBS-03 and OBS-04 ran on `eventcheck-00013-kmb` / `12f30b7`; later checks ran on `00013` or `00014` (Section A). |
| FAIL | 0 current. OBS-07 failed on its first run (Participant A display name) and passed on the rerun; both rows are kept in Section B. |
| BLOCKED | 0 |
| NOT RUN | 0 |
| Remaining release-blocking defects | None observed. Open question for the Product Team: what revision `00014` deployed (digest, changed settings) and why the login banner changed from v3 to v2. |
| Accepted minor limitations | None accepted yet. |

## F. Final independent UAT acceptance

Completed by Sec01-Team047 after reviewing the evidence. Select one decision: **Accepted / Accepted with documented minor limitations / Not Accepted**.

| Field | Independent UAT decision |
| --- | --- |
| Decision | **Accepted** |
| Decision rationale | OBS-03 (Event Creation error clearing), OBS-04 (`1 PLACE` pluralization), OBS-07 (distinct Participant display names), UAT-05 (cross-organizer restriction) and UAT-07 (registration persistence across a new revision) all passed in the retest of 28 Nov 2026, each with recorded Event IDs, Registration IDs and screenshots (Sections B and C). The build is tied to commit `12f30b7` through the Product Team's deploy run #46130827323, which includes the fixes from PRs #68–#70. Evidence was collected on `eventcheck-00013-kmb` and, for checks after 18:07 ICT, on `00013` or the later `00014` (Section A). No release-blocking defect is open. |
| Conditions and known limitations | OBS-07 failed on its first check (Participant A still displayed `Production Demo Participant`). The name was updated by Vera Intharathang at 18:33 ICT on 28 Nov 2026 and the rerun at 19:45 ICT passed. Both rows are kept in Section B. |
| Exact accepted release SHA | `12f30b725ce290839a4321b67a04a56a89111f71` |
| Exact accepted Cloud Run revision | `eventcheck-00013-kmb` |
| Tester names | Noppawit Tanmanee (retest, 28 Nov 2026); Jakkaphat (original execution, 26–27 Nov 2026). Both Sec01-Team047. |
| Date/time and timezone | 28 Nov 2026, 20:16 ICT (UTC+7) |
| Independent UAT sign-off | Noppawit Tanmanee, Sec01-Team047, 28 Nov 2026. Jakkaphat to confirm. |

The Product Team does not sign on behalf of the independent UAT team.

## Cleanup record

| Field | Value |
| --- | --- |
| Run ID | `T47-20261128-01` |
| Responsible team | EventCheck Product Team (confirmed in their message to Sec01-Team047, 28 Nov 2026; time not recorded) |
| Cleanup status | **Records retained — no reset performed** |
| Reason given by the Product Team | All records are synthetic UAT data. The Sprint 1 interface has no deletion or reset function. The records are kept on purpose to preserve UAT evidence and registration history and to support the pending UAT-07 persistence check. No destructive database cleanup was performed. |
| Cleanup date/time | Not performed |

IDs created by this run:

Events: `0fc57b5b-61af-4152-b047-7f5f55438d03` (OBS04-ONE), `4156f162-44a1-4e9a-9e63-3d672f5b9950` (OBS04-MANY), `8967d54c-e751-4a60-bae9-c2fe0ab7a86f` (05 Owner Fixture), `12b34fe4-96d0-4851-b460-2f67de295000` (07 Persistent Registration). Registrations: `1e3f1165-0098-4d0a-8d6a-2ad44550e0ac`, `7c8951e8-3e14-4815-b50a-15a299857af5`, `142d1d89-b0cb-4a9e-8961-eb0072559847`, `55a08be7-b01b-42b1-83db-d5ebb14622f4`. **Keep the UAT-07 records (event `12b34fe4…`, registration `55a08be7…`) until the restart check is done.** No Event was created for OBS-03. Records tagged `UAT-20261126-JAKKA-*` and "Example Event" were already on the deployment and are not ours.
