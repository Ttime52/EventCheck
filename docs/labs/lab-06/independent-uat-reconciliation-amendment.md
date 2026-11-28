# Proposed independent UAT report reconciliation amendment

**Status:** Proposed for Sec01-Team047 review. This is not an independent-team approval or a replacement for the tester-authored report. The original report and the repository-safe derivative remain unchanged. No acceptance decision is changed by this proposal.

This amendment incorporates newly supplied Product Team Cloud Shell evidence into Sections A, B, and F of the independent report. It preserves the tester's observations and E-IDs while distinguishing verified chronology from the limits of the supplied screenshots.

## Section A — Proposed tested-version supplement

The tester's accepted version remains as recorded: commit `12f30b725ce290839a4321b67a04a56a89111f71`, Cloud Run revision `eventcheck-00013-kmb`. A separate Product Team Cloud Shell capture (DEP-01) records revision `eventcheck-00014-4l9` for service `eventcheck`, project `cpe334-th-008`, region `asia-southeast1`, with creation timestamp `2026-11-28T11:32:38.840796Z` (28 Nov 2026, 18:32:38.840796 ICT). It shows `UAT_RESTART_MARKER=uat07-20261128-retest` and image/status digest `sha256:6b3ce9e3cf8d6406bb5319b451ae546b0723ac49b4abe5bb4123c1004086cb7c`.

The digest matches the 00013 platform image digest previously recorded from the independent report. This supports use of the same container image for both revisions, but does not establish that the restart marker was the only configuration change. DEP-02 records 00014 as latest ready and 100% traffic at the time shown by the supplied command output; the screenshot has no command timestamp and does not establish the exact traffic-switch time. These are Product Team-supplied captures, not a live GCP query by the independent tester or Codex.

## Section B — Proposed UAT-07 reconciliation

Preserve E-14–E-18 as the tester's 18:20–18:26 observations, including Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4`, recorded ACTIVE at 18:23 ICT. DEP-01 places creation of revision 00014 at 18:32:38.840796 ICT, after the full 18:20–18:26 observation window and after that Registration was created. Therefore these initial UAT-07 steps occurred before revision 00014 existed; do not attribute them to 00014. Preserve E-25 and the reported 20:09–20:15 post-revision checks: the tester observed the same Registration ID, event, ACTIVE status and original timestamp after the service's revision change; Organizer views also showed the record. Registration `afefa592-22f7-4b91-ba43-e952072a018e` from 26 Nov remained available as additional persistence evidence.

**Interpretation:** The new registration definitely predates revision 00014's creation time in the supplied evidence. The post-revision UI observation supports persistence across the reported revision change. The exact historical time traffic moved to 00014 remains unknown. The report says no database reset occurred, but that statement is not independently confirmed by an operator record. No restart command or database action is inferred. Preserve OBS-07's initial FAIL and the later successful rerun as separate results; this amendment does not change either.

## Section F — Existing decision and proposed question

Preserve the independent decision **Accepted**, recorded on 28 Nov 2026 at 20:16 ICT, for commit `12f30b725ce290839a4321b67a04a56a89111f71` and revision `eventcheck-00013-kmb`. Do not alter the original signature, decision text, or scope.

**Question for Sec01-Team047:** Does the recorded acceptance also cover revision `eventcheck-00014-4l9`, which the supplied Product Team evidence says used the same container image with a restart-related configuration marker? Please confirm or decline that extension explicitly. Until then, acceptance remains limited to 00013. Jakkaphat's separately requested confirmation remains pending; this proposal does not supply it.

## Retained-record cleanup note

The synthetic Events and Registrations are retained for auditability, reproducibility, historical persistence evidence, and possible follow-up verification. The original report's historical cleanup wording remains unchanged in that report and its derivative. The supplied report says no database reset was performed; this remains tester-reported and is not an operator-confirmed fact in the available evidence. No destructive cleanup is authorized or performed by this documentation update.

## Evidence references

- [E-series independent retest index](evidence/independent-uat-retest/README.md) — 27 original independent evidence items: 25 byte-identical screenshot copies and two redacted derivatives, E-21 and E-27.
- [DEP-series Product Team evidence](evidence/deployment/README.md) — two separately identified redacted Cloud Shell screenshots.
- [Release and deployment traceability](release-traceability.md) — provenance, timeline, same-image comparison and remaining verification limits.
