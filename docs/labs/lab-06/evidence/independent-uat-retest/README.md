# Sec01-Team047 independent retest evidence index

Run `T47-20261128-01`; tester Noppawit Tanmanee; 28 Nov 2026 ICT (UTC+7). Original independent evidence count: **27 E-series screenshot items**. E-01–E-20 and E-22–E-26 are byte-identical copies (25 files); E-21 and E-27 are labeled privacy-redacted derivatives. Two later Product Team deployment screenshots are separately indexed as DEP-01/DEP-02 and are not part of the original 27. Report references to exact time/revision are retained as written; where it says `00013 or 00014`, no narrower attribution is inferred unless the new evidence provides chronology.

**Availability and privacy:** E-01–E-20 and E-22–E-26 (25 files) are archived byte-identically from the supplied folder; E-21 and E-27 are clearly labeled redacted derivatives. The original E-21/E-27 remain unchanged in the supplied evidence folder. The derivatives mask Cloud billing/account context while retaining relevant synthetic test-account and revision details. DEP-01/DEP-02 are separate Product Team-supplied Cloud Shell captures in [deployment evidence](../deployment/README.md), stored only as clearly labeled derivatives; their supplied originals remain unchanged outside the repository. The tester-authored source report is also preserved unchanged at `/Users/dinoden/CPE334/Lab6/uat-retest-results-filled.md`; the repository contains a labeled derivative with the student ID removed. No credentials or secret values are visible in the reviewed captures. DEP-01 shows a Secret Manager reference name, not its value. The UAT-05 HTTP 404 is text in the report and has no screenshot. The original run report `EventCheck_UAT1_Note.md` was not found; aggregate 6 PASS / 2 BLOCKED is known only from the completed retest report.

