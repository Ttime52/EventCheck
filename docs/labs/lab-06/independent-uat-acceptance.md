# Independent UAT acceptance record

This record transcribes the decision supplied by Sec01-Team047. It is not a Product Team approval and has not been signed by EventCheck on the tester's behalf.

| Field | Recorded decision |
|---|---|
| Decision | **Accepted** |
| Scope | EventCheck Sprint 1 only |
| Rationale | The source report states OBS-03, OBS-04, OBS-07 (on rerun), UAT-05, and UAT-07 passed in the 28 November retest with recorded Event IDs, Registration IDs, and evidence. It records no release-blocking defect as open. |
| Independent tester | Noppawit Tanmanee, Sec01-Team047 |
| Original independent execution tester | Jakkaphat, Sec01-Team047 |
| Decision time | 28 November 2026, 20:16 ICT (UTC+7) |
| Accepted commit SHA | `12f30b725ce290839a4321b67a04a56a89111f71` |
| Accepted Cloud Run revision as recorded by tester | `eventcheck-00013-kmb` |
| Additional confirmation | Jakkaphat to confirm; pending in source report. |

## Tester-recorded rationale

> OBS-03 (Event Creation error clearing), OBS-04 (`1 PLACE` pluralization), OBS-07 (distinct Participant display names), UAT-05 (cross-organizer restriction) and UAT-07 (registration persistence across a new revision) all passed in the retest of 28 Nov 2026, each with recorded Event IDs, Registration IDs and screenshots (Sections B and C). The build is tied to commit `12f30b7` through the Product Team's deploy run #46130827323, which includes the fixes from PRs #68–#70. Evidence was collected on `eventcheck-00013-kmb` and, for checks after 18:07 ICT, on `00013` or the later `00014` (Section A). No release-blocking defect is open.

## Conditions and known limitations preserved

The source report's Conditions and known limitations says: “OBS-07 failed on its first check (Participant A still displayed `Production Demo Participant`). The name was updated by Vera Intharathang at 18:33 ICT on 28 Nov 2026 and the rerun at 19:45 ICT passed. Both rows are kept in Section B.” This is retained as the independent team's wording.

Product Team-supplied DEP-01 records revision `eventcheck-00014-4l9` creation at `2026-11-28T11:32:38.840796Z` (18:32:38.840796 ICT) and image digest `sha256:6b3ce9e3cf8d6406bb5319b451ae546b0723ac49b4abe5bb4123c1004086cb7c`. This digest matches the independent report's recorded platform digest for 00013, supporting that both revisions used the same container image. The 18:23 ICT Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4` therefore predates 00014 creation; the report's later observation records the same ID, ACTIVE status and timestamp after the revision change. DEP-02 shows 00014 as latest-ready and at 100% traffic at an observation time not shown in the screenshot. The exact traffic-switch time and full configuration difference remain unknown. The accepted revision remains 00013 as recorded by the tester; 00014 is not automatically covered. See the [proposed reconciliation amendment](independent-uat-reconciliation-amendment.md), which asks Sec01-Team047 to decide explicitly whether to extend its acceptance.

The independent tester's result rows, evidence references, and historical cleanup note are in the [repository-safe redacted report derivative](evidence/independent-uat-retest/source/sec01-team047-uat-retest-results-redacted.md); the unchanged original remains in the supplied Lab 6 source folder. The source report says synthetic records were retained and no reset was performed; no separate operator confirmation is available. The records remain retained for auditability, reproducibility, historical persistence evidence and possible follow-up. No destructive cleanup is authorized or performed in this documentation update. No second tester sign-off is fabricated.
