# FD-05 independent execution and re-test records

**Status:** No final-release independent execution record has been supplied. The historical Lab 6 run remains in [its original record](../../labs/lab-06/independent-uat-retest.md); it is not copied into these final-release outcomes. Planned procedures, roles and expected results are in the [plan](README.md).

## Release and tester handoff

| Field | Final-release value |
|---|---|
| Deployment URL / environment | Pending FD-09 verification; do not assume historical Cloud Run URL is final |
| Release SHA or tag | Pending |
| Serving revision / image digest / observation time | Pending |
| Independent tester identifier | Pending designation |
| Browser name/version and operating system | Record for each execution context; pending |
| Participant A/B and Organizer A/B account mapping | Pending private handoff; passwords excluded |
| Synthetic run token and fixture IDs | Pending |

## Case execution ledger

One row per actual execution. Append new rows for retests; never replace a failure. For every run record actual step observations, evidence path or screenshot ID, the relevant issue, and tested revision. `NEEDS RE-TEST` is a tracking state for a prior failure with an unverified fix, not a claim of a new execution.

| UAT ID | Tester | Execution date/time ICT | Browser/version | Environment / URL | Release SHA / revision | User role | Preconditions / fixture IDs | Actual result | Status | Evidence | Defect reference |
|---|---|---|---|---|---|---|---|---|---|---|---|
| UAT-01 |  |  |  |  |  | Organizer A / Participant A |  |  | NOT RUN |  |  |
| UAT-02 |  |  |  |  |  | Participant A |  |  | NOT RUN |  |  |
| UAT-03 |  |  |  |  |  | Organizer A / Participants A,B |  |  | NOT RUN |  |  |
| UAT-04 |  |  |  |  |  | Anonymous / Participant / Organizer |  |  | NOT RUN |  |  |
| UAT-05 |  |  |  |  |  | Organizers A,B |  |  | NOT RUN |  |  |
| UAT-06 |  |  |  |  |  | Organizer A |  |  | NOT RUN |  |  |
| UAT-07 |  |  |  |  |  | Participant A / Organizer A |  |  | NOT RUN |  |  |
| UAT-08 |  |  |  |  |  | Participant / Organizer |  |  | NOT RUN |  |  |
| UAT-FD-09 |  |  |  |  |  | Participant / Organizer |  |  | NOT RUN |  |  |
| UAT-FD-10 |  |  |  |  |  | Organizer / Participant |  |  | NOT RUN |  |  |
| UAT-FD-11 |  |  |  |  |  | Participant / Organizer |  |  | NOT RUN |  |  |
| UAT-FD-12 |  |  |  |  |  | Participants A,B |  |  | NOT RUN |  |  |
| UAT-FD-13 |  |  |  |  |  | Organizers A,B / Participant |  |  | NOT RUN |  |  |
| UAT-FD-14 |  |  |  |  |  | Organizer / Participant |  |  | NOT RUN |  |  |
| UAT-FD-15 |  |  |  |  |  | Organizer / Participant / anonymous |  |  | NOT RUN |  |  |

For a completed row, include the [plan](README.md) case's stable requirements, preconditions, steps and expected result by reference; attach any deviations or exact values in the actual-result field. Do not fill a PASS without an observed outcome and evidence.

## Independent defect re-test ledger

| Defect ID | Original failing UAT ID and evidence | Fix PR / commit | Final deployed SHA / revision | Independent tester | Re-test date/time ICT | Expected result | Actual result / evidence | Final status | Targeted regression |
|---|---|---|---|---|---|---|---|---|---|
| OBS-03 / #65 | UAT-06; Lab 6 RED and E-01–E-03 | PR #68 / `6a8d10431161d5a92c749a7937f5afaa85099991` | Pending final release |  |  | Corrected validation state clears |  | NOT RUN on final release | Event publishing UAT-01/06 |
| OBS-04 / #66 | UAT-01; Lab 6 RED and E-04–E-08 | PR #69 / `e734e950cc39fbd1f30d914a5e1ed569e1b9bc4a` | Pending final release |  |  | Singular/plural/full labels correct |  | NOT RUN on final release | Discovery/capacity UAT-01/03 |
| OBS-07 / #67 | UAT-03; E-13, E-19–E-21 initial FAIL | PR #70 utility / `58634dc`; reported data correction separate | Pending final release |  |  | Distinct synthetic account identities, preserved records |  | NOT RUN on final release | UAT-03/05 identity and ownership |

Lab 6 independently retested OBS-03/04 and OBS-07 on its historical release; those PASS results remain valid historical records. The rows here request fresh confirmation on the actual final release and do not reopen the historical result by themselves.
