# Sec01-Team047 independent UAT retest

**Run:** `T47-20261128-01` · **Team:** Sec01-Team047 · **Execution date:** 28 November 2026, ICT (UTC+7) · **Retester:** Noppawit Tanmanee.

The tester-authored report and original screenshots remain unchanged in the supplied Lab 6 source folder. The repository contains a [clearly labeled report derivative](evidence/independent-uat-retest/source/sec01-team047-uat-retest-results-redacted.md) with the unnecessary student ID removed, plus the original 27 E-series evidence items: 25 byte-identical screenshots and two labeled redacted derivatives (E-21 and E-27). Two additional Product Team Cloud Shell screenshots are separately identified as DEP-01 and DEP-02; they are not part of the E-series count. The [evidence indexes](evidence/independent-uat-retest/README.md) and [proposed report reconciliation](independent-uat-reconciliation-amendment.md) explain provenance and redactions.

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
| UAT-07 persistence | Logout/login/refresh showed the same new Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4`, Event, ACTIVE status, and timestamp. Product Team evidence places revision 00014 creation at 18:32:38.840796 ICT, after the Registration's recorded 18:23 creation. After the reported revision change, the tester observed the same record still present; older Registration `afefa592-22f7-4b91-ba43-e952072a018e` (from 26 Nov) also remained available. Organizer views showed both records. | **PASS as reported, qualified** | E-14–E-18, E-25, E-27; DEP-01/02 are Product Team deployment evidence | Steps 1–4 ~18:20–18:26; later checks ~20:09–20:15 ICT. Exact traffic-switch time and operator confirmation of no reset remain unverified. |

### Retest summary

The tester reports five final PASS items, zero current FAIL, zero BLOCKED, and zero NOT RUN. The five items are OBS-03, OBS-04, OBS-07 (final rerun), UAT-05, and UAT-07. OBS-07's earlier FAIL remains part of the record, not a current final failure. The task's stated five-item total follows the report's case grouping; the report contains a separate initial-failure row and rerun row for OBS-07.

## UAT-07 and OBS-07 qualifications

- Product Team-supplied DEP-01 records revision `eventcheck-00014-4l9` creation at `2026-11-28T11:32:38.840796Z` (18:32:38.840796 ICT), `UAT_RESTART_MARKER=uat07-20261128-retest`, and platform image digest `sha256:6b3ce9e3cf8d6406bb5319b451ae546b0723ac49b4abe5bb4123c1004086cb7c`. The digest matches the 00013 digest recorded in the tester report, supporting same-container-image continuity. DEP-02 shows 00014 as latest-ready and at 100% traffic when observed. These are supplied screenshots, not live GCP queries by Codex.
- Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4` was recorded at 18:23 ICT, before revision 00014's 18:32:38.840796 ICT creation by 9 minutes 38.840796 seconds. The 20:09–20:15 tester observation that the same ID, ACTIVE status, event, and original timestamp remained available supports persistence after the reported revision change. Registration `afefa592-22f7-4b91-ba43-e952072a018e` from 26 Nov remained available as additional evidence.
- This chronology does not prove the exact traffic-switch time. The screenshot's 100% traffic output has no visible capture timestamp, and no complete 00013/00014 configuration diff is available; do not state that the restart marker was the only change. The reason for the banner change from v3 to v2 and a post-deployment smoke-test record also remain unavailable.
- The source report says no database reset was performed, but this remains tester-reported; there is no separate operator confirmation. No restart command or database operation is inferred. Synthetic test records remain retained for auditability, reproducibility, persistence history, and possible follow-up. No destructive cleanup was authorized or performed by this documentation update.
- The tester did not run a database command or maintenance script. The reported Participant A data update was performed by Vera Intharathang at 18:33 ICT; the tester independently observed the resulting UI and registration view on rerun.

See the [proposed independent report reconciliation amendment](independent-uat-reconciliation-amendment.md), which asks Sec01-Team047 whether acceptance should extend to revision 00014. The current acceptance record remains exactly scoped to commit `12f30b7…` / revision `eventcheck-00013-kmb` until they confirm otherwise.

## Source-report discrepancies preserved

The archived independent report is not edited. Its contradictory passages are recorded here so they are not silently propagated as a single fact:

1. The opening status says the OBS-07 database correction is “still unconfirmed,” while Section B records the correction, a successful rerun, and the final decision as Accepted. The final rerun and acceptance are recorded here, with the correction attributed to the report and Product Team statement; separate database-command verification is not claimed.
2. Section D labels OBS-07 “fixed” but its Actual Result describes the earlier generic-name mismatch. Sections B and F contain the later rerun and acceptance. Section D is therefore preserved as the initial-failure description, not the final state.
3. Section A reports the accepted SHA/revision as 12f30b7 / `eventcheck-00013-kmb`, but says some later checks may have run on `eventcheck-00014-4l9`. DEP-01 now places 00014 creation at 18:32:38.840796 ICT, after the UAT-07 18:20–18:26 initial steps; those steps could not have run on 00014. The 20:09–20:15 observations occurred after its creation, but the exact historical traffic-switch time remains unknown. The acceptance record is reproduced as the tester wrote it; it is not extended automatically to 00014.
4. The cleanup section says the UAT-07 records should remain until the restart check is done, although Section B reports UAT-07 steps 5–7 and the final acceptance. The source report says no reset was performed and lists the new records as retained. This remains tester-reported; no separate operator confirmation is available. The records are retained for auditability, reproducibility, persistence history and possible follow-up.
5. The report says five final PASS cases while keeping two OBS-07 rows (initial FAIL and rerun PASS). Counts here follow the report's five retest-case grouping and retain both observations.

## Product Team versus independent result

The independent decision is **Accepted** for Sprint 1 and the exact release/revision recorded in the source. Product Team status is tracked separately in [defect resolution](defect-resolution-summary.md). This report alone does not independently verify GitHub review events, Actions logs, GCP service configuration, or revision 00014 metadata.
