# EventCheck Sprint 1 Defect Triage Register

**Lab:** CPE334 Lab 6 — Independent UAT and Defect Management<br>
**Part:** C — Defect Reporting and Triage; traceability for Part D<br>
**Triage snapshot:** 28 November 2026 (Asia/Bangkok); synchronized with independent retest run `T47-20261128-01`<br>
**Document status:** Consolidated register. Historical repository/report statements are distinguished from current tracker states, which were not freshly verified. Independent retest and acceptance are recorded separately from issue status.

## 1. Document overview

| Field | Record |
| --- | --- |
| Project / sprint | EventCheck / Sprint 1 |
| Product team | EventCheck Product Team. The official roster is not in the repository. Prior repository records identify Vera Int. (`@Ttime52`) and Kwanchanok Thungsuk (`@KwanchanokThungsuk`) as contributors; current GitHub state was not freshly checked. |
| Independent UAT team | Sec01-Team047 |
| Reported tested commit | `3821443a9414950185650b029ef1a88f93e5a1d9`, as supplied with the initial findings. Prior issue records cite abbreviated SHA `3821443`; live GitHub content was not rechecked. |
| Reported tested deployment | `https://eventcheck-4otxlp3nna-as.a.run.app`, as supplied with the findings. The checked-in handoff still marks the live URL and deployed revision/image digest `TODO: Confirm`; this URL/revision relationship has not been independently verified. |
| Original UAT run report | `EventCheck_UAT1_Note.md` and its original screenshots were not found. [`uat-execution-results.md`](uat-execution-results.md) remains an unfilled template; UAT-01 through UAT-08 are `NOT RUN` there. This gap is specific to the original run and does not describe the completed independent retest. |
| Triage purpose | Record each reported observation, the evidence-backed classification and severity, the owner/action, and the remaining resolution and retest gates. |
| Triage participants | Prior repository records describe issue reviews dated 28 November 2026 ICT. Live review records, Product Team role/roster confirmation, and review of this document are not freshly verified. |
| Historical triage baseline | `7fb3620f2288b4062ccffa88c262bee42207dab5` — local Git history identifies this as the PR #69 merge commit and the historical baseline for the earlier triage record. |
| Pre-PR documentation branch baseline | `c71f9b80ac641452c37085b6965e7f25a1ec3c3b` — local Git history identifies this as `sprint-1-staging` and `origin/sprint-1-staging` at documentation-package preparation. This is not the UAT-tested version. |
| Previously reviewed PR #81 HEAD | `65591418272de743e4b9fc19864aab046a33b6a4` — documentation commit reviewed before the current follow-up. This stable provenance label does not imply the moving branch HEAD after subsequent review updates. |

### Referenced sources

