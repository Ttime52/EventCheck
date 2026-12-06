# FD-07 engineering history, contributions, and AI-use evidence

**Scope:** Issue [#97](https://github.com/Ttime52/EventCheck/issues/97). This is a source and GitHub-record audit for Final Delivery Part B, not a claim that the final product has passed UAT or deployment. Dates below are PR creation or merge dates in UTC unless the source explicitly says otherwise. The repository has no release tag in the inspected Git refs. Git authorship, PR authorship, review, merge, test execution, and deployment are different activities.

## Evidence inventory and limits

The audit used local Git history, GitHub PR metadata/reviews, the [SRS](srs.md), [feature inventory](features.md), [SDS](system-sds.md), Sprint 1–3 contracts/evidence, [Lab 5 deployment](labs/lab-05/deployment.md), [Lab 6 retest](labs/lab-06/independent-uat-retest.md), [Lab 7 regression](labs/lab-07/regression-integration.md), [FD-04 verification](sprints/sprint-3/fd-04-security-business-rules-nfr-evidence.md), [FD-05 plan](uat/final-delivery/README.md), and [FD-06 handoff](fd-06-final-evidence.md). The six-page [Final Project Delivery instructions](sprints/sprint-3/project_final_delivery_v1.pdf) require Part B history across all three sprints, two reviewed Issue/PR chains from different sprints, both students' contributions, and a brief AI-use declaration in the self-contained PDF.

Repository records identify **Vera Int. / @Ttime52** and **Kwanchanok Thungsuk / @KwanchanokThungsuk** as contributors. Git also uses `Ttime52` and `Dinoden` author names; this report does not treat names alone as proof of separate people or complete ownership. The official roster, student IDs, private work, AI prompts/usage volume, and unrecorded review are not available here. PR and commit counts are deliberately not used to rank contributions. The final release, FD-05 independent UAT, FD-08 regression/CI, and FD-09 deployment evidence remain pending under #95, #98, and #99.

## Chronological engineering history

| Date (UTC) | Sprint / milestone | Issue / PR | Activity and evidence | Outcome and limit |
| --- | --- | --- | --- | --- |
| 9–13 Nov 2026 | Sprint 1 requirements/design | [#4](https://github.com/Ttime52/EventCheck/pull/4), [#5](https://github.com/Ttime52/EventCheck/pull/5), [#13](https://github.com/Ttime52/EventCheck/pull/13) | Kwanchanok drafted SRS/SDS; Vera reviewed SRS decisions and drafted feature allocation/traceability. | Sprint 1 decisions were revised and PR #4 approved; later feature contracts remained separate. |
| 13–15 Nov | Sprint 1 features | [#16](https://github.com/Ttime52/EventCheck/pull/16)–[#20](https://github.com/Ttime52/EventCheck/pull/20) | F-01 auth, F-02 publishing, F-03 discovery/registration, F-04 owner list, and integration E2E were developed on feature/test branches. | [Sprint 1 candidate](sprints/sprint-1/release-report-part-f.md) `da3fa630` has reported 37/37 PostgreSQL integration and 16/16 E2E; this is version-scoped historical evidence. |
| 17–22 Nov | CI, Docker, Lab 5 | [#31](https://github.com/Ttime52/EventCheck/pull/31)–[#45](https://github.com/Ttime52/EventCheck/pull/45) | Cloud-readiness, Docker, CI, automated deployment, provisioning, and release documentation. | [Lab 5](labs/lab-05/deployment.md) records Cloud Run revision `eventcheck-00006-mqn` and release commit `945a59c`; it does not prove final deployment. |
| 23–27 Nov | Sprint 2 | [#56](https://github.com/Ttime52/EventCheck/pull/56)–[#63](https://github.com/Ttime52/EventCheck/pull/63) | F-05 contract/implementation, F-06 and F-07 contracts/implementation, integration and regression, release controls. | PR #61 integrated tests at merge `f08177c`; tested source `107c93e`. Release/deployment claims remain version-specific. |
| 27–28 Nov | Sprint 3 API and Lab 6 | [#64](https://github.com/Ttime52/EventCheck/pull/64), [#68](https://github.com/Ttime52/EventCheck/pull/68)–[#81](https://github.com/Ttime52/EventCheck/pull/81) | F-08 summary API and fixes for OBS-03/04/07 followed by independent retest documentation. | [Lab 6](labs/lab-06/independent-uat-retest.md) records historical retest outcomes on 00013/00014; not final-release UAT. |
| 28–29 Nov | Lab 7 change | [#85](https://github.com/Ttime52/EventCheck/pull/85)–[#90](https://github.com/Ttime52/EventCheck/pull/90) | Approved 15-minute idle policy, RED test, implementation, local/CI regression and staging/main integration. | [L7-05](labs/lab-07/regression-integration.md) records staging `45f5676`; 8-hour absolute limit retained. Final deployment verification remains #99. |
| 3–5 Dec | Sprint 3 final verification | [#101](https://github.com/Ttime52/EventCheck/pull/101)–[#104](https://github.com/Ttime52/EventCheck/pull/104) | F-08 UI, clean-commit PostgreSQL concurrency, lifecycle browser work, security/NFR verification. | FD-02 TEST-F08-04 Option A passed; FD-03 browser run used a dirty baseline; FD-04 NFR-05/07 runs were local. F-08 contract remains Draft v0.8. |
| 5–6 Dec | Final Delivery preparation | [#105](https://github.com/Ttime52/EventCheck/pull/105), [#106](https://github.com/Ttime52/EventCheck/pull/106) | Final UAT package and FD-06 documentation audit underwent requested changes and approval. | UAT preparation and documentation approved for their scopes; 15 final UAT cases remain NOT RUN. |

## Git, branches, and representative commits

`sprint-1-staging`, `sprint-2-staging`, and `sprint-3-staging` served as integration targets; feature, test, release and documentation branches were reviewed through PRs. Main received staged release integrations such as [PR #83](https://github.com/Ttime52/EventCheck/pull/83) and [PR #89](https://github.com/Ttime52/EventCheck/pull/89). Merge commits show integration, not authorship of every included file or deployment. The history includes a branch reconciliation merge (`9bd586c`, main into sprint-2-staging); the inspected record does not establish a specific textual merge conflict, so none is claimed.

| Commit | Branch / PR | Git author | Date UTC | Meaning |
| --- | --- | --- | --- | --- |
| [`f08177c`](https://github.com/Ttime52/EventCheck/commit/f08177c) | sprint-2-staging / #61 | Kwanchanok Thungsuk | 27 Nov | Merged Sprint 2 integration; source/test evidence names `107c93e` separately. |
| [`1d03b52`](https://github.com/Ttime52/EventCheck/commit/1d03b52) | sprint-1-staging / #68 | Vera Int. | 28 Nov | Merged OBS-03 fix authored in Kwanchanok's branch; merge actor is distinct from fix author. |
| [`56ec6b8`](https://github.com/Ttime52/EventCheck/commit/56ec6b8) | sprint-2-staging / #85 | Kwanchanok Thungsuk | 28 Nov | Merged approved Lab 7 contract revision after review changes. |
| [`45f5676`](https://github.com/Ttime52/EventCheck/commit/45f5676) | sprint-2-staging / #88 | Kwanchanok Thungsuk | 29 Nov | Integrated Lab 7 regression; PR #88 CI and local evidence are separately recorded. |
| [`115ce97`](https://github.com/Ttime52/EventCheck/commit/115ce97) | sprint-3-staging / #102 | Vera Int. | 4 Dec | Merged F-08 concurrency verification; PR review and tested commit are separate records. |
| [`9260568`](https://github.com/Ttime52/EventCheck/commit/9260568) | sprint-3-staging / #104 | Vera Int. | 5 Dec | Merged FD-04 security/NFR verification. |
| [`08b08de`](https://github.com/Ttime52/EventCheck/commit/08b08de) | sprint-3-staging / #106 | Kwanchanok Thungsuk | 6 Dec | Merged FD-06 documentation after review. |

## Individual contribution evidence

These are selected verified examples, not an exhaustive credit allocation. PR author means submitted work; reviewer means recorded review; merge author means integration action. Owner-supplied test output is labeled as such in its source.

| Area | Vera Int. / @Ttime52 | Kwanchanok Thungsuk / @KwanchanokThungsuk | Evidence |
| --- | --- | --- | --- |
| Requirements/design | Feature inventory/traceability and Sprint 2 F-06/F-07 contracts; reviewed SRS and Lab 7 change. | SRS and system SDS; F-03/F-04 and F-05 contracts; reviewed Lab 7 and FD-06. | PRs [#4](https://github.com/Ttime52/EventCheck/pull/4), [#5](https://github.com/Ttime52/EventCheck/pull/5), [#13](https://github.com/Ttime52/EventCheck/pull/13), [#15](https://github.com/Ttime52/EventCheck/pull/15), [#56](https://github.com/Ttime52/EventCheck/pull/56), [#57](https://github.com/Ttime52/EventCheck/pull/57), [#85](https://github.com/Ttime52/EventCheck/pull/85), [#106](https://github.com/Ttime52/EventCheck/pull/106) |
| Frontend/backend/database | F-02/F-04 and F-06 PRs; F-08 UI PR. | F-01/F-03, F-05/F-07 and F-08 concurrency PRs; schema/migration changes within those reviewed PRs. | PRs [#16](https://github.com/Ttime52/EventCheck/pull/16)–[#19](https://github.com/Ttime52/EventCheck/pull/19), [#58](https://github.com/Ttime52/EventCheck/pull/58)–[#60](https://github.com/Ttime52/EventCheck/pull/60), [#101](https://github.com/Ttime52/EventCheck/pull/101), [#102](https://github.com/Ttime52/EventCheck/pull/102) |
| Testing/QA | Sprint 1 E2E and Sprint 2 integration PRs; FD-03 browser lifecycle; FD-05 UAT preparation. | Lab 7 RED/implementation and FD-04 local concurrency/performance verification; OBS-03 fix/retest. | PRs [#20](https://github.com/Ttime52/EventCheck/pull/20), [#61](https://github.com/Ttime52/EventCheck/pull/61), [#68](https://github.com/Ttime52/EventCheck/pull/68), [#86](https://github.com/Ttime52/EventCheck/pull/86)–[#88](https://github.com/Ttime52/EventCheck/pull/88), [#103](https://github.com/Ttime52/EventCheck/pull/103)–[#105](https://github.com/Ttime52/EventCheck/pull/105) |
| CI/deployment | Docker setup and production provisioning PRs; Cloud deployment action is not inferred from PR authorship. | CI/deploy workflow PRs and Lab 5 deployment evidence; Lab 7 release-readiness records. | PRs [#32](https://github.com/Ttime52/EventCheck/pull/32), [#33](https://github.com/Ttime52/EventCheck/pull/33), [#37](https://github.com/Ttime52/EventCheck/pull/37), [#41](https://github.com/Ttime52/EventCheck/pull/41), [#42](https://github.com/Ttime52/EventCheck/pull/42), [#90](https://github.com/Ttime52/EventCheck/pull/90) |
| Review/coordination/documentation | Recorded substantive reviews of #4, #18, #58, #102, #104; FD-06 author. | Recorded review of #85, #105 and #106; FD-04 author. | Linked PR review threads; approval is scoped to each PR. |

## Representative review chains and technical resolutions

| PR / author → reviewer | Finding | Follow-up and verified result | Final scope |
| --- | --- | --- | --- |
| [#4](https://github.com/Ttime52/EventCheck/pull/4): Kwanchanok → Vera | Sprint 1 decision status/context and broken Markdown rows. | University-event context and decisions revised; tables validated. | PR approved; later Sprint 2–3 policies remained proposed. |
| [#18](https://github.com/Ttime52/EventCheck/pull/18): Kwanchanok → Vera | Registration FK cascade threatened historical rows; test results lacked tested commit. | `ON DELETE RESTRICT`, incremental migration, deletion tests and SHA-tied rerun `b854465`; 66 tests reported passed. | Approved for Sprint 1 integration; unpublished-state negative test remained limited. |
| [#58](https://github.com/Ttime52/EventCheck/pull/58): Kwanchanok → Vera | `Promise.all` alone did not prove lock contention; AC/STS fixtures and tested SHA needed work. | Controlled `pg_blocking_pids()` check, session/history cases and evidence correction. | Approved for F-05 PR; exact Sprint 2 release regression separate. |
| [#85](https://github.com/Ttime52/EventCheck/pull/85): Vera → Kwanchanok | Lab 7 timeout boundary and preservation of 8-hour absolute limit needed review. | Contract revision `52d908c` approved; PRs #86–#88 implemented/tested the 15-minute cutoff. | Staging evidence; deployed check separate. |
| [#102](https://github.com/Ttime52/EventCheck/pull/102): Kwanchanok → Vera | Snapshot test did not force a commit during a read; tested source identity needed clarification. | Team agreed Option A; v0.7 procedure and evidence updated in `ea1d123`. Single-statement MVCC plus deterministic isolation/refresh/lifecycle checks; separate timing experiment not required. | TEST-F08-04 method approved; F-08 v0.8 contract and feature remain unaccepted. |
| [#104](https://github.com/Ttime52/EventCheck/pull/104): Kwanchanok → Vera | Source hashes, individual accessibility records and D-12 approval provenance needed clarification. | Hashes and author record documented; D-12 confirmed in review. | Scoped FD-04 approval; teammate individual record and final release gates pending. |
| [#105](https://github.com/Ttime52/EventCheck/pull/105): Vera → Kwanchanok | UAT-FD-13 contract mismatch, tester handoff, defect disposition, issue linkage and OBS-03 steps. | `ecc9ed0` and `59658f2` corrections, manual closing link removed. | Preparation approved; 15 final UAT cases NOT RUN under #95. |
| [#106](https://github.com/Ttime52/EventCheck/pull/106): Vera → Kwanchanok | Lab 7/F-08 statuses and BR-07 classification inconsistent. | `c273702` and `5e5a75c` documentation corrections. | FD-06 consolidation approved; final evidence still pending. |

The examples show review requests followed by changes and scoped approval. The records do not prove that every alternative was experimentally evaluated, that every merge had a conflict, or that PR approval equals deployment.

## Engineering decisions and challenge disposition

| Decision / problem | Alternatives actually recorded | Decision, rationale and evidence |
| --- | --- | --- |
| D-02/D-04/Q-09/Q-11: identity, event workflow, time | Sprint 1 PR #4 discussion considered policy wording; no exhaustive technology comparison recorded. | Server-side sessions, combined create/publish, UTC persistence and Asia/Bangkok display approved in [#4](https://github.com/Ttime52/EventCheck/pull/4); [SRS](srs.md) retains decision history. |
| F-03 deletion integrity | CASCADE versus RESTRICT explicitly discussed. | RESTRICT preserves Registration history; [#18](https://github.com/Ttime52/EventCheck/pull/18) review and migration/tests. |
| F-05 lock proof | Concurrent promises versus observed PostgreSQL lock wait. | Added controlled row-lock contention and committed-state invariant checks in [#58](https://github.com/Ttime52/EventCheck/pull/58). |
| F-06/F-07 lifecycle | Status, capacity and attendance interactions documented in accepted contracts. | ACTIVE-only capacity, cancelled history, re-registration with new row, owner/time/status check-in gates; [F-06](sprints/sprint-2/f-06-registration-cancellation.md), [F-07](sprints/sprint-2/f-07-organizer-check-in.md). |
| F-08 snapshot | Single-statement MVCC Option A versus separate commit-during-read timing experiment. | [#102](https://github.com/Ttime52/EventCheck/pull/102) agreed Option A for current SELECT; future multi-statement design requires REPEATABLE READ. |
| D-12 measurements | Quantitative targets were initially proposed. | [#104](https://github.com/Ttime52/EventCheck/pull/104) confirmed scoped concurrency, performance and accessibility targets; local measurements remain version-scoped. |
| Lab 7 session change | Historical 30-minute idle versus approved 15-minute idle. | [#85](https://github.com/Ttime52/EventCheck/pull/85) approved 15 minutes, unchanged 8-hour absolute; RED/GREEN and [regression](labs/lab-07/regression-integration.md) followed. |
| Cloud deployment | Docker/Cloud Run/Cloud SQL architecture documented; no final alternative study recorded. | [Lab 5](labs/lab-05/deployment.md) proves a historical release only; #99 owns final identity/persistence. |

## AI assistance and human oversight

The repository explicitly records **OpenAI Codex** assistance. The [Sprint 1 release report](sprints/sprint-1/release-report-part-f.md) says AI assisted evidence inspection, browser-journey extension, README, AC matrix and report drafting. [Sprint 3 remaining work](sprints/sprint-3/remaining-work.md) records Codex assistance with scope/contract analysis, API/test implementation, FD-01 UI integration and evidence updates. The [Lab 6 OBS-03 record](labs/lab-06/evidence/obs-03/README.md) reports tests executed in Codex; other documents distinguish owner-supplied macOS or Cloud Shell results from Codex execution. This FD-07 report was also drafted with Codex from repository and GitHub evidence. No complete prompt log or usage statistics were found. This is not a declaration that AI authored every cited change.

| Activity | Recorded AI assistance | Human responsibility and validation | Evidence |
| --- | --- | --- | --- |
| Requirements/design | Repository/specification review and contract drafting | Team decides policies and reviews PRs; #4, #85 and #102 show substantive human decisions. | [Sprint 3 disclosure](sprints/sprint-3/remaining-work.md), linked PR reviews |
| Code/tests/debugging | F-08 API/test and UI assistance; Sprint 1 browser journey; OBS-03 Codex test run | PR authors/reviewers inspect changes; actual tests and their versions are recorded separately. Owner-supplied results are not rebranded as Codex executions. | [Sprint 1 disclosure](sprints/sprint-1/release-report-part-f.md), [OBS-03](labs/lab-06/evidence/obs-03/README.md), [FD-02](sprints/sprint-3/fd-02-concurrency-evidence.md) |
| Documentation and FD-07 | AI-assisted drafting and evidence reconciliation | Both students must verify attribution, omissions, rubric mapping and final submission; PR review provides a recorded check only after it occurs. | This report and [#97](https://github.com/Ttime52/EventCheck/issues/97) |

No official course-specific AI declaration template was found in the inspected repository. If the team has one outside the repository, its required form should replace this section in the final PDF. Human review of this FD-07 report is **PENDING**.

## Final PDF assessment map and evidence handoff

| Assessment requirement | Available evidence | Gap / action |
| --- | --- | --- |
| Part B (15 points): history across all three sprints | Timeline and Git/PR examples above | Select readable excerpts and assign final PDF page references in FD-11. |
| Part B: two reviewed Issue/PR chains from different sprints | Sprint 1 #18 and Sprint 3 #102 are selected; review/follow-up/merge records linked above. | Include branch, author/reviewer, dated review, staging/release distinction in PDF; final release reference PENDING #99. |
| Part B: both students' meaningful participation | Separate area-by-area evidence above | Both students should verify their own and each other's attribution; official IDs/roster PENDING private course handoff. |
| Part B: brief AI-use declaration | Recorded disclosures and scoped statement above | Human review and any official template PENDING. |
| Part C final traceability | [FD-06](fd-06-final-evidence.md) | Exact-release assertion/result update PENDING #96/#98. |
| Part D UAT, regression, deployment | [FD-05](uat/final-delivery/README.md), [FD-04](sprints/sprint-3/fd-04-security-business-rules-nfr-evidence.md) | Independent UAT #95 NOT RUN; final regression #98 PENDING; deployment #99 PENDING; DoD/debt FD-10 PENDING. |

**Evidence index:** E-H01 [SRS PR #4](https://github.com/Ttime52/EventCheck/pull/4); E-H02 [F-03 PR #18](https://github.com/Ttime52/EventCheck/pull/18); E-H03 [Sprint 1 candidate](sprints/sprint-1/release-report-part-f.md); E-H04 [Lab 5 deployment](labs/lab-05/deployment.md); E-H05 [Sprint 2 integration](sprints/sprint-2/integration-verification.md); E-H06 [Lab 6 retest](labs/lab-06/independent-uat-retest.md); E-H07 [Lab 7 regression](labs/lab-07/regression-integration.md); E-H08 [F-08 Option A PR #102](https://github.com/Ttime52/EventCheck/pull/102); E-H09 [FD-04 evidence](sprints/sprint-3/fd-04-security-business-rules-nfr-evidence.md); E-H10 [FD-05 PR #105](https://github.com/Ttime52/EventCheck/pull/105); E-H11 [FD-06 PR #106](https://github.com/Ttime52/EventCheck/pull/106); E-H12 [Sprint 3 AI disclosure](sprints/sprint-3/remaining-work.md). These links locate evidence; the final PDF must embed selected content rather than substitute external links for required material.
