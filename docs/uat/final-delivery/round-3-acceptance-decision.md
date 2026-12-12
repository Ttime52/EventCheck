# Round 3 independent UAT acceptance decision

**Sanitized provenance:** Decision from Jakkaphat Chalermphanaphan (CPE334 Team 47), forwarded by the user on 12 Dec 2026. This record captures the tester's response received after the [Round 3 execution report](EventCheck_UAT_Round3_2026-12-11.md); it excludes private credentials and account details. The local execution report predates this decision and retains its original blank decision form. No direct link to the original tester message was supplied.

| Field | Decision |
|---|---|
| Decision and time | **ACCEPT WITH CONDITIONS**, 12 Dec 2026, 15:04 ICT |
| Tested release | `c6c86bb` / Cloud Run `eventcheck-00019-tfk` only |
| Final case counts | **11 PASS, 4 PARTIAL, 0 FAIL, 0 new confirmed defects this round** |
| Four PARTIAL cases | FD-09, FD-10, FD-12 and FD-13 retain PARTIAL in the live UAT record. Exact time edges are accepted through [CI run 48743298053](https://github.com/Ttime52/EventCheck/actions/runs/48743298053), job `ci / test-and-docker`, on `c6c86bb`. The cited assertions include TEST-L7-01-02/05, TEST-F05-09, TEST-F06-03 and TEST-F07-02. |
| Browser scope | Confirmed in installed Google Chrome on macOS. The scripted Round 3 run used headless Chromium on Linux. Only desktop Chrome and Chromium are covered. |
| Persistence limit | A controlled restart persistence test was not performed live. |
| Production retest | None required for this release. A new deployment requires a regression run and retest before this acceptance can be applied to it. |
| Test records | Synthetic records with titles beginning `FD05-1212M` or `FD05-1211C` are intentionally retained. Testers have no database access or delete function, and the test rules require leaving records in place. |

The tester's message references section 12.1 of the [updated remote report](https://objects.guntxjakka.me/eventcheck-uat/EventCheck_UAT_Round3_2026-12-11.md) for exact-edge CI evidence. The local report copy ends at section 11, so the received decision and its conditions are preserved here rather than changing that historical decision form. The [Round 3 reconciliation](round-3-final-qa.md) and [acceptance report](acceptance-report.md) use this decision.
