# EventCheck Sprint 1 UAT Execution Results

**Historical template status:** The original UAT-01–UAT-08 rows below remain `NOT RUN` because the original run report (`EventCheck_UAT1_Note.md`) was not available to verify per-case outcomes. The completed independent retest is recorded in the [canonical Lab 6 retest record](../../labs/lab-06/independent-uat-retest.md), with the tester-authored report preserved in its evidence folder. Do not infer individual original-case results from the report's aggregate `6 PASS / 2 BLOCKED`.

**Completed retest (28 Nov 2026):** Run `T47-20261128-01` reports final PASS for OBS-03/UAT-06, OBS-04/UAT-01, OBS-07/UAT-03 on rerun (initial FAIL preserved), UAT-05, and UAT-07 (qualified; see [deployment traceability](../../labs/lab-06/release-traceability.md) and [proposed report reconciliation](../../labs/lab-06/independent-uat-reconciliation-amendment.md)). Product Team screenshots place the UAT-07 Registration creation before revision 00014's creation and show matching image digest, latest-ready and traffic metadata; exact traffic-switch time and full configuration difference remain unverified. Independent acceptance was recorded as Accepted at 20:16 ICT for commit `12f30b725ce290839a4321b67a04a56a89111f71` / revision `eventcheck-00013-kmb`; second tester confirmation by Jakkaphat remains pending. The report does not automatically extend acceptance to revision 00014.

## Run information

| Field | Value |
| --- | --- |
| Project | EventCheck |
| Sprint | Sprint 1 |
| Tester name/team |  |
| Execution date/time and timezone |  |
| Tested application URL | `TODO: Confirm` |
| Tested version / deployed commit SHA | `TODO: Confirm` |
| Environment (must be non-production) | `TODO: Confirm` |
| `<RUN_ID>` used for synthetic data |  |
| Defect tracker/reference |  |

## Case results

Create one row per execution. If a case is repeated, add a new row rather than overwriting the earlier result. Use only `NOT RUN`, `PASS`, `FAIL`, or `BLOCKED` for status. Leave actual-result and evidence fields blank until observed.

| Test Case ID | Tester name/team | Execution date/time (timezone) | Tested version / deployed SHA | Inputs / Event and Registration IDs | Actual Result | Status | Evidence ID(s) | Defect reference |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| UAT-01 |  |  |  |  |  | NOT RUN |  |  |
| UAT-02 |  |  |  |  |  | NOT RUN |  |  |
| UAT-03 |  |  |  |  |  | NOT RUN |  |  |
| UAT-04 |  |  |  |  |  | NOT RUN |  |  |
| UAT-05 |  |  |  |  |  | NOT RUN |  |  |
| UAT-06 |  |  |  |  |  | NOT RUN |  |  |
| UAT-07 |  |  |  |  |  | NOT RUN |  |  |
| UAT-08 |  |  |  |  |  | NOT RUN |  |  |

## Defects and observations

| Defect reference | Test Case ID | Observation / actual result | Reproduction notes | Evidence IDs | Owner / follow-up |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |

## Cleanup record

| Cleanup date/time (timezone) | Environment owner/team | `<RUN_ID>` | Event IDs | Registration IDs | Reset method/reference | Result |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |

## Sign-off

| Role | Name/team | Date/time (timezone) | Decision / notes |
| --- | --- | --- | --- |
| Independent UAT lead |  |  |  |
| EventCheck representative |  |  |  |

