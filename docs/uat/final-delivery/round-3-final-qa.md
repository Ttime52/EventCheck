# Sprint 3 final UAT: Round 3 reconciliation and independent re-test

**Status:** ACCEPT WITH CONDITIONS, recorded by Team 47 on 12 Dec 2026 at 15:04 ICT for `c6c86bb` / `eventcheck-00019-tfk`. **Documentation branch:** `docs/qa-final-uat-independent-retest` at locally available `sprint-3-staging` commit `7b6830ea93cfb741d1eaa66e09130494ea6d8455`. This is a documentation baseline, not the deployed version.

## Decision received after the Round 3 report

Jakkaphat Chalermphanaphan (CPE334 Team 47) reported the final decision on **12 Dec 2026, 15:04 ICT**: **ACCEPT WITH CONDITIONS**. The result remains **11 PASS, 4 PARTIAL, 0 FAIL, 0 new confirmed defects this round**. The tester confirmed the release in installed Google Chrome on macOS; the scripted Round 3 execution below used headless Chromium on Linux. No mobile browser or other browser family is covered.

| Condition | Accepted disposition |
|---|---|
| FD-09, FD-10, FD-12 and FD-13 exact time edges | Accepted on successful `ci / test-and-docker` in [run 48743298053](https://github.com/Ttime52/EventCheck/actions/runs/48743298053) at `c6c86bb`; all four retain **PARTIAL** in the live UAT record. The cited assertions are TEST-L7-01-02/05, TEST-F05-09, TEST-F06-03 and TEST-F07-02. |
| Release identity | Acceptance applies only to `c6c86bb` / `eventcheck-00019-tfk`. A new deployment requires a regression run before its acceptance can be carried forward. |
| Persistence | Login/refresh and cross-revision reads were observed; a controlled restart persistence test was not performed live. |
| Browser scope | Desktop Chrome on macOS and scripted Chromium on Linux were tested. |
| Production retest | None needed for this release; retest after a new deployment. |
| Test data | Synthetic records with titles beginning `FD05-1212M` or `FD05-1211C` are intentionally retained. Testers have no database access or delete function, and the test rules require leaving records in place. |

The [decision record](round-3-acceptance-decision.md) preserves the 12 Dec 2026 tester message forwarded by the user. The local Round 3 report copy predates the decision and retains its blank decision form as a historical execution artifact; the message also references an updated remote report section 12.1. Its 21 screenshot links now point to the committed [`screenshot/round-3/`](screenshot/round-3/) files. The remote report and granular CI job logs were not independently fetched in this review.

## Run provenance and summary

The [Round 3 R2 report](https://objects.guntxjakka.me/eventcheck-uat/EventCheck_UAT_Round3_2026-12-11.md) records scripted UI/API execution on 11 Dec 2026, 16:42–17:17 ICT, token `FD05-1211C`, with headless Chromium 159 on Ubuntu. It identifies deployed SHA `c6c86bb626ade6ae1e977e4903841b159d3a28bf`, revision `eventcheck-00019-tfk`, and image digest `sha256:b63e9530fdeb8089be2fc4956e922eb32b1fb8c91dc8f9c98e782989efdf7b7c`. The report cites [CI and deployment run 48743298053](https://github.com/Ttime52/EventCheck/actions/runs/48743298053) and successful `ci / test-and-docker` and `deploy-and-smoke-test` jobs. The tester lacked permission to read the live Cloud Run traffic configuration. The CI/deployment claims were not freshly verified by this QA review.

The local report's **tester name field is blank** because it predates the named decision above. A Team 47 student supplied synthetic credentials privately; a Playwright script clicked the UI, and the report says the student did not watch each step live. The [Round 1/2 ledger](execution-records.md) remains historical.

| Case | Round 2 | Round 3 actual result, as reported | Status |
|---|---|---|---|
| UAT-01 | PARTIAL | E1 capacity 3; role logout/login; registration `71c8afcc` in refreshed participant/owner views, remaining 2, no public participant data. | PASS |
| UAT-02 | PARTIAL | Duplicate 409 `REGISTRATION_DUPLICATE`; refreshed views retain original ACTIVE `9a3bd30a` and count 1. | PASS |
| UAT-03 | PASS | Capacity-one E3: B sees Full and gets 409 `EVENT_FULL`; only A registered. | PASS |
| UAT-04 | PASS | Anonymous protected calls 401, Participant organizer calls 403, post-logout `/me` 401. | PASS |
| UAT-05 | PASS | Concurrent separate Organizer B context gets 404 for A's E1 detail, registrations, summary and edit; A's row unchanged. | PASS |
| UAT-06 | PARTIAL | Equal times 422; correcting End clears error; capacity zero blocked in UI and separately by API 422; valid E6 published and remains sole matching event after reload. | PASS |
| UAT-07 | PARTIAL | Registration `71c8afcc` retained ID, ACTIVE status and exact `registeredAt` after both roles logged out/in and refreshed. No restart was performed. | PASS for planned login/refresh checks |
| UAT-08 | PASS | Four roles verified; wrong password 401 `INVALID_CREDENTIALS`; logout revokes access. | PASS |
| UAT-FD-09 | PARTIAL | Both roles expired after 964–965 s idle; 871 s control still 200; second 960 s expiry cleared cookie. Exact 15:00 and 8 h unobserved. | **PARTIAL** |
| UAT-FD-10 | PARTIAL | Safe edit persisted; before-deadline registration 201; after-deadline 409 `REGISTRATION_CLOSED` with no B row/capacity change; unsafe edits 409/422. Exact instant unobserved. | **PARTIAL** |
| UAT-FD-11 | PARTIAL | Cancel, repeat with same `cancelledAt`, release place, re-register with new ID; refreshed personal/owner history retains both rows. | PASS |
| UAT-FD-12 | PARTIAL | Other-user 404, after-start 409 `CANCELLATION_CLOSED`, checked-in 409 `REGISTRATION_CHECKED_IN`; ACTIVE row/attendance retained. Exact start unobserved. | **PARTIAL** |
| UAT-FD-13 | PARTIAL | Before-window 409, Participant 403, non-owner 404; first owner check-in 201, duplicate 409 `ATTENDANCE_ALREADY_EXISTS`; reread retains **same ID, actor and `checkedInAt`**. Exact window edges unobserved; CANCELLED fixture not repeated this round. | **PARTIAL** |
| UAT-FD-14 | PASS | E-CI summary after check-in/rejections: ACTIVE 2, checked-in 1, not checked-in 1, remaining 1, UI rate 50.0% after reload. | PASS |
| UAT-FD-15 | PASS | Owner aggregate visible, non-owner 404, Participant 403. Anonymous 401 comes from Round 1; not repeated this round. | PASS |

**Totals: 15 attempted, 11 PASS, 4 PARTIAL, 0 FAIL, 0 wholly BLOCKED, 0 NOT RUN.** The Round 3 report records zero new defects. The supplied `run.log.txt` corroborates timed FD-10/12/13/14 API results and state rereads; `gaps.log` and `fd09.log` were not attached locally. Do not turn a PARTIAL into PASS solely from automated evidence.

## Four PARTIAL cases: retest procedure and actual-result record

The rows below record **tester-reported results**, not a new QA execution. Follow the [synthetic-account handoff](tester-handoff.md) and [Issue #116 focused package](issue-116-retest-package.md). For any new independent run, append a row with named tester, ICT timestamp, tested SHA/revision, synthetic IDs, request/result and before/after state, and evidence URL; retain the Round 3 row. Use an owner-approved isolated fixture for exact instants.

| Case | Round 3 actual and evidence | Remaining exact-boundary check | Disposition |
|---|---|---|---|
| FD-09 | Participant B and Organizer B protected requests 401 after 965/964 s idle; both login screens shown. Participant B 871 s control 200. Second 960 s run recorded cleared cookie and empty jar. [FD-09 log](https://objects.guntxjakka.me/eventcheck-uat/logs/fd09.log), screenshots below. | Just before 15:00 allowed; at 15:00 and at 8 h absolute denied for both roles in injected-clock CI. | PARTIAL |
| FD-10 | E-DL safe edit PATCH 200 after reload; before deadline 201; after deadline 409, no B row, one remaining; unsafe capacity edits 409/422 and original capacity retained. [run.log](https://objects.guntxjakka.me/eventcheck-uat/logs/run.log). | 1 ms before deadline allowed; exact/after denied with no row in injected-clock CI. | PARTIAL |
| FD-12 | After-start 409, checked-in 409, other-user 404; API rereads retain ACTIVE/null `cancelledAt` and attendance. [run.log](https://objects.guntxjakka.me/eventcheck-uat/logs/run.log). | 1 ms before start allowed; exact start denied with unchanged row/availability in injected-clock CI. | PARTIAL |
| FD-13 | First owner check-in 201 at 16:57:51 ICT; duplicate 409; reread retains ID `8c40a367`, Organizer A actor and `2026-12-11T09:57:51.432Z`, field by field. [run.log](https://objects.guntxjakka.me/eventcheck-uat/logs/run.log). | Before start denied, exact start allowed, 1 ms before end allowed, exact end denied in injected-clock CI. Confirm prior CANCELLED-registration result if acceptor requires a new run. | PARTIAL |

The user-facing results are supported by API/UI reads, not direct database queries. Do not claim a controlled restart or live Cloud Run revision query. No Production clock change, destructive test, data correction, rollback, restore or authenticated HTTP smoke is assigned to QA. Coordinate any further Production user-facing retest with the responsible team.

## Injected-clock automated evidence

The Round 3 report cites successful `ci / test-and-docker` in [run 48743298053](https://github.com/Ttime52/EventCheck/actions/runs/48743298053) on `c6c86bb`. Granular job logs could not be accessed here. These assertions exist at the local documentation baseline; match the test source and successful suite log to the deployed SHA before using CI to close a boundary evidence request. Earlier [PR #116 candidate run 48612747869](https://github.com/Ttime52/EventCheck/actions/runs/48612747869) is distinct from the Round 3 deployment.

| Boundary | Automated assertion location | Review state |
|---|---|---|
| FD-09 | `server/src/l7-auth.integration.test.ts` TEST-L7-01-01/02/03/05: 14:59.999 accepted; 15:00, 15:00.001 and 8 h denied | Overall job success reported; granular log not reviewed |
| FD-10 | `server/src/f05.integration.test.ts` TEST-F05-09: before deadline accepted; exact/after denied with zero new rows | Same |
| FD-12 | `server/src/f06.integration.test.ts` TEST-F06-03: 1 ms before start accepted; exact/after denied with original row and availability | Same |
| FD-13 | `server/src/f07.integration.test.ts` TEST-F07-02/09: before start/at end denied; during window, 1 ms before end and exact start accepted | Same |

The Team 47 tester accepted the automated exact-edge evidence as a condition on 12 Dec 2026. It does not rewrite the four independent tester statuses, which remain PARTIAL.

## Evidence index and defect control

The user reported 25 R2 objects under `eventcheck-uat/`: one report, three logs and 21 screenshots. The attached ZIP independently lists all 21 screenshot filenames. The repository contains a [local report copy](EventCheck_UAT_Round3_2026-12-11.md) with its screenshot references adjusted for the repository layout, [local run log](run.log.txt), and [21 local screenshots](screenshot/round-3/). The previously recorded source hash no longer applies to the path-adjusted report; the run log was not changed by this correction. Remote availability and the other two log contents could not be fetched from this environment.

| Evidence | Link | Scope |
|---|---|---|
| Round 3 R2 report | [EventCheck_UAT_Round3_2026-12-11.md](https://objects.guntxjakka.me/eventcheck-uat/EventCheck_UAT_Round3_2026-12-11.md) | Full fixtures, actuals, statuses and limits |
| Timed run log | [logs/run.log](https://objects.guntxjakka.me/eventcheck-uat/logs/run.log) | FD-10/12/13/14 request, response and API rereads |
| Gap log | [logs/gaps.log](https://objects.guntxjakka.me/eventcheck-uat/logs/gaps.log) | UAT-01–08, FD-11/15 per report; local review pending |
| FD-09 log | [logs/fd09.log](https://objects.guntxjakka.me/eventcheck-uat/logs/fd09.log) | Idle/cookie evidence per report; local review pending |
| FD-09 screenshots | [Participant B](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-09_partB_idle_expired_login.png), [Organizer B](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-09_orgB_idle_expired_login.png) | Login screen only; timings/status from log/report |
| FD-10 screenshots | [saved settings](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-10a_settings_after_reload.png), [before deadline](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-10b_partA_detail_before_deadline.png), [after deadline](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-10c_partB_detail_after_deadline.png) | Visible settings/availability |
| FD-12/13/14 screenshots | [checked-in participant](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-12b_partA_my_registrations_checked_in.png), [before check-in](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-13_registrations_before_checkin.png), [after/summary](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-13_FD-14_checkin_summary_after_reload.png) | Visible registration/attendance/summary |
| UAT-01 screenshots (4) | [zero registrations](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-01_owner_zero_registrations.png), [two remaining](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-01_partA_registered_2_remaining.png), [participant list](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-01_partA_my_registrations.png), [owner after relogin](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-01_UAT-07_owner_list_after_relogin.png) | E1 journey; last image also supports UAT-07 |
| UAT-02/03 screenshots (2) | [duplicate owner view](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-02_owner_after_duplicate.png), [full event](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-03_partB_full.png) | Duplicate and full-capacity UI |
| UAT-06 screenshots (3) | [equal-time error](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-06_equal_times_error.png), [cleared error/capacity zero](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-06_capacity0_blocked_error_cleared.png), [corrected publication](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-06_corrected_published.png) | Form validation and publication UI |
| UAT-07/08 screenshots (2) | [participant after relogin](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-07_partA_after_relogin_refresh.png), [invalid credentials](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_UAT-08_invalid_credentials.png) | Persistence UI and login error |
| FD-11 screenshots (2) | [owner history](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-11_owner_history_after_refresh.png), [participant history](https://objects.guntxjakka.me/eventcheck-uat/screenshots/R3_FD-11_partA_history_after_refresh.png) | Refreshed cancellation and active history |
| CI/deploy | [Round 3 run 48743298053](https://github.com/Ttime52/EventCheck/actions/runs/48743298053), [PR #116 run 48612747869](https://github.com/Ttime52/EventCheck/actions/runs/48612747869) | Exact Round 3 SHA reported; earlier PR candidate separate |

The [defect register](defect-register.md) preserves OBS-03/04/07 historical fixes and closure rules. Round 3 UAT-06 adds an OBS-03 targeted pass and full-case PASS. The report records **zero new application defects**. OBS-R3-01 through OBS-R3-06 are unclassified observations in the source report, including prior-revision data still readable after deploy (supports cross-revision persistence, not a controlled restart). Do not close the historical release identity or handoff findings without owner disposition. Any confirmed defect needs severity, owner/issue, original evidence, fix SHA/deployment, and a separate named passing independent retest before closure.

| Finding | Severity / owner | Fix and closure evidence | Current QA state |
|---|---|---|---|
| OBS-03 / [#65](https://github.com/Ttime52/EventCheck/issues/65), stale validation error | Low; historical owner `@KwanchanokThungsuk` | PR #68 / `6a8d104`; Lab 6 retest, Round 1 targeted result, and Round 3 UAT-06 API/UI retest and corrected publication | Targeted and full-case PASS reported; tracker closure and authorized final acceptance not freshly verified |
| OBS-04 / [#66](https://github.com/Ttime52/EventCheck/issues/66), singular place label | Low; historical owner `@Ttime52` | PR #69 / `e734e95`; Lab 6 and Round 1 targeted PASS | No new Round 3 defect; tracker closure not freshly verified |
| OBS-07 / [#67](https://github.com/Ttime52/EventCheck/issues/67), duplicate demo names | N/A, test-data configuration; historical owner `@Ttime52` | PR #70 guarded utility; historical initial FAIL and independent rerun PASS; Round 3 report identifies four distinct names | No application defect classification; account handoff disposition pending |
| OBS-01/02, demo labels and identifier handoff | N/A pending classification; handoff owner unassigned | Original evidence incomplete; Round 3 still shows Production Demo display names | Open handoff verification |
| OBS-05 / OBS-R3-03, ended Event discoverability | N/A pending Product Owner scope decision | Prior observation and Round 3 recurrence; no approved fix | Scope disposition pending; no defect retest assigned |
| OBS-06 / OBS-R3-06, release identity | N/A pending classification; FD-09 release owner | Round 3 deploy log reports SHA/revision/digest; no live service/traffic query or version endpoint | Accepted for this release with the version scope and verification limit stated above |
| OBS-R3-01/02/04/05, API field meaning, stale list, cross-revision readability, unchanged save | N/A, observations; Product Team to classify if needed | Round 3 report §7; no fix or closure claimed | Observation review pending |

## Acceptance decision and Production retest

The Team 47 tester's decision and conditions are recorded above. Any separate Product Team or course authority sign-off is outside the supplied decision.

| Decision field | Current record |
|---|---|
| Independent tester name and role | Jakkaphat Chalermphanaphan, CPE334 Team 47 |
| Decision authority in supplied record | Team 47 tester; separate Product Team/course approval not stated |
| Acceptance decision and four PARTIAL dispositions | **ACCEPT WITH CONDITIONS**; FD-09/10/12/13 remain PARTIAL, exact edges accepted through CI |
| Acceptance timestamp and evidence | 12 Dec 2026, 15:04 ICT; tester handoff message and linked Round 3/CI evidence |
| Additional Production retesting required? | None for `c6c86bb` / `eventcheck-00019-tfk`; new deployment requires regression run and retest |
| Test data cleanup | None; synthetic data retained as required |

Do not mark the four PARTIAL cases PASS or extend this decision to a later deployment.
