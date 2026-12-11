# FD-05 final UAT and acceptance report

**Report status:** Round 1 and Round 2 independent tester observations reconciled; **formal acceptance pending**. The [plan](README.md), [execution ledger](execution-records.md), [Round 1 report](EventCheck_Final_UAT_Report.md), [Round 2 report](EventCheck_UAT_Round2_2026-12-10.md) and [defect register](defect-register.md) provide the trace. Historical Lab 6 acceptance applied to an older release only.

## Final-release execution summary

| Metric | Count |
|---|---:|
| Planned / attempted cases | 15 / 15 |
| Full PASS | 6 |
| PARTIAL | 9 |
| FAIL | 0 |
| Wholly BLOCKED | 0 |
| NOT RUN | 0 |
| Reported new application defects | 0 |
| Targeted OBS-03/04/07 retests reported PASS | 3 |

The six full passes are UAT-03/04/05/08 and UAT-FD-14/15. UAT-01/02/06/07 and FD-11 lack observations required by the complete plan. FD-09/10/12/13 retain independent time-boundary gaps; FD-13 also lacks an explicit comparison of the original attendance actor and timestamp after duplicate. See the ledger for each missing assertion. A PARTIAL case is not counted as an acceptance PASS.

## Evidence and verification limits

| Area | Current evidence-based status |
|---|---|
| Served deployment | UAT ran at `https://eventcheck-4otxlp3nna-as.a.run.app/` on 9–10 Dec 2026. The Product Team's [merged Issue #99 evidence](../../sprints/sprint-3/evidence/issue-99/post-deployment-2026-12-09.md) verifies the historical source/image/revision mapping for `5bf38ce` / `eventcheck-00018-vmv`; read-only request-log queries returned 210 Round 1 and 151 Round 2 service entries, all labelled with that revision. Independent tester verification and individual request attribution remain unverified; the logs do not prove every UAT request was recorded. |
| Automated candidate | [CI run 48612747869](https://github.com/Ttime52/EventCheck/actions/runs/48612747869) completed successfully for PR #116 head `ec1e4951038cd5c3a2efd6529093806dd72f6253` and generated merge commit `6b3b7f810e535f9f145c19281c194bb9bb3f32df` (base parent `9dd73bde577f01c7ff1f1485818ad5130ad0a848`). The review reports PostgreSQL 107/107, frontend 40/40, Playwright 31/31, typecheck, build and Docker. CI is engineering evidence on the PR candidate, not proof of the served UAT revision. |
| Independent time edges | Exact 15-minute idle, 8-hour absolute, deadline, cancellation start and check-in window edges remain unobserved by the testers. The successful automated clock and PostgreSQL tests do not turn those UAT substeps into PASS. |
| Screenshots | Four images are linked from the [execution ledger](execution-records.md) and the source reports. Visual inspection found synthetic demo data, no visible credentials, cookies, student number or unrelated records; JPEG EXIF fields are empty. Each image supports only its displayed UI state. |
| Defect retests | OBS-03/04/07 targeted outcomes were reported PASS on the served URL. OBS-03's full UAT-06 case remains PARTIAL; its linked screenshot supports the capacity rejection UI only. |
| Acceptance authority | No completed tester/stakeholder final decision or sign-off has been supplied. |

## Requirement-to-UAT traceability

| Requirement area | Cases | Actual result |
|---|---|---|
| Authentication, roles and session lifecycle; FR-01–05, NFR-03, L7-01 | UAT-04, 08, FD-09 | 04/08 PASS; FD-09 PARTIAL |
| Event creation, editing and owner isolation; FR-06–10, BR-01/02/05/12/14/15 | UAT-01, 05, 06, FD-10 | 05 PASS; 01/06/FD-10 PARTIAL |
| Discovery, registration, uniqueness, capacity and persistence; FR-11–16 | UAT-01–03, 07 | 03 PASS; 01/02/07 PARTIAL |
| Cancellation and history; FR-17/18, BR-13 | UAT-FD-11/12 | Both PARTIAL |
| Check-in; FR-19–21, BR-16/17 | UAT-FD-13 | PARTIAL |
| Summary and access; FR-22/23, BR-18 | UAT-FD-14/15 | Both PASS |
| Quantitative NFR and deployment gates | FD-02/04/08/09/10 supporting records | Separately versioned engineering/release evidence; not a human UAT pass claim |

## Decision and remaining confirmation

**Current final acceptance: pending.** The independent testers should confirm or amend the reconciled statuses and missing observations, verify the deployment identity scope, then record a final decision. The Product Team's historical deployment mapping and returned request-log revision labels are recorded above; individual request attribution and the remaining release gates stay open. No product release, merge approval or stakeholder acceptance is inferred from this report.
