# Sec01-Team047 independent UAT retest

**Run:** `T47-20261128-01` · **Team:** Sec01-Team047 · **Execution date:** 28 November 2026, ICT (UTC+7) · **Retester:** Noppawit Tanmanee.

The tester-authored report and original screenshots remain unchanged in the supplied Lab 6 source folder. The repository contains a [clearly labeled report derivative](evidence/independent-uat-retest/source/sec01-team047-uat-retest-results-redacted.md) with the unnecessary student ID removed, plus 26 unchanged screenshots and a clearly labeled E-27 derivative with the personal billing/account details masked. The [evidence index](evidence/independent-uat-retest/README.md) explains provenance and redactions.

## Historical original execution

The report records original Run ID `20261126-JAKKA`, executed 26–27 November 2026 against reported commit `3821443a9414950185650b029ef1a88f93e5a1d9`, with **6 PASS and 2 BLOCKED**. UAT-05 and UAT-07 restart were the blocked cases. The original report `EventCheck_UAT1_Note.md` was referenced but not present in the supplied Lab 6 folder. This historical count is retained as reported; the five retest items below are not represented as five newly run cases of the original suite.

## Final retest outcomes

| Finding / case | Expected and observed result | Final status | Evidence | Time and release attribution |
|---|---|---|---|---|
| OBS-03 / UAT-06 | Equal Start/End produced the time error and no Event. After End Time was corrected, the time error and invalid state cleared. Capacity 0 was blocked by native browser validation; no Event appeared in My Events. Server-side capacity-0 rejection was **not** tested. Raw `endAt` wording was noted, not filed as a new defect. | **PASS** | E-01, E-02, E-03; E-26 recheck | ~18:00 ICT on `eventcheck-00013-kmb` / commit `12f30b7`; E-26 at ~20:09 on reported revision 00014. |
| OBS-04 / UAT-01 | ONE had capacity 2; after Participant A registered, UI showed `1 PLACE` and 1 remaining. MANY showed `5 PLACES` and 5 remaining. Participant B took the last place; UI showed zero remaining, `FULL`/Full, and disabled Register. No extra API attempt was made. | **PASS** | E-04–E-08 | ~18:02–18:06 ICT; report attributes to `eventcheck-00013-kmb` / commit `12f30b7`. |
| OBS-07 / UAT-03, initial | Participant A still displayed `Production Demo Participant` instead of the expected A label; Participant B displayed the expected B label. Product Team query evidence E-21 also showed A's generic name. Existing registration IDs/status/times were present. | **FAIL (historical, preserved)** | E-13, E-19, E-20, E-21 | ~18:26–18:27 ICT, before reported correction. |
| OBS-07 / UAT-03, rerun | After the Product Team reported A's update at 18:33 ICT, both logins displayed distinct expected names. The owner view showed both IDs/names and the same Registration IDs and times. A's nine registrations remained ACTIVE per the tester report. | **PASS (final)** | E-22–E-24 | ~19:45–19:50 ICT; report says checks could be on revision 00013 or 00014. |
| UAT-05 cross-organizer restriction | Organizer A saw its Event and one registration before/after. Distinct Organizer B did not see A's Event and the same-origin API returned HTTP 404, `EVENT_NOT_FOUND`, without protected data. | **PASS** | E-09–E-12; API response is text in source report, no screenshot claimed | ~18:07–18:12 ICT; report does not establish one exact revision for all later checks. |
| UAT-07 persistence | Logout/login/refresh showed the same new Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4`, Event, ACTIVE status, and timestamp. After the later revision change, older Registration `afefa592-22f7-4b91-ba43-e952072a018e` (from 26 Nov) remained available; Organizer views showed both records. | **PASS as reported, qualified** | E-14–E-18, E-25, E-27 | Steps 1–4 ~18:20–18:26; later checks ~20:09–20:15 ICT. Serving revision reported as 00013 or 00014. |

### Retest summary

The tester reports five final PASS items, zero current FAIL, zero BLOCKED, and zero NOT RUN. The five items are OBS-03, OBS-04, OBS-07 (final rerun), UAT-05, and UAT-07. OBS-07's earlier FAIL remains part of the record, not a current final failure. The task's stated five-item total follows the report's case grouping; the report contains a separate initial-failure row and rerun row for OBS-07.

## UAT-07 and OBS-07 qualifications

- The older registration `afefa592-22f7-4b91-ba43-e952072a018e` supports persistence across the reported subsequent Cloud Run revisions. The newer `55a08be7-b01b-42b1-83db-d5ebb14622f4` was created at 18:23 ICT; whether this predates revision 00014 is unknown.
- Revision 00014 was reported at 100% traffic and the app remained available. Its exact creation time, image digest, settings change, and written confirmation that the database was not reset were not supplied. The surviving 26 Nov registration is evidence that its history remained, not proof of a particular restart procedure.
- The tester did not run a database command or maintenance script. The reported Participant A data update was performed by Vera Intharathang at 18:33 ICT; the tester independently observed the resulting UI and registration view on rerun.

## Source-report discrepancies preserved

The archived independent report is not edited. Its contradictory passages are recorded here so they are not silently propagated as a single fact:

1. The opening status says the OBS-07 database correction is “still unconfirmed,” while Section B records the correction, a successful rerun, and the final decision as Accepted. The final rerun and acceptance are recorded here, with the correction attributed to the report and Product Team statement; separate database-command verification is not claimed.
2. Section D labels OBS-07 “fixed” but its Actual Result describes the earlier generic-name mismatch. Sections B and F contain the later rerun and acceptance. Section D is therefore preserved as the initial-failure description, not the final state.
3. Section A reports the accepted SHA/revision as 12f30b7 / `eventcheck-00013-kmb`, but says some later checks may have run on `eventcheck-00014-4l9`. The acceptance record is reproduced as the tester wrote it; it is not extended automatically to 00014.
4. The cleanup section says the UAT-07 records should remain until the restart check is done, although Section B reports UAT-07 steps 5–7 and the final acceptance. No reset was performed; all four new Events and Registrations listed in the source remain recorded as retained.
5. The report says five final PASS cases while keeping two OBS-07 rows (initial FAIL and rerun PASS). Counts here follow the report's five retest-case grouping and retain both observations.

## Product Team versus independent result

The independent decision is **Accepted** for Sprint 1 and the exact release/revision recorded in the source. Product Team status is tracked separately in [defect resolution](defect-resolution-summary.md). This report alone does not independently verify GitHub review events, Actions logs, GCP service configuration, or revision 00014 metadata.
