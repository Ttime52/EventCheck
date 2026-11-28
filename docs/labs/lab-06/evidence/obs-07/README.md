# OBS-07 evidence — Issue #67

## Traceability

- GitHub issue: [#67 — Duplicate participant display names in production demo accounts](https://github.com/Ttime52/EventCheck/issues/67).
- UAT finding: `UAT-03` / `OBS-07`, reported by `Sec01-Team047`.
- Triage: accepted; Minor; **Test Data Configuration Issue**; disposition **Fix Test Data**.
- Feature context: Sprint 1 event discovery, full-capacity registration test, and Participant display names in the Organizer registration list. See [UAT-03](../../../../uat/sprint-1/uat-test-cases.md) and the issue's accepted triage.
- Organizer scope: a later user request proposed `organizer-a@example.test` and `organizer-b@example.test` for distinct labels. PR #70 review says the independent report identifies Organizer A as `organizer-demo@example.com` and Organizer B is unverified. The original report is not checked in; these mappings must be reconciled with the environment owner. Organizer accounts are excluded from the maintenance operation until that is resolved.
- Tested baseline: `origin/sprint-1-staging`, base commit `7fb3620f2288b4062ccffa88c262bee42207dab5`.
- Working branch: `fix/uat-obs07-display-names`.

## Finding and root cause

Issue #67 reports two distinct synthetic Participant accounts, `participant-demo@example.com` and `participant-b@example.test`, that both have the display name `Production Demo Participant`. The issue's triage found no evidence of an authorization or data-isolation defect. Existing account provisioning in `server/src/production-provisioning.ts` deliberately leaves matching existing accounts unchanged, so rerunning that provisioning command would not correct the labels. This is a test-data configuration update; no confirmed application defect was reproduced.

The current maintenance scope is only the two Issue #67 Participant identifiers. A prior revision also included the two user-proposed Organizer identifiers. The PR #70 reviewer identified that scope as unverified: the review cites `organizer-demo@example.com` as report-identified Organizer A and says Organizer B has not been verified. The original report is unavailable in this checkout. The current revision removes Organizer accounts from the script and handoff test prerequisites until the authoritative mappings are confirmed; no Organizer account is included in an apply manifest.

## Change and safeguards

The `db:update-uat-display-names` maintenance command now handles only `participant-demo@example.com` and `participant-b@example.test`. The case-insensitive lookup detects duplicate/case-variant login identifiers; the command then requires each canonical login, expected Participant role, expected current/target label, and distinct User ID. A missing Organizer account cannot block the Participant correction. Writes occur only for the planned exact User ID, login identifier, and role in a serializable transaction. Only `User.displayName` changes; IDs, login identifiers, roles, password hashes, sessions, registrations, foreign keys, schemas, and API contracts are preserved.

The command defaults to a read-only plan. Before constructing a database client it requires `NODE_ENV=production`, `EVENTCHECK_DEPLOYMENT_ENV=uat`, a PostgreSQL `DATABASE_URL`, and `EVENTCHECK_EXPECTED_DATABASE_TARGET` matching the credential-free host/port/database/schema parsed from that URL. Local database targets are rejected. Apply mode additionally requires both `--apply` and `--confirm-uat-database`, plus `EVENTCHECK_UAT_DISPLAY_NAME_APPROVAL`, a JSON manifest containing the same verified database target and the exact expected User IDs for both Participant logins. The manifest is rejected if it names another database, omits/adds an account, contains duplicate IDs, or does not match the IDs read inside the transaction. The CLI prints User IDs in its dry-run plan so the environment owner can compare them with the separately approved identity record; no actual production/UAT IDs are stored in this repository.

**During the PR implementation and tests, no deployed database was connected to or changed by the author.** The CLI was not run against any database. The tests below use an in-memory mocked Prisma client; they are not a live-UAT dry run. The later independent report separately records a Product Team display-name update and UI/registration retest; it does not say the tester ran this CLI.

## RED/GREEN and UI evidence

RED/GREEN evidence is **not applicable** for this finding. Triage classified OBS-07 as a test-data configuration issue rather than a confirmed application defect, and the task explicitly prohibits fabricating RED/GREEN. No failing defect-reproduction test or before/after deployment screenshot is claimed. The mocked tests verify the maintenance command's safety and data invariants.

The first development run of the earlier Organizer extension exposed a missing expected-role value in the Participant A mapping (4 test failures); that implementation error was corrected and the same suite then passed. This was ordinary development feedback, not a RED reproduction of OBS-07. The Organizer extension has since been removed from the current PR scope pending mapping verification. See the preserved [initial failure output](organizer-support-targeted-failure.txt) and [passing rerun](organizer-support-targeted-fixed.log).

At the time of the PR implementation report, browser screenshots were **Pending** and no deployed UAT environment was accessed. The later Sec01-Team047 retest screenshots E-13, E-19–E-24 are now archived in [the independent evidence index](../independent-uat-retest/README.md); they are independent observations, not screenshots from the PR implementation work.

## Automated verification

Exact PowerShell capture files are preserved unchanged as UTF-16 `.txt` files; matching UTF-8 `.log` copies are linked for direct review with only line-ending and trailing-whitespace normalization. Existing logs remain historical records of the earlier four-account implementation and review-head CI. New `review-fix-*` logs record the participant-only review response. All tests use a mocked Prisma client; they do not prove that a live UAT database is safe or that any deployed account was changed.

| Command | Result | Output |
| --- | --- | --- |
| `npm.cmd run test --workspace server -- src/uat-display-name-update.test.ts --reporter=verbose` | **18 passed, 0 failed**. Covers participant-only scope, missing Organizers, case-insensitive collisions, exact ID approval, database-target binding, rollback, and idempotence. | [UTF-8 log](review-fix-verified-targeted.log), [raw capture](review-fix-verified-targeted.txt) |
| `npm.cmd run test --workspace server -- src/production-provisioning.test.ts --reporter=verbose` | **13 passed, 0 failed**. | [UTF-8 log](review-fix-final-provisioning-rerun.log), [raw capture](review-fix-final-provisioning-rerun.txt) |
| `npm.cmd test` | Server: **56 passed, 41 skipped**; client: **28 passed, 0 skipped**; command exit code 0. The skipped server integration tests require an integration database. | [UTF-8 log](review-fix-verified-suite.log), [raw capture](review-fix-verified-suite.txt) |
| `npm.cmd run typecheck` | Server and client TypeScript checks passed; exit code 0. | [UTF-8 log](review-fix-verified-typecheck.log), [raw capture](review-fix-verified-typecheck.txt) |
| `npm.cmd run build` | Server TypeScript and client Vite production builds passed; exit code 0. | [UTF-8 log](review-fix-verified-build.log), [raw capture](review-fix-verified-build.txt) |
| `git diff --check` | Passed with exit code 0. | [UTF-8 log](review-fix-verified-diff-check-rerun.log), [raw capture](review-fix-verified-diff-check-rerun.txt) |
| `npm.cmd run typecheck --workspace server` | Server TypeScript passed, exit code 0; targeted run before the full workspace verification. | [review-fix-typecheck.txt](review-fix-typecheck.txt) |
| Historical targeted maintenance run | 10 passed on the earlier four-account Organizer extension; superseded by the participant-only review-response test above. | [organizer-support-final-targeted.log](organizer-support-final-targeted.log) |
| GitHub Actions run `46115631896` | Passed on the earlier Participant-only PR head `a0ea459aa1e94663b2db8188f78124e86b5fa487`. It does not cover the Organizer A/B follow-up extension. | [CI result record](ci-status.log), [workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46115631896) |
| GitHub Actions run `46118119726` | Historical successful CI before the review-response changes; passed on prior PR head `9976fdf739eeac899ae13dc4872dbf550bbc853a`. It does not verify the review-response code. No local result capture for this run was found in this directory. | [Workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46118119726) |
| GitHub Actions run `46121943598` | **Passed** on review-response code commit `7ea51dd0dce88c084d87b635e745099c44cfced6`. | [Workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46121943598) |
| GitHub Actions run `46122204302` | **Passed** on final PR head `14a672f897eae16719846fa2d2f672fcf10c5c71`; backend unit and PostgreSQL integration tests, frontend tests/typecheck/build, Playwright E2E, and Docker build all completed successfully. | [Workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46122204302) |
| GitHub Actions run `46122472697` | **Passed** on PR head `cfc1d745defb2fba5f7a6e909c82e7e5e34e3c5f`; backend unit and PostgreSQL integration tests, frontend tests/typecheck/build, Playwright E2E, and Docker build all completed successfully. | [Workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46122472697) |
| GitHub Actions run `46122743782` | **Passed** on PR head `06f2664f37e12ff2e57e5d70f788486215aee789`; backend unit and PostgreSQL integration tests, frontend tests/typecheck/build, Playwright E2E, and Docker build all completed successfully. | [Workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46122743782) |
| GitHub Actions run `46122967592` | **Passed** on earlier PR head `d9c16c24fb71a06c69b776999d33a8923b9cc2b5`; historical result. | [Workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46122967592) |
| GitHub Actions run `46123256028` | Reported successful on review-response head `58634dc573decc9027661c38a986cb4683a8ca9d`; the completed independent report cites this run. Its run log was not present locally and was not freshly checked through GitHub in this update. | [Workflow run](https://github.com/Ttime52/EventCheck/actions/runs/46123256028) |

The review-response tests used the PR #70 working branch based on `7fb3620f2288b4062ccffa88c262bee42207dab5`. All tests used mocked/local test data; no test configured or connected to a UAT database.

Initial review-response runs are preserved in [review-fix-final-targeted.log](review-fix-final-targeted.log), [review-fix-full-suite.log](review-fix-full-suite.log), and [review-fix-final-suite.log](review-fix-final-suite.log), with raw UTF-16 captures in their matching `.txt` files. The new guard throws synchronously, while its first unit-test assertion expected a rejected Promise; that mismatch caused one test to fail before any transaction or write. The assertion was corrected to test the synchronous guard. No production code was changed for this test-harness correction; the exact targeted test and full suite were rerun successfully as shown above.

## Operator runbook — retained procedure, not executed by this implementation work

1. Confirm from the approved UAT deployment configuration that the service and database are the isolated, non-production UAT target. Confirm presence of the two exact Participant login identifiers. Do not infer this from a local checkout or issue text. Keep Organizer mapping separate until the independent report and environment owner resolve the `organizer-demo@example.com` versus `organizer-a@example.test` discrepancy and verify Organizer B.
2. In the approved secure operator environment, set the deployment's existing database URL without printing it, set `NODE_ENV=production` and `EVENTCHECK_DEPLOYMENT_ENV=uat`, then set `EVENTCHECK_EXPECTED_DATABASE_TARGET` to the independently verified credential-free host/database/schema identity.
3. Review the read-only plan:

   ```powershell
   npm.cmd run db:update-uat-display-names --workspace server -- --dry-run
   ```

   It must list only the two Issue #67 Participant accounts, their exact User IDs, expected roles, and intended labels. Stop if the target or account identities cannot be verified or any current name differs from the expected shared/target name. This plan makes no writes.

4. After the environment owner verifies both Participant IDs against that same database, set the exact approved manifest in the secure operator session. The values below are placeholders; do not commit real IDs or connection details:

   ```powershell
   $env:EVENTCHECK_UAT_DISPLAY_NAME_APPROVAL = '{"databaseTarget":"<verified host:port/database?schema=public>","userIds":{"participant-demo@example.com":"<Participant A User ID>","participant-b@example.test":"<Participant B User ID>"}}'
   ```

   The database target in the manifest must exactly match `EVENTCHECK_EXPECTED_DATABASE_TARGET` and the identity parsed from `DATABASE_URL`.

5. After environment-owner approval and a second review of the same target/IDs, explicitly apply:

   ```powershell
   npm.cmd run db:update-uat-display-names --workspace server -- --apply --confirm-uat-database
   ```

6. Verify through the approved UAT Participant accounts and Organizer registration UI that the names are distinct. The environment owner should verify the same User IDs and unchanged roles, password hashes, sessions, registrations, and foreign-key references through its approved, read-only method. Do not include credentials or connection strings in evidence. Organizer A/B data changes remain out of this command pending verified mapping and separate approval.

These are **manual steps only** and describe the guarded maintenance implementation. The PR author did not run either command against UAT or deploy this code. Separately, the completed independent report says Vera Intharathang updated Participant A's name at 18:33 ICT on 28 November 2026 and the tester verified the UI/registration results on rerun. The tester did not execute the command; the exact operational method and a post-update Product Team database query are not evidenced in the supplied report.

## Changed files

- `server/src/uat-display-name-update.ts` — validation, read-only plan, guarded transactional update, environment identity check, and CLI argument policy.
- `server/prisma/update-uat-display-names.ts` — guarded maintenance CLI.
- `server/src/uat-display-name-update.test.ts` — mocked safety and invariant tests.
- `server/package.json` — maintenance script entry.
- `docs/uat/sprint-1/uat-handoff.md` and `docs/uat/sprint-1/uat-test-cases.md` — Participant labels and the unresolved Organizer account mapping; unverified Organizer identifiers are not treated as UAT facts.
- `docs/labs/lab-06/evidence/obs-07/` — test/build logs, both CI result records, review description, and this report.

## Review and release status

- Code commits: [Participant maintenance setup `7a25ae8154ac95111521f42fdf279bd1f94ce20f`](https://github.com/Ttime52/EventCheck/commit/7a25ae8154ac95111521f42fdf279bd1f94ce20f), [Organizer A/B extension `836cc74c13e820bd639ef2dcd390af78ae57a831`](https://github.com/Ttime52/EventCheck/commit/836cc74c13e820bd639ef2dcd390af78ae57a831), and [review-response fix `7ea51dd0dce88c084d87b635e745099c44cfced6`](https://github.com/Ttime52/EventCheck/commit/7ea51dd0dce88c084d87b635e745099c44cfced6). CI evidence updates are recorded in [commit `14a672f897eae16719846fa2d2f672fcf10c5c71`](https://github.com/Ttime52/EventCheck/commit/14a672f897eae16719846fa2d2f672fcf10c5c71), [commit `cfc1d745defb2fba5f7a6e909c82e7e5e34e3c5f`](https://github.com/Ttime52/EventCheck/commit/cfc1d745defb2fba5f7a6e909c82e7e5e34e3c5f), [commit `06f2664f37e12ff2e57e5d70f788486215aee789`](https://github.com/Ttime52/EventCheck/commit/06f2664f37e12ff2e57e5d70f788486215aee789), and [commit `d9c16c24fb71a06c69b776999d33a8923b9cc2b5`](https://github.com/Ttime52/EventCheck/commit/d9c16c24fb71a06c69b776999d33a8923b9cc2b5).
- PR targeting `sprint-1-staging`: [#70](https://github.com/Ttime52/EventCheck/pull/70), merged locally as `f8e3858` and included in release merge `12f30b7`. The independent report says the review-response head was `58634dc`; live review history was not independently queried during this update.
- Peer review: Kwanchanok Thungsuk requested changes on 28 November 2026; the response commit was subsequently merged through PR #70. The four requests and response are recorded above. Current GitHub review-event state was not independently queried in this documentation update.
- UAT display-name correction: the independent report attributes the Participant A update to Vera Intharathang at 18:33 ICT. Independent UI and registration verification passed on rerun. No claim is made that Sec01-Team047 ran the maintenance command or independently verified a database write.
- Deployment: the report records release commit `12f30b725ce290839a4321b67a04a56a89111f71`, workflow run `46130827323`, and revision `eventcheck-00013-kmb`; see [release traceability](../../release-traceability.md). Product Team-supplied DEP-01/02 now partially document revision 00014's creation timestamp, matching image digest and traffic observation. They are not a live GCP query and do not resolve full configuration, traffic-switch time, or independent acceptance scope.
- Independent UAT retest: **PASS on rerun** for OBS-07/UAT-03 after the report says Participant A was updated at 18:33 ICT on 28 Nov 2026. The initial FAIL (E-13, E-19–E-21) remains preserved; the rerun evidence is E-22–E-24. This is an operational data correction plus UI/registration verification, not a claim that the tester executed the maintenance command. See [Lab 6 retest results](../../independent-uat-retest.md) and [acceptance](../../independent-uat-acceptance.md).
