# FD-05 final UAT and acceptance report

**Report status:** prepared for teammate review and independent execution; no final-release acceptance decision. The [plan](README.md), [execution ledger](execution-records.md) and [defect register](defect-register.md) are the controlling FD-05 records. This report does not supersede Lab 6's Sprint 1 acceptance on its older version.

## Final-release execution summary

| Metric | Count |
|---|---:|
| Total planned cases | 15 |
| Executed on final deployed release | 0 |
| PASS | 0 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 15 |
| NEEDS RE-TEST (final-release tracking) | 0 |

The release identity and test handoff are presently **blocking prerequisites**, but untouched cases remain `NOT RUN` until an actual execution attempt is blocked. This avoids claiming that a tester attempted them. Lab 6 separately reports five final PASS retest items and an earlier OBS-07 FAIL; those historical counts are not added to this table.

## Defect summary

| Metric | Evidence-supported count |
|---|---:|
| Known confirmed application defects in reviewed Lab 6 register | 2 (OBS-03/04) |
| Critical / High / Medium / Low | 0 / 0 / 0 / 2 |
| Historically fixed and independently retested | 2 |
| Confirmed new final-release defects | 0 |
| Confirmed open application defects from available evidence | 0; live issue state unverified |
| Retested on final release | 0 |
| Unresolved verification blockers | 3: release identity, tester execution, final account mapping |

OBS-07 is a resolved historical test-data configuration finding with preserved initial FAIL and rerun PASS, not a third application defect. OBS-01/02/05/06 remain observations or blocked verification pending disposition; do not convert them into confirmed defects without evidence. The counts above do not imply that the final candidate has no defects.

## Acceptance areas

| Area | Current evidence-based status |
|---|---|
| Functional workflows, business rules, persistence, registration and attendance | Final independent acceptance pending; 15/15 cases NOT RUN. FD-01–FD-04 automated/developer evidence is supporting only. |
| Authentication and authorization | Historical Sprint 1 UAT and automated evidence exist; L7-01 15-minute session rule and final release need independent verification. |
| Approved changes | D-05–D-10 policy is carried into plan. L7-01 must be checked on final release. F-08 TEST-F08-04 method is agreed, while overall contract acceptance remains pending. |
| Known limitations | Unpublished Event state remains unrepresentable under the accepted Sprint 1 limitation. Lab 7 temporary dependency risk disposition is conditional; FD-04/FD-09 own final exposure and release gates. |
| Independent acceptance | Lab 6 accepted Sprint 1 commit `12f30b7`/revision 00013 only. No final release acceptance or stakeholder decision supplied. |

## Requirement-to-UAT traceability for final execution

“Actual result”, “tester”, and “release” are blank because no final-release case has been executed. Each row maps requirements to stable UAT IDs; consult the [plan](README.md) for complete contract-based expected outcomes. Add separate execution rows for repeat tests and append observed values here after evidence review.

| Requirement ID | UAT ID | Expected result | Actual result | Tester | Release version | Status |
|---|---|---|---|---|---|---|
| FR-01–05; BR-04; NFR-03; L7-01 | UAT-04, UAT-08, UAT-FD-09 | Authorized roles only; valid session lifecycle with 15-minute idle rule |  |  |  | NOT RUN |
| FR-06–09; BR-01/02/05/12 | UAT-01, UAT-05, UAT-06 | Valid published event persists; invalid details and non-owner access denied |  |  |  | NOT RUN |
| FR-10; BR-09/14/15 | UAT-FD-10 | Safe capacity/deadline edit; unsafe edit rejected |  |  |  | NOT RUN |
| FR-11–16; BR-03/06–11 | UAT-01–03, UAT-07 | Discovery, active registration, uniqueness/capacity rejection and persistence |  |  |  | NOT RUN |
| FR-17/18; BR-08/09/13/14 | UAT-FD-11/12 | Eligible cancellation, preserved history and new ACTIVE re-registration; ineligible writes denied |  |  |  | NOT RUN |
| FR-19–21; BR-16/17 | UAT-FD-13 | Owner-only eligible check-in, unique persisted Attendance |  |  |  | NOT RUN |
| FR-22/23; BR-18 | UAT-FD-14/15 | Owner summary reconciles active/cancelled/check-in state; others denied |  |  |  | NOT RUN |
| NFR-01/02/04/06/08 | UAT-04–08, UAT-FD-11–15 | Privacy, protected session, durable results and usable errors |  |  |  | NOT RUN |
| NFR-05/07/09–12 | FD-02/04/08/09/10 supporting gates | Evidence linked in project traceability; independent UAT does not replace quantitative/operational verification |  |  |  | NOT RUN for final acceptance |

For quantitative NFR-05/07 and deployment NFR-11/12, the underlying FD evidence remains separately versioned in [project traceability](../../traceability.md); the last row is a release-gate handoff, not an assertion that the human tester should duplicate those suites.

## Handoff and decision

FD-08 should attach exact-release regression results. FD-09 should provide final URL/SHA/revision/digest, approved synthetic accounts, and persistence/restart evidence. FD-10 should reconcile the final product DoD and documented limitations. QA then collects independent rows, opens or updates issues for confirmed failures, and records fix/retest/regression evidence. Only authorized human stakeholders may record final acceptance after these records are reviewed. **Current final acceptance: pending.**