| ID | Case | Description / reported actual | Tester / time | Reported tested version | Archived evidence |
|---|---|---|---|---|---|
| E-01 | OBS-03 | Equal Start/End time error and form message | Noppawit; ~18:00 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-01-OBS03-equal-time-error.jpg) |
| E-02 | OBS-03 | Corrected time, Capacity 0; old time error cleared; native browser validation | Noppawit; ~18:00 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-02-OBS03-corrected-time-capacity0.jpg) |
| E-03 | OBS-03 | My Events shows no invalid Event | Noppawit; ~18:00 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-03-OBS03-my-events-no-invalid-event.jpg) |
| E-04 | OBS-04 | ONE Event published, ID shown | Noppawit; ~18:02–18:06 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-04-OBS04-ONE-published.jpg) |
| E-05 | OBS-04 | Participant A registration details | Noppawit; ~18:02–18:06 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-05-OBS04-participantA-registration.jpg) |
| E-06 | OBS-04 | ONE shows `1 PLACE`, 1 remaining | Noppawit; ~18:02–18:06 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-06-OBS04-ONE-1-place.jpg) |
| E-07 | OBS-04 | MANY shows `5 PLACES`, 5 remaining | Noppawit; ~18:02–18:06 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-07-OBS04-MANY-5-places.jpg) |
| E-08 | OBS-04 | Last place taken; Full/zero and disabled Register | Noppawit; ~18:02–18:06 ICT | 00013 / `12f30b7` | [JPG](screenshots/E-08-OBS04-participantB-last-place-full.jpg) |
| E-09 | UAT-05 | Owner fixture Event details | Noppawit; ~18:07–18:12 ICT | 00013 or 00014 | [JPG](screenshots/E-09-UAT05-fixture-owner-details.jpg) |
| E-10 | UAT-05 | Owner registration list before request | Noppawit; ~18:07–18:12 ICT | 00013 or 00014 | [JPG](screenshots/E-10-UAT05-owner-list-before.jpg) |
| E-11 | UAT-05 | Organizer B's My Events is empty | Noppawit; ~18:07–18:12 ICT | 00013 or 00014 | [JPG](screenshots/E-11-UAT05-organizerB-my-events-empty.jpg) |
| E-12 | UAT-05 | Owner registration list unchanged after request | Noppawit; ~18:07–18:12 ICT | 00013 or 00014 | [JPG](screenshots/E-12-UAT05-owner-list-after.jpg) |
| E-13 | OBS-07 | Initial owner list shows both Participants | Noppawit; ~18:26 ICT | 00013 or 00014 | [JPG](screenshots/E-13-OBS07-ONE-registrations-both-participants.jpg) |
| E-14 | UAT-07 | Persistent-registration Event published | Noppawit; ~18:20–18:26 ICT | 00013 or 00014 | [JPG](screenshots/E-14-UAT07-event-published.jpg) |
| E-15 | UAT-07 | Initial Registration details | Noppawit; ~18:23 ICT | 00013 or 00014 | [JPG](screenshots/E-15-UAT07-step1-registration-details.jpg) |
| E-16 | UAT-07 | Logout returns to Login form | Noppawit; ~18:20–18:26 ICT | 00013 or 00014 | [JPG](screenshots/E-16-UAT07-step2-logged-out.jpg) |
| E-17 | UAT-07 | Same registration after new login | Noppawit; ~18:20–18:26 ICT | 00013 or 00014 | [JPG](screenshots/E-17-UAT07-step3-after-new-login.jpg) |
| E-18 | UAT-07 | Same registration after refresh | Noppawit; ~18:20–18:26 ICT | 00013 or 00014 | [JPG](screenshots/E-18-UAT07-step4-after-refresh.jpg) |
| E-19 | OBS-07 | Initial Participant A generic display name | Noppawit; ~18:26–18:27 ICT | 00013 or 00014 | [JPG](screenshots/E-19-OBS07-retest-participantA-name.jpg) |
| E-20 | OBS-07 | Participant B display name is B | Noppawit; ~18:26–18:27 ICT | 00013 or 00014 | [JPG](screenshots/E-20-OBS07-retest-participantB-name.jpg) |
| E-21 | OBS-07 | Product Team query result shows A generic, B corrected; Cloud billing banner masked | Product Team screenshot; time not shown | UAT DB, reported | [Redacted JPG derivative](screenshots/E-21-OBS07-product-team-db-query-result-REDACTED.jpg) |
| E-22 | OBS-07 rerun | Participant A displays expected A name | Noppawit; ~19:45 ICT | 00013 or 00014 | [JPG](screenshots/E-22-OBS07-rerun-participantA-name-fixed.jpg) |
| E-23 | OBS-07 rerun | Participant B continues to display expected B name | Noppawit; ~19:46 ICT | 00013 or 00014 | [JPG](screenshots/E-23-OBS07-rerun-participantB-name.jpg) |
| E-24 | OBS-07 rerun | Owner list shows distinct names and IDs | Noppawit; ~19:46–19:50 ICT | 00013 or 00014 | [JPG](screenshots/E-24-OBS07-rerun-owner-list-names-and-ids.jpg) |
| E-25 | UAT-07 | Login/registrations after revision change | Noppawit; ~20:09 ICT | 00014 reported serving | [JPG](screenshots/E-25-UAT07-post-restart-participantA-login.jpg) |
| E-26 | OBS-03 recheck | Error clears after correction on later revision | Noppawit; ~20:09 ICT | 00014 reported serving | [JPG](screenshots/E-26-OBS03-recheck-after-00014.jpg) |
| E-27 | UAT-07 / deployment | Product Team revision history; 00014 reported at 100%; billing banner and deployer email masked in derivative | Product Team screenshot; ~20:11 ICT | Revision view, not app version | [Redacted JPG derivative](screenshots/E-27-product-team-revision-history-00014-REDACTED.jpg) |

## Separate Product Team deployment evidence

DEP-01 and DEP-02 are not tester evidence and do not change E-series results or acceptance scope. Product Team captures add a 00014 creation timestamp and matching image digest, plus latest-ready/100% traffic metadata. Their redacted derivatives and evidence qualifications are recorded in [deployment evidence](../deployment/README.md). See the [proposed independent report reconciliation](../../independent-uat-reconciliation-amendment.md) for the question to Sec01-Team047 about whether its acceptance extends to 00014.

## Preserved tester source

[Repository-safe report derivative](source/sec01-team047-uat-retest-results-redacted.md) (student ID redacted). The unchanged original remains in the supplied Lab 6 folder. Its opening status, OBS-07 historical failure/fixed wording, deployment-version scope, and cleanup wording have internal inconsistencies; see [the discrepancy record](../../independent-uat-retest.md#source-report-discrepancies-preserved). The derivative changes only the personal identifier, provenance notice, and filenames for the redacted E-21/E-27 screenshot copies; it does not change test observations or results.