- [Sprint 1 SRS](../../srs.md), [System SDS](../../system-sds.md), [feature index](../../features.md), and [traceability matrix](../../traceability.md).
- [F-02 Event Publishing contract](../../sprints/sprint-1/f-02-event-publishing.md), [F-03 Event Discovery and Registration contract](../../sprints/sprint-1/f-03-event-registration.md), and [F-04 Organizer Registrations contract](../../sprints/sprint-1/f-04-organizer-registrations.md).
- [UAT test cases](uat-test-cases.md), [UAT handoff](uat-handoff.md), and [UAT execution-results template](uat-execution-results.md).
- Lab 6 evidence: [OBS-03](../../labs/lab-06/evidence/obs-03/README.md), [OBS-04](../../labs/lab-06/evidence/obs-04/README.md), and the [OBS-07 evidence snapshot at PR #70 head](https://github.com/Ttime52/EventCheck/blob/58634dc573decc9027661c38a986cb4683a8ca9d/docs/labs/lab-06/evidence/obs-07/README.md). The PR #70 merge commit `f8e3858` is present in local history; current GitHub state is unverified.
- Completed independent outcomes: [retest summary and acceptance](../../labs/lab-06/independent-uat-retest.md) and [tester report/evidence index](../../labs/lab-06/evidence/independent-uat-retest/README.md). The report's issue-reference labels do not establish current GitHub issue state.
- GitHub findings: [Issue #65 / OBS-03](https://github.com/Ttime52/EventCheck/issues/65), [Issue #66 / OBS-04](https://github.com/Ttime52/EventCheck/issues/66), and [Issue #67 / OBS-07](https://github.com/Ttime52/EventCheck/issues/67).

For the original UAT run, the repository does not contain `EventCheck_UAT1_Note.md` or its original screenshot attachments. The completed independent retest is archived separately at [the retest report and evidence index](../../labs/lab-06/evidence/independent-uat-retest/README.md), with 27 evidence screenshots and a redacted report derivative. Evidence IDs cited only in issue/source material do not imply that the original-run images are present. The local OBS-04 browser images are synthetic-fixture screenshots and are not evidence of the independent deployed UAT session.

## 2. Triage classification policy

### Classification

- **Accepted Defect:** Evidence shows the product violates an approved Sprint 1 requirement or acceptance criterion, and the team accepts it for correction or an explicitly approved limitation.
- **Duplicate:** The behavior is already tracked by a canonical finding; link the duplicate to that finding and avoid counting it twice.
- **Not Defect:** The behavior meets the Sprint 1 contract, or the concern is attributable to test data, documentation, configuration, or release verification rather than a demonstrated application-contract violation. Record any follow-up separately.
- **Enhancement:** A useful behavior that is outside the approved Sprint 1 scope. Defer it to a future backlog unless scope is formally changed.

### Severity and acceptance effect

- **Critical / Major:** Must be corrected and independently retested by the UAT Team before acceptance.
- **Minor:** Must be corrected, or the UAT Team must explicitly accept it as a known limitation. A product-team decision alone does not establish UAT acceptance.
- **N/A:** No application defect severity is assigned while a finding is a proposed enhancement, a configuration/documentation item, or awaiting classification.

Only a GitHub triage review or other recorded team decision is treated as a confirmed finding classification here. The supplied OBS-01, OBS-02, OBS-05, and OBS-06 classifications are initial suggestions, not confirmed decisions; their classifications remain pending teammate confirmation during PR review. This register does not issue acceptance. Separately, the [independent acceptance record](../../labs/lab-06/independent-uat-acceptance.md) records Sec01-Team047's **Accepted** decision for the specified scope and release `12f30b7…` / `eventcheck-00013-kmb`; the pending classifications do not revise that recorded decision. Jakkaphat's additional confirmation remains pending, and acceptance is not extended to revision 00014.

## 3. Findings summary

| Finding ID | Related UAT case | Summary | Classification | Severity | Contract / AC reference | Rationale | Disposition | Owner | Issue / PR | Resolution status | Evidence | Retest status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OBS-01 | Info — account naming | Synthetic accounts use “Production Demo …” labels that may confuse UAT users. | **Proposed Enhancement** — pending confirmation | N/A | No application AC requires these exact test-account labels. | Label convention is configuration/test data; original-run report and formal classification are unavailable. | Confirm labels; retain as a known limitation or update synthetic labels and handoff. | Product/UAT handoff owner — assign | No issue/PR verified | Pending triage and account-label confirmation; separate from the recorded release-scoped acceptance. | `ss_737441msz` is cited in supplied findings; original-run image not present. | PENDING |
| OBS-02 | Info — handoff labels | Deployed identifiers/display names reportedly differ from labels in the UAT handoff. | **Proposed Not Defect** — documentation/configuration; pending confirmation | N/A | UAT handoff and account setup; no application AC identified. | A documentation mismatch is not an application defect; actual deployed account mapping still needs verification. | Verify deployed labels privately, then update the handoff; never record passwords. | Release/UAT handoff owner — assign | No issue/PR verified | Pending account verification and documentation update. | Supplied observation only; original-run report/image not present. | PENDING |
| OBS-03 | UAT-06 | Correcting invalid event times leaves stale validation feedback visible. | **Accepted Defect** — confirmed | Minor | F-02 `AC-F02-14`; related `AC-F02-04`, `AC-F02-05`. | The form correctly blocks invalid capacity, but stale time/form errors mislead the Organizer. | Fix; PR #68. | `@KwanchanokThungsuk` (historical Issue #65 assignee) | [#65](https://github.com/Ttime52/EventCheck/issues/65) / [#68](https://github.com/Ttime52/EventCheck/pull/68) | Fix and PR merge are recorded in local history; CI success is report/repository-recorded. Independent retest PASS on reported release `12f30b7` / `00013`. Current GitHub issue/PR state is **UNVERIFIED**. | RED/GREEN logs and retest E-01–E-03, E-26; see OBS-03 evidence and completed report. | **PASS** (server-side capacity-0 rejection not independently exercised) |
| OBS-04 | UAT-01 | One remaining place is displayed as `1 PLACES`. | **Accepted Defect (Cosmetic)** — confirmed | Minor | F-03 `AC-F03-02` (capacity/remaining places/availability), `AC-F03-03` (full/unavailable states). | Quantity is correct, but singular wording is wrong; discovery and registration continue to work. | Fix pluralization; PR #69. | `@Ttime52` (historical Issue #66 assignee) | [#66](https://github.com/Ttime52/EventCheck/issues/66) / [#69](https://github.com/Ttime52/EventCheck/pull/69) | Fix and PR merge are recorded in local history; CI success is report/repository-recorded. Independent retest PASS on reported release `12f30b7` / `00013`. Current GitHub issue/PR state is **UNVERIFIED**. | RED/GREEN logs, local synthetic UI tests, and independent retest E-04–E-08; see OBS-04 evidence and completed report. | **PASS** (no additional API attempt was made) |
| OBS-05 | Info — past event in discovery | An event that has ended remains visible in discovery. | **Proposed Enhancement / Out of Scope** — pending confirmation | N/A | F-03 Sprint 1 scope/exclusions; Q-11; no AC requires hiding a published event after its end time. | The approved F-03 contract specifies no Sprint 1 time cutoff and excludes time-based closure. | Defer to a future backlog if desired; do not change Sprint 1 behavior without an approved scope change. | Product/backlog owner — assign | No issue/PR verified | Initial classification only; formal decision pending. | Supplied observation summary; original-run report/image not present. | PENDING classification; no defect retest assigned |
| OBS-06 | Info — release identity | Tested deployment reportedly differs from documented baseline; app endpoints did not expose its SHA. | **Pending classification** — initial proposal: release-traceability / Not Defect | N/A pending verification | SR-04 and NFR-09/NFR-10 concern traceability and reproducible verification. No specific AC requiring a runtime SHA endpoint was found; `AC-F03-14` is feature/test evidence traceability, not proof of deployed identity. | Retest report supplies a tested commit/revision/image relationship for 00013, but it was not independently checked against live GitHub/GCP. Revision 00014 and exact case-to-revision mapping remain unresolved. | Verify commit, Cloud Run revision/image, and scope relationship from deployment records. Do not close based solely on report-supplied metadata. | Release owner — assign | No issue/PR verified | **Partially documented; independent verification remains open.** | Report-supplied commit/revision/digests and E-27; see [release traceability](../../labs/lab-06/release-traceability.md). | PENDING |
| OBS-07 | UAT-03 | Participant A/B initially had duplicate display name `Production Demo Participant`. | **Not Defect — Test Data Configuration Issue** — confirmed | Minor impact; not an application-defect severity | UAT account setup/handoff; Issue #67 triage recorded no specific application AC violation. | No authorization/data-isolation defect was confirmed; synthetic account labels were ambiguous. | Correct Participant test data while preserving IDs, roles, registrations, and ownership. | `@Ttime52` (historical Issue #67 assignee) | [#67](https://github.com/Ttime52/EventCheck/issues/67) / [#70](https://github.com/Ttime52/EventCheck/pull/70) | PR #70 merge is recorded in local Git history. Report records Product Team update at 18:33 ICT and independent rerun PASS at ~19:45 with preserved IDs/registrations. No database command was independently inspected. Current GitHub issue/PR state is **UNVERIFIED**. | Initial E-13, E-19–E-21 FAIL observation; rerun E-22–E-24 PASS; see completed report. | **PASS on rerun**; initial FAIL preserved |

## 4. Detailed triage records

### OBS-01 — Production demo account names

- **Finding / case:** OBS-01; Info (no UAT case ID is supplied).
- **Reported actual result:** Seeded accounts display labels such as “Production Demo Organizer” and “Production Demo Participant”; the labels may confuse a UAT environment.
- **Expected behavior:** No contractual application behavior or exact account-label convention is identified in the available sources.
- **Sprint 1 reference:** No application AC requires a particular synthetic test-account name.
- **Classification:** **Proposed Enhancement / cosmetic configuration; pending confirmation.** This is the source suggestion, not a recorded team decision.
- **Severity / impact:** N/A as an application defect. Potentially minor UAT clarity impact.
- **Rationale:** The concern is about synthetic test data and naming, not a demonstrated feature-contract violation. The original-run source report is unavailable locally; the completed independent retest report is archived separately and records a scoped acceptance decision, without resolving this finding's classification.
- **Disposition / owner:** Confirm a naming convention; retain and document the labels as a known limitation or update synthetic labels. Product/UAT handoff owner is unassigned.
- **Evidence / links:** Evidence ID `ss_737441msz` is listed in the supplied findings; its original-run screenshot was not found in the repository. The completed retest archive is indexed separately and does not include a dedicated OBS-01 screenshot. No GitHub issue or PR was verified for OBS-01.
- **Status / retest:** Classification and account-label verification remain pending teammate confirmation. This pending item is separate from, and does not negate, the independent team's recorded acceptance for the exact release/scope in the acceptance record. No finding-specific acceptance of OBS-01 is inferred.
- **Closure criteria:** Record the team/UAT classification and either document explicit UAT acceptance or verify any agreed label correction in the intended UAT environment.

### OBS-02 — Deployed labels differ from the UAT handoff

- **Finding / case:** OBS-02; Info (no UAT case ID is supplied).
- **Reported actual result:** Deployed account identifiers and display names reportedly differ from the labels in the local UAT handoff.
- **Expected behavior:** Handoff labels should match verified deployed test accounts. Credentials must remain private and absent from documentation.
- **Sprint 1 reference:** UAT handoff/account setup; no application AC identified.
- **Classification:** **Proposed Not Defect — documentation/configuration; pending confirmation.**
- **Severity / impact:** N/A as an application defect; inaccurate labels can impede UAT setup.
- **Rationale:** A mismatch between handoff text and deployed configuration is a documentation/release setup issue unless testing demonstrates a separate application-contract violation. The deployed account mapping has not been independently verified.
- **Disposition / owner:** Have the environment owner confirm the account identifiers, roles, and display names through the approved private channel; then update the handoff without passwords. Release/UAT handoff owner is unassigned.
- **Evidence / links:** Supplied observation only; its original-run screenshot was not found, and no dedicated issue/PR was located. The completed retest archive has no dedicated OBS-02 screenshot; the proposed classification remains pending teammate confirmation.
- **Status / retest:** Verification and handoff update pending.
- **Closure criteria:** Verified account labels match the revised handoff; any remaining application behavior is separately triaged with supporting evidence.

### OBS-03 — Stale validation errors

- **Finding / case:** OBS-03 / UAT-06, reported by Sec01-Team047.
- **Reported actual result:** After invalid equal start/end times are corrected, `endAt must be later than startAt` and `Event details are invalid` remain visible. Capacity `0` is still rejected and no event is created.
- **Expected behavior:** Validation feedback reflects current values; corrected time errors clear, while invalid capacity remains blocked.
- **Sprint 1 reference:** F-02 `AC-F02-14` (validation UI states), `AC-F02-04` (date/time validation), and `AC-F02-05` (capacity validation), as recorded in the GitHub triage review.
- **Classification:** **Accepted Defect; confirmed.**
- **Severity / user impact:** Minor. Misleading feedback may confuse the Organizer, but event publication remains protected from invalid data.
- **Triage rationale:** The stale messages contradict corrected input despite existing server/native validation preventing invalid publication.
- **Disposition / owner:** Fix through reviewed PR #68; Issue #65 is assigned to `@KwanchanokThungsuk`.
- **Supporting evidence:** Issue references `ss_7021uro9j`; original screenshot is not checked in. RED/GREEN logs and exact commands are in [OBS-03 evidence](../../labs/lab-06/evidence/obs-03/README.md).
- **GitHub references:** [Issue #65](https://github.com/Ttime52/EventCheck/issues/65); [PR #68](https://github.com/Ttime52/EventCheck/pull/68).
- **Fix / documentation status:** Fix commit `6a8d10431161d5a92c749a7937f5afaa85099991` and merge as `1d03b52c5a5bedb92af257133b447b87b565a9db` are recorded in local history/evidence. PR approval and CI run `46044895856` are report/repository-recorded, not freshly checked. Current Issue #65 state is **UNVERIFIED**.
- **Independent retest:** **PASS, report-supplied** on reported commit `12f30b7` / revision `eventcheck-00013-kmb` (E-01–E-03). E-26 rechecks the behavior on a reported later revision 00014; acceptance is not extended to 00014. Capacity 0 was rejected by native browser validation, so server-side rejection was not exercised.
- **Status / closure:** Corrected behavior was independently retested and included in the 28 Nov acceptance for 00013. Keep tracker status separate; verify Issue #65 state through GitHub if needed.

### OBS-04 — Incorrect remaining-place pluralization

- **Finding / case:** OBS-04 / UAT-01, reported by Sec01-Team047.
- **Reported actual result:** An Event with one remaining place displays `1 PLACES`. Multiple-place labels display correctly.
- **Expected behavior:** `1 PLACE` for one remaining place; `N PLACES` for more than one; capacity calculations and full/zero-place behavior remain unchanged.
- **Sprint 1 reference:** F-03 `AC-F03-02` (capacity, remaining places, availability) and `AC-F03-03` (explicit full/unavailable state).
- **Classification:** **Accepted Defect (Cosmetic); confirmed.**
- **Severity / user impact:** Minor. The quantity is correct and registration remains available; the grammar is incorrect.
- **Triage rationale:** The display is part of the agreed availability presentation and can be corrected without changing capacity or registration rules.
- **Disposition / owner:** Fix pluralization through PR #69; Issue #66 is assigned to `@Ttime52`.
- **Supporting evidence:** Issue #66 says the original UAT screenshot was not provided. [RED](../../labs/lab-06/evidence/obs-04/red.txt), [GREEN](../../labs/lab-06/evidence/obs-04/final-regression.txt), and the local synthetic-fixture UI screenshots are preserved in OBS-04 evidence.
- **GitHub references:** [Issue #66](https://github.com/Ttime52/EventCheck/issues/66); [PR #69](https://github.com/Ttime52/EventCheck/pull/69).
- **Fix / documentation status:** Fix commit `e734e950cc39fbd1f30d914a5e1ed569e1b9bc4a` and merge as `7fb3620f2288b4062ccffa88c262bee42207dab5` are recorded in local history/evidence. PR approval and CI run `46110592948` are report/repository-recorded, not freshly checked. Current Issue #66 state is **UNVERIFIED**.
- **Independent retest:** **PASS, report-supplied** on reported commit `12f30b7` / revision `eventcheck-00013-kmb` (E-04–E-08). The tester saw `1 PLACE`, `5 PLACES`, and Full/zero with Register disabled. No extra API attempt was made.
- **Status / closure:** Corrected UI behavior was independently retested and included in the 28 Nov acceptance for 00013. Keep tracker status separate; verify Issue #66 state through GitHub if needed.

### OBS-05 — Past event appears in discovery

- **Finding / case:** OBS-05; Info (no UAT case ID is supplied).
- **Reported actual result:** An event whose end time has passed remains visible in Event Discovery.
- **Expected behavior:** Hiding events after their end time is not established as a Sprint 1 expectation in the available observation or approved F-03 contract.
- **Sprint 1 reference:** F-03 §A explicitly excludes deadlines/time-based closure and any requirement to register before event start; SRS decision Q-11 says Sprint 1 has no time-based cutoff. F-03 `AC-F03-01` covers discovery of published events, not a past-event filter.
- **Classification:** **Proposed Enhancement / out of Sprint 1 scope; pending formal confirmation.**
- **Severity / user impact:** N/A as a Sprint 1 defect. Potential usability preference only.
- **Triage rationale:** The proposed past-event filter is not required by the current Sprint 1 contract. The supplied summary says the independent team also identified the behavior as outside delivered Sprint 1 scope.
- **Disposition / owner:** Defer a filter to a future backlog if the team/UAT Team wants it; do not change Sprint 1 behavior without a reviewed scope change. Product/backlog owner is unassigned.
- **Supporting evidence / links:** Supplied observation summary; the original-run report/image and dedicated GitHub issue/PR were not found. The completed retest archive has no dedicated OBS-05 screenshot; the proposed classification remains pending teammate confirmation.
- **Status / retest:** Formal classification pending; no Sprint 1 defect retest is assigned unless the decision changes.
- **Closure criteria:** Record the agreed out-of-scope/enhancement disposition and any future backlog reference. Do not count this as a Sprint 1 defect without contractual evidence.

### OBS-06 — Tested version and baseline mismatch

- **Finding / case:** OBS-06; Info (release identity/verification).
- **Reported actual result:** The tested deployment reportedly differs from the documented Sprint 1 baseline, and the UAT team could not identify the deployed SHA through application endpoints.
- **Expected behavior:** The release under test must be traceable to its deployed revision/image and checked against the agreed Sprint 1 scope. No requirement for a user-facing runtime-SHA endpoint has been verified.
- **Sprint 1 reference:** System responsibility `SR-04` and `NFR-09`/`NFR-10` address traceable contracts and reproducible verification. F-03 `AC-F03-14` maps feature acceptance criteria to tests/evidence; it does not by itself assert that an app endpoint exposes a deployed SHA.
- **Classification:** **Pending team decision.** Initial proposal is a release-traceability/documentation issue rather than a confirmed application defect.
- **Severity / user impact:** N/A pending release verification; inability to identify the tested version undermines confidence in UAT evidence.
- **Triage rationale:** Supplied report and Product Team screenshots now document 00013/00014 metadata and a matching platform image digest, but were not checked against live GitHub/GCP. Exact traffic-switch time, complete configuration difference, case-to-revision mapping and 00014 acceptance scope remain unresolved. This finding cannot be closed merely because application endpoints do not expose a SHA.
- **Disposition / owner:** Verify the exact tested Git SHA, Cloud Run revision and image digest from deployment records; compare it with the agreed Sprint 1 baseline and document the release relationship. Release owner is unassigned.
- **Supporting evidence / links:** The independent report supplies full SHA and 00013 release metadata; Product Team captures DEP-01/02 add the 00014 creation timestamp, image digest, marker and traffic observation. See [release traceability](../../labs/lab-06/release-traceability.md) and [deployment evidence](../../labs/lab-06/evidence/deployment/README.md). The original UAT report and dedicated Issue/PR are unavailable.
- **Status / retest:** **Verification open / pending.** Finding classification remains pending teammate confirmation; partial provenance does not resolve it.
- **Closure criteria:** Attach verifiable deployment-to-commit/image evidence and document whether the release preserved the agreed Sprint 1 acceptance scope. Keep open if identity or scope remains uncertain.

### OBS-07 — Duplicate Participant display names

- **Finding / case:** OBS-07 / UAT-03, reported by Sec01-Team047.
- **Reported actual result:** Participant A (`participant-demo@example.com`) and Participant B (`participant-b@example.test`) both display `Production Demo Participant`, although the issue reports distinct User IDs. The Organizer registration list identifies participants by ID.
- **Expected behavior:** Synthetic test participants should have distinct labels to aid UAT and review; existing User IDs, credentials, roles, registrations, and ownership must be preserved.
- **Sprint 1 reference:** UAT account setup/handoff. Issue #67's triage records that no specific application AC violation or authorization/data-isolation defect was confirmed.
- **Classification:** **Not Defect — Test Data Configuration Issue; confirmed** by the Issue #67 triage review.
- **Severity / user impact:** Minor usability impact during UAT; not an application-defect severity because unique IDs and authorization remain intact in the reported observation.
- **Triage rationale:** The observed duplication is in synthetic account configuration, not the account identity or registration rules.
- **Disposition / owner:** Correct test data and handoff while preserving account/data identity. `@Ttime52` is the historically recorded Issue #67 assignee; PR #70 merge is present in local Git history.
- **Supporting evidence:** Issue record cites `ss_0511n4z9t`; original image is not in the supplied folder. Mocked maintenance tests do not prove a live UAT update. The [OBS-07 evidence snapshot at PR #70 head](https://github.com/Ttime52/EventCheck/blob/58634dc573decc9027661c38a986cb4683a8ca9d/docs/labs/lab-06/evidence/obs-07/README.md) is linked for provenance; merge `f8e3858` is present in local history.
- **GitHub references:** [Issue #67](https://github.com/Ttime52/EventCheck/issues/67); [PR #70](https://github.com/Ttime52/EventCheck/pull/70).
- **Fix / documentation status:** PR #70's guarded maintenance utility is recorded as merged into staging in local Git history. CI run `46123256028` and peer-review details are report/repository-recorded; current Issue #67/PR #70 states are **UNVERIFIED**. The report says Vera Intharathang updated Participant A at 18:33 ICT; the tester saw distinct names and preserved registrations on rerun. The tester did not inspect or execute the database maintenance command.
- **Independent retest:** Initial **FAIL** at ~18:26–18:27 (E-13, E-19–E-21); final **PASS** on rerun ~19:45–19:50 (E-22–E-24), reported against revision 00013 or 00014. The initial failure remains preserved. Final acceptance records the rerun for exact accepted release 00013; do not infer automatic acceptance for 00014.
- **Status / closure:** Test-data correction is reported and UI/registration outcomes were independently retested. Verify current tracker state if needed; do not claim database-command verification.

## 5. Accepted-defect resolution tracking (OBS-03 and OBS-04)

Both findings have passing local RED/GREEN evidence and merge commits in local Git history. The tester report supplies the release/retest attribution for the accepted revision; current live GitHub/GCP state was not queried. Issue state and acceptance state remain separate.

| Tracking field | OBS-03 / Issue #65 | OBS-04 / Issue #66 |
| --- | --- | --- |
| Fix branch | `fix/uat-obs03-validation` | `fix/uat-obs04-pluralization-staging` |
| RED baseline | `9e764cd9ccad54e4f694e7581f7e6d702ae064c6` | `1d03b52c5a5bedb92af257133b447b87b565a9db` |
| Regression test file / test | `client/src/obs03-validation.test.tsx` — `Issue #65 / UAT-06 / OBS-03 > clears corrected time errors even when capacity 0 blocks the next native submission` | `client/src/obs04-pluralization.test.tsx` — `UAT-01 OBS-04 event availability pluralization > renders the correct badge for 1 remaining place(s)` |
| RED command / result | `npm run test --workspace client -- src/obs03-validation.test.tsx` — **1 failed, 0 passed; exit 1**. The corrected End Time still showed the stale time error/form summary and `aria-invalid="true"`. [Original log](../../labs/lab-06/evidence/obs-03/red.txt). | `npm.cmd run test --workspace client -- src/obs04-pluralization.test.tsx` — **1 failed, 3 passed; exit 1**. Expected `1 PLACE`; received `1 places`. [Original log](../../labs/lab-06/evidence/obs-04/red.txt). |
| GREEN command / result | Same command, unchanged OBS-03 assertions — **4 passed, 0 failed; exit 0**. [Log](../../labs/lab-06/evidence/obs-03/green.txt). | Same command and assertions — **4 passed, 0 failed; exit 0**. [Final log](../../labs/lab-06/evidence/obs-04/final-regression.txt). |
| Related regression results | Frontend suite **24 passed**; F-02-filtered tests **4 passed** (16 excluded by filter); server event validation **5 passed**. Typecheck/build/whitespace checks passed. Exact outputs in [local-checks.txt](../../labs/lab-06/evidence/obs-03/local-checks.txt). | Local full suite: server **38 passed / 41 skipped**, client **27 passed / 1 failed**; the failure was the existing F-02 `TEST-F02-03/04/05` form-validation test. F-03 tests in the full run passed. OBS-03 regression **4 passed**, typecheck/build/diff-check passed. See [OBS-04 README](../../labs/lab-06/evidence/obs-04/README.md). |
| Fix commit | `6a8d10431161d5a92c749a7937f5afaa85099991` | `e734e950cc39fbd1f30d914a5e1ed569e1b9bc4a` |
| Pull request | [#68](https://github.com/Ttime52/EventCheck/pull/68), merged to `sprint-1-staging`; merge commit `1d03b52c5a5bedb92af257133b447b87b565a9db`. | [#69](https://github.com/Ttime52/EventCheck/pull/69), merged to `sprint-1-staging`; merge commit `7fb3620f2288b4062ccffa88c262bee42207dab5`. |
| Peer review | Approval and evidence follow-up are repository-recorded; live review state not freshly checked. | Approval and nonblocking evidence follow-ups are repository-recorded; live review state not freshly checked. |
| CI | Workflow run `46044895856`: **SUCCESS** on PR #68. | Workflow run `46110592948`: **SUCCESS** on PR #69. The reviewer noted the unrelated F-02 failure was intermittent and also present on baseline; local failure remains recorded above. |
| Merge status | **MERGED in local Git history**; current PR/Issue tracker state **UNVERIFIED**. | **MERGED in local Git history**; current PR/Issue tracker state **UNVERIFIED**. |
| Deployment revision | Tester report attributes retest to `eventcheck-00013-kmb` / commit `12f30b7`; not independently queried in GCP. | Tester report attributes retest to `eventcheck-00013-kmb` / commit `12f30b7`; not independently queried in GCP. |
| Independent retest | **PASS (report-supplied)**, E-01–E-03; server-side capacity-0 rejection was not tested. | **PASS (report-supplied)**, E-04–E-08; no additional API attempt was made. |
| Closure / acceptance status | Included in independent **Accepted** decision at 20:16 ICT, 28 Nov 2026, for SHA `12f30b7…` / revision 00013. Current issue state unverified. | Included in independent **Accepted** decision at 20:16 ICT, 28 Nov 2026, for SHA `12f30b7…` / revision 00013. Current issue state unverified. |

## 6. Non-defect, configuration, and release-verification findings

| Finding | Current conclusion | Required follow-up |
| --- | --- | --- |
| OBS-01 | Only a proposed cosmetic account-label enhancement; exact labels are not an application AC. | Confirm the agreed naming convention and whether Sec01-Team047 accepts the labels as a limitation. |
| OBS-02 | Proposed documentation/configuration issue, not a confirmed application defect. | Verify deployed identifiers, names, and roles; update the handoff without credentials. |
| OBS-05 | Proposed out-of-scope enhancement. F-03 and Q-11 exclude a Sprint 1 time cutoff. | Defer a past-event filter to the backlog only if desired; no Sprint 1 fix without approved scope change. |
| OBS-06 | Release traceability concern; classification remains pending. | Verify Cloud Run revision, image digest, tested SHA, and scope relationship. Do not close before this evidence exists. |
| OBS-07 | Confirmed test-data configuration issue, not an application authorization defect; report records the correction and final independent PASS after an initial FAIL. | Current GitHub tracker state is unverified; database command was not independently inspected. Preserve both observations and revision ambiguity. |

No passwords, tokens, session cookies, or database credentials belong in the handoff or this register.

## 7. Outstanding UAT dependencies

- **Original execution report:** `EventCheck_UAT1_Note.md` and original-run screenshots remain unavailable. Keep original UAT-01–08 template rows `NOT RUN`; do not infer individual outcomes from aggregate `6 PASS / 2 BLOCKED`. The completed independent retest report and its 27 screenshot assets are archived separately in the Lab 6 evidence directory.
- **Completed retest:** See the canonical report for OBS-03, OBS-04, OBS-07 (initial FAIL then final PASS), UAT-05, and qualified UAT-07. Acceptance is recorded for commit `12f30b7…` / revision `eventcheck-00013-kmb`.
- **Tracker and GCP verification:** Current issue/PR/review/CI states and live Cloud Run metadata were unavailable in this pass. Product Team-supplied screenshots partially document revision 00014; the exact traffic-switch time and complete configuration difference remain unavailable. Revision 00014 remains outside the exact recorded acceptance pending independent-team confirmation.
- **UAT-01 / OBS-04:** Independent deployed retest PASS is recorded in the canonical report. Local synthetic fixture screenshots remain separate evidence.
- **UAT-03 / OBS-07:** Initial failure and successful rerun are both preserved. The rerun verifies UI/registration outcomes; the tester did not inspect the database maintenance command.
- **UAT-05:** Independent cross-organizer check PASS is recorded for the completed retest. The historical handoff's Organizer B identity conflict remains a documentation concern for any future run; it does not invalidate the reported case result.
- **UAT-06 / OBS-03:** Independent retest PASS is recorded. Capacity-0 server-side rejection remains untested because native browser validation prevented submission.
- **UAT-07:** Tester reports PASS with qualifications. DEP-01 places creation of Registration `55a08be7…` before revision 00014 creation; the tester later observed the same ID/status/timestamp after the reported revision change. Exact traffic-switch time, full configuration difference and operator no-reset confirmation remain unverified; do not attribute all observations to one exact revision.
- **OBS-06:** The report and Product Team captures provide partial commit/image/revision provenance, including a matching digest. They were not freshly verified through live GitHub/GCP; configuration, traffic-switch timing, case mapping and acceptance scope remain open. Keep classification pending teammate confirmation and release-traceability verification open.
- **Acceptance:** Sec01-Team047 recorded Accepted at 20:16 ICT for 00013; Jakkaphat's additional confirmation remains pending. Do not extend acceptance to 00014.

## 8. Review participation record

This table records historically reported/repository-recorded activity, not a fresh GitHub audit or approval of this triage document. Current GitHub states were unavailable in this pass.

| Participant | Verified participation | Not established |
| --- | --- | --- |
| Vera Int. (`@Ttime52`) | Opened Issues #65–#67; assigned to #66 and #67; approved PR #68; authored PR #70. | Official team role/roster and approval of this triage document are not recorded. |
| Kwanchanok Thungsuk (`@KwanchanokThungsuk`) | Authored the recorded triage reviews on Issues #65–#67; assigned to #65; approved PR #69; requested changes on draft PR #70. | Official team role/roster and approval of this triage document are not recorded. |
| Sec01-Team047 | Supplied report records five final PASS outcomes, preserves OBS-07 initial FAIL, and records acceptance for exact release 00013. | Jakkaphat's additional confirmation; independent GitHub/GCP metadata verification. |

## 9. Final triage summary

| Measure | Verified count / status |
| --- | --- |
| Total reported findings | 7 |
| Confirmed Accepted Defects | 2 — OBS-03, OBS-04 |
| Confirmed Not Defect | 1 — OBS-07, Test Data Configuration Issue |
| Confirmed Duplicates | 0 |
| Confirmed Enhancements | 0 |
| Pending formal classification/decision | 4 — OBS-01, OBS-02, OBS-05, OBS-06 |
| Initial proposals among pending findings | OBS-01 enhancement; OBS-02 documentation/configuration; OBS-05 enhancement/out of scope; OBS-06 release-traceability verification |
| Accepted-defect code fixes merged | 2 — PRs #68 and #69 (merge commits present in local Git history) |
| Accepted defects independently retested | 2 — OBS-03 and OBS-04; PASS reported on 00013 |
| Test-data finding | OBS-07; confirmed Not Defect classification; initial FAIL preserved, final rerun PASS reported; current tracker state unverified |
| Other pending classifications | 4 — OBS-01, OBS-02, OBS-05, OBS-06 |
| Independent Sprint 1 acceptance | **Accepted**, 28 Nov 2026 20:16 ICT, for `12f30b7…` / `eventcheck-00013-kmb`; separate from pending classifications OBS-01/02/05/06; Jakkaphat confirmation pending |
| Live GitHub/GCP verification | **UNVERIFIED** in this documentation pass |

### Lab 6 Part C coverage check

- OBS-01 through OBS-07 are included, with facts separated from confirmed and proposed decisions.
- Classification, severity/user impact, contract references, rationale, disposition, ownership, evidence, issue/PR links, and retest/closure criteria are recorded.
- Unsupported contract IDs, owners, account mappings, deployment details, and team decisions are marked pending rather than inferred.
- Accepted defects have RED/GREEN, review, CI, merge, report-supplied deployment, and report-supplied retest records; current tracker state is not represented as independently verified.
- Product review participation and CI outcomes are attributed to repository/report records; live GitHub state remains unverified.
- Retest outcomes and the recorded 00013 acceptance are attributed to the preserved independent report. Product Team screenshots add partial 00014 evidence; exact traffic-switch time, full configuration difference and original per-case history remain unavailable.
