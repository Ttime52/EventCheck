# Sprint 1 defect resolution summary

This is the EventCheck Product Team's record of received findings and corrections. It is distinct from Sec01-Team047's independent observations and acceptance in [the retest record](independent-uat-retest.md).

## Resolution matrix

| Finding | Requirement / AC | Issue / disposition | Regression and implementation evidence | Review / CI / release | Independent result | Product Team resolution |
|---|---|---|---|---|---|---|
| OBS-03 / UAT-06 | F-02 AC-F02-14; supporting AC-F02-04 and AC-F02-05 | #65; Accepted Minor Defect; Fix | RED: corrected End Time leaves stale time/form error and `aria-invalid`; GREEN: four focused UI tests pass after the correction. See [OBS-03 evidence](evidence/obs-03/README.md). Capacity 0 was blocked by browser-native validation in the independent retest, so server-side capacity-zero rejection was not exercised there. | Fix `6a8d10431161d5a92c749a7937f5afaa85099991`; PR #68 merged to staging as `1d03b52c5a5bedb92af257133b447b87b565a9db`; CI run `46044895856` is recorded in repository evidence. Release commit includes this merge. Live CI/issue state not freshly queried. | PASS; E-01–E-03 and E-26. Raw `endAt` wording is an observation, not a new accepted defect. | **Fixed and independently retested**, subject to release metadata qualifications in [release traceability](release-traceability.md). |
| OBS-04 / UAT-01 | F-03 AC-F03-02 and AC-F03-03 | #66; Accepted Cosmetic Minor Defect; Fix | RED: singular case failed; GREEN: four focused UI tests pass. Existing F-03/backend tests and CI evidence are recorded in [OBS-04 evidence](evidence/obs-04/README.md). Do not treat local synthetic-fixture UI screenshots as deployed UAT evidence. | Fix `e734e950cc39fbd1f30d914a5e1ed569e1b9bc4a`; PR #69 merged to staging as `7fb3620f2288b4062ccffa88c262bee42207dab5`; CI run `46110592948` is recorded in repository evidence. Live issue/PR status not freshly queried. | PASS; E-04–E-08. Tester observed `1 PLACE`, `5 PLACES`, and `FULL`, zero remaining, disabled Register button. No extra API attempt was made; that behavior is not claimed as independently verified. | **Fixed and independently retested** for the visible behavior. Backend rejection remains supported by existing automated evidence, not an independent API attempt. |
| OBS-07 / UAT-03 | Test-account configuration / handoff; no application AC violation confirmed | #67; Not Defect — Test Data Configuration Issue; Minor user-impact only | No defect RED/GREEN suite is claimed. PR #70 adds a guarded display-name maintenance utility and mocked safety tests; these establish code behavior only, not that the deployed data changed. See [OBS-07 evidence](evidence/obs-07/README.md). | PR #70 merged to staging in `f8e3858`; its source revision is `58634dc`. Reported CI run `46123256028` is in the tester report but was not freshly verified in this pass. | Initial FAIL: A had the generic name while B was corrected (E-13, E-19–E-21). After the reported 18:33 ICT correction by Vera Intharathang, rerun PASS at ~19:45 ICT for distinct names and preserved registrations (E-22–E-24). | **Fixed and independently retested on rerun**, with initial failure preserved. The actual DB command and the database operation were not independently inspected/executed by the tester; the UI and record comparisons are the independent evidence. |

## Other UAT cases completed in the retest

| Case | Independent result | Product Team interpretation |
|---|---|---|
| UAT-05 cross-organizer authorization | PASS, E-09–E-12; same-origin API response recorded as HTTP 404 `EVENT_NOT_FOUND`, with no protected registration/participant/owner data | Owner list unchanged. The API response is textual evidence in the source report; no screenshot of that response is claimed. |
| UAT-07 persistence | PASS as reported, E-14–E-18, E-25, E-27 | Existing registration `afefa592-22f7-4b91-ba43-e952072a018e` predates the listed later revisions and remained present. For newer registration `55a08be7-b01b-42b1-83db-d5ebb14622f4`, whether it predates revision 00014 is unknown. Exact revision 00014 metadata and written no-reset confirmation remain outstanding. |

## Full correction chain and limits

The accepted-defect trace is: finding → contract/AC → Issue → accepted classification and severity → RED evidence → fix → GREEN and existing regression evidence → peer review → CI → release → deployment → independent retest. The individual rows link to evidence and release records where present. Deployment and cloud claims remain attributed to the supplied report/screenshots unless locally verifiable; this review did not access GCP or GitHub APIs.

OBS-07 does not have a fabricated automated RED/GREEN record. Its resolution is an operational test-data correction followed by a failed initial independent check and a successful independent rerun. The tester did not execute the maintenance command. No production account or unrelated record was intentionally changed as part of this documentation work.

## Issue tracker state

The independent report's opening does **not** state that Issues #65–#67 are closed. It records an OBS-07 correction as “still unconfirmed”; its OBS-07 execution rows label the first observation `#67 (reopen; see Section D)` and the rerun `#67 (fixed)`. Those are source-report references, not authoritative GitHub issue states. The report records OBS-03/04 fixes and final retest outcomes separately. GitHub API access was unavailable during this documentation pass, so the current states of Issues #65–#67, PRs #68–#70/#79, reviews, and workflow runs remain **UNVERIFIED**. Local Git history verifies the PR merge commits and release merge commit, but not current GitHub tracker state. See the [synchronized Sprint 1 triage register](../../uat/sprint-1/defect-triage.md).

## Sprint 1 UAT synchronization

The [defect-triage register](../../uat/sprint-1/defect-triage.md), [execution-results template](../../uat/sprint-1/uat-execution-results.md), [UAT handoff](../../uat/sprint-1/uat-handoff.md), and [retest handoff/results templates](../../uat/sprint-1/retest/) now point to the canonical completed retest record. Historical `NOT RUN` template rows remain unchanged because the original `EventCheck_UAT1_Note.md` was not supplied; the aggregate 6 PASS / 2 BLOCKED is not used to infer individual original case outcomes.
