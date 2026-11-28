# CPE334 Lab 6 — EventCheck Sprint 1

This directory consolidates the EventCheck Product Team's Lab 6 Part C defect records and Part D resolution evidence. It is separate from the team's Part B work testing the partner team's application.

## Current independent retest record

Sec01-Team047's run `T47-20261128-01` records **Accepted** for EventCheck Sprint 1 at 20:16 ICT on 28 November 2026. It reports five final PASS outcomes: OBS-03/UAT-06, OBS-04/UAT-01, OBS-07/UAT-03 after a failed first observation and successful rerun, UAT-05, and UAT-07 with deployment qualifications. Noppawit Tanmanee recorded the decision; Jakkaphat's additional confirmation remains pending. The original UAT run is historical and has not been replaced.

The accepted release is recorded by the independent tester as commit `12f30b725ce290839a4321b67a04a56a89111f71`, Cloud Run revision `eventcheck-00013-kmb`. Product Team-supplied Cloud Shell evidence now records revision `eventcheck-00014-4l9`, created at 18:32:38.840796 ICT on 28 Nov, with a matching platform image digest and a UAT restart marker. It also records 00014 as latest ready and at 100% traffic at observation. This supports the 00014 identity and same-image comparison, but does not supply the exact traffic-switch time or full configuration diff. The independent acceptance remains scoped to 00013 pending Sec01-Team047's explicit decision on extending it to 00014. These are supplied records/screenshots, not a live GCP or GitHub query in this documentation pass.

## Documents and evidence

- [Defect resolution summary](defect-resolution-summary.md) — finding-to-fix traceability and separate Product Team status.
- [Independent UAT retest results](independent-uat-retest.md) — original run, retest outcomes, qualifications, and source-report discrepancies.
- [Independent UAT acceptance](independent-uat-acceptance.md) — the tester-recorded decision, scope, sign-off, and conditions.
- [Proposed independent report reconciliation](independent-uat-reconciliation-amendment.md) — proposed A/B/F amendments for Sec01-Team047 review; original report and decision remain unchanged.
- [Release and deployment traceability](release-traceability.md) — baseline, fixes, release, image digests, Cloud Run revisions, and verification limits.
- [Independent evidence index](evidence/independent-uat-retest/README.md) — 27 E-series items and archived artifacts.
- [Product Team deployment evidence](evidence/deployment/README.md) — two separate DEP-series redacted Cloud Shell screenshots.
- [Part D evidence map](part-d-evidence-map.md) — concise mapping for final PDF preparation.
- [Tester report, redacted derivative](evidence/independent-uat-retest/source/sec01-team047-uat-retest-results-redacted.md) — student ID removed; unchanged original remains in the supplied Lab 6 folder.

## Verification boundaries

- RED/GREEN automation exists for OBS-03 and OBS-04 in their respective evidence directories. OBS-07 is a test-data configuration issue; no automated defect RED/GREEN evidence is claimed.
- For the original UAT run only, the report `EventCheck_UAT1_Note.md` and its screenshot package were not found in the supplied Lab 6 folder; its 6 PASS / 2 BLOCKED history is preserved as reported, not independently reconstructed. The completed independent retest has a separate archived report derivative and 27 evidence screenshots, indexed in [the retest evidence directory](evidence/independent-uat-retest/README.md).
- The supplied files were named `uat-retest-results-filled.md` and `Lab_6_Sprint_1_UAT.pdf` (without the `(1)` suffix in the task brief). The PDF was inspected for Part C/D requirements; it is not copied into this evidence directory.
- No passwords, session tokens, database credentials, or production secrets were found in the supplied Markdown report or inspected screenshots. The source report includes the tester's student number; E-21/E-27 and DEP-01/DEP-02 have privacy-safe repository derivatives with unnecessary identifiers/billing/configuration context masked. Original files remain unchanged outside the repository. The UAT marker relevant to deployment identity is retained; no secret value is exposed. Synthetic participant identifiers remain visible where needed to understand OBS-07 evidence.
- No separate team-contribution log or AI-use disclosure source was located in the supplied Lab 6 evidence bundle. This update does not invent contribution or AI-use claims; add the project team's actual disclosure where required for the final course submission.
- These Markdown records are not a compiled final Lab 6 submission PDF. The assignment's final single-PDF packaging requirement remains a separate delivery step.
- GitHub issue states, Actions details, and live Cloud Run configuration were not independently queried during this pass. The new DEP screenshots are Product Team-supplied evidence and establish only the fields visible in those captures; full configuration comparison, traffic-switch time, banner-change rationale, operator reset confirmation, and a post-deployment smoke-test record remain unverified.
- No application code, tests, database records, or cloud resources were changed for this documentation update.

## Lab 6 delivery status

The evidence supports an independent team decision of Accepted for the specific release and scope stated above. Synthetic UAT records remain retained for auditability, reproducibility, historical persistence evidence, and possible follow-up verification. The source report says no database reset was performed; there is no separate operator confirmation. No destructive cleanup is authorized or performed by this documentation update. The documentation does not claim Product Team sign-off on behalf of Sec01-Team047 or extend acceptance to revision 00014 without the independent team's explicit confirmation.
