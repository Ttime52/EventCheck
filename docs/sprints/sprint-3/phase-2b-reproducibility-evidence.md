# Issue #100 Phase 2B — Preliminary Reproducibility Evidence

**Status:** PROVISIONAL PRELIMINARY CANDIDATE REPRODUCIBILITY RESULT — every recorded verification and cleanup step passed, but the top-level runner process exit code was not captured. This is not final product acceptance, final UAT, or release approval.
**Scope note:** The status above describes only the original `aae0` run documented in Sections 1–6. The separate integrated-staging clean run on 2026-12-11 has a recorded top-level exit 0 and is documented in the final section below.
**Recorded timed-step window:** 2026-12-09 17:40:30–17:41:22 UTC (2026-12-10 00:40:30–00:41:22 ICT), from the first timed manifest step (`git-candidate`) through completion of the final cleanup step. This 52-second interval is **not the complete runner duration**: the manifest does not record runner invocation/start time before its first step, so total elapsed process time is NOT RECORDED. The run ID timestamp `17:40:17.968Z` is identifier-generation time, not proof of process start.
**Candidate:** `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`.
**Source state:** detached worktree at the exact candidate SHA, clean before `npm ci`; worktree removed after successful verification and cleanup. The primary checkout remained on `docs/100-final-reproducibility-dod`; its existing documentation changes and unrelated untracked files were preserved.
**Runtime:** Node `v24.14.0`, npm `11.9.0`; Docker context `desktop-linux`, engine `docker-desktop`.
**Logs:** raw command logs remain outside the repository in a run-scoped local temporary evidence directory identified by run ID `20261209t17401796838030z-000b4f0fb856581389d0b7dd2afffa47`. They are not committed or publicly available here. Sanitized excerpts are prepared in [the portable evidence package](evidence/issue-100/phase-2b-sanitized-excerpts.md). The exact full ephemeral PostgreSQL container ID was not captured. No generated password, credentialed database URL, session token, or raw environment file is included.

## Result

The approved candidate completed a clean-environment local run using a fresh, run-scoped PostgreSQL 16 Compose project. The only database target was `eventcheck_test/public` on `127.0.0.1:5433`; the existing development database and its persistent volume were not used for migrations or tests. Each recorded verification command and cleanup step has exit 0; the manifest records `cleanup_started ... original_exit=0`, `verification_steps_all_zero=1`, and `cleanup_failure=0`. **A separate top-level runner process exit code was not recorded**, so the overall exit code is NOT RECORDED as an observed fact. Prisma generation/validation, all seven versioned migrations, synthetic seed, unit checks, PostgreSQL integration, Playwright, typecheck, production build, and local Docker image build each have recorded command exit 0.

| Check | Result | Counts / notes |
|---|---|---|
| `npm ci` | PASS, exit 0 | Fresh dependency install in the detached worktree. |
| Server unit tests without database URLs | PASS, exit 0 | 64 passed; 107 database-dependent tests skipped (20 files: 9 passed, 11 skipped). Those database suites were separately run below. |
| Client unit/component tests | PASS, exit 0 | 40/40 passed (3 files). |
| Guarded PostgreSQL integration | PASS, exit 0 | 107 passed, 0 failed, 0 skipped across 11 suites: auth 7, L7 auth 12, events 7, public events 5, registration 12, organizer registrations 7, F-05 13, F-06 16, F-07 17, F-08 7, production provisioning 4. |
| Playwright E2E | PASS, exit 0 | 31 passed. |
| Typecheck | PASS, exit 0 | `npm run typecheck`. |
| Production build | PASS, exit 0 | `npm run build`. |
| Local Docker image build | PASS, exit 0 | Built with a run-specific local tag; no push or deployment. The exact image was removed during scoped cleanup. |
| Prisma generate / validate | PASS, exit 0 | Prisma schema validation succeeded. |
| Migrations | PASS, exit 0 | All seven checked-in migrations applied to the isolated database; no production migration job ran. |
| Synthetic seed | PASS, exit 0 | Two synthetic seed accounts; identifiers and credentials are omitted. |

The F-07 rollback test emits a controlled failure-injection message as part of its passing rollback/recovery assertion; it was expected test output, not a failing suite.

## Database identity and fixture cleanup

The repository guard independently confirmed `eventcheck_test/public` before migration, seed, and database suites. PostgreSQL readiness polling succeeded on attempt 2 of 30. The Compose project was `eventcheck-issue100-p2b-20261209t17401796838030z-000b4f0fb856581389d0b7dd2afffa47`; the container name was the project-scoped `...-postgres-1`, the volume name was `..._eventcheck-postgres-data`, and the network was `..._default`. The full ephemeral container ID was not captured in retained logs; the unique Compose project label/name was used for cleanup and post-cleanup absence checks. PostgreSQL image ID recorded before startup was `sha256:f377d590e5474681d4d7838635031a2b50647923b7abfa803ce9b5ff35d5c663`. PostgreSQL readiness polling succeeded on attempt 2 of 30. The post-seed baseline recorded zero rows for `Session`, `Event`, `Registration`, and `Attendance`, and two synthetic `User` rows.

The first complete test attempt left 32 test-created Session rows while the other fixture table counts and User fingerprint matched baseline. That run was marked unsuccessful for cleanup. On the successful repetition, because the recorded fresh baseline proved there had been zero Sessions before tests, only run-created Sessions were deleted through the database guard (32 removed). Before the disposable database was removed, row counts and SHA-256 fingerprints for `User`, `Session`, `Event`, `Registration`, and `Attendance` matched the post-seed baseline. The database was then removed with `docker compose down --volumes` scoped to its unique project. No development database was queried or changed.

## Existing local PostgreSQL restoration

The authorized original container was `eventcheck-postgres-1`, ID `f4070893b50cbeed23e8283d5e341e0a5fd87b1945099703eb3d7887c6cbb661`, with named volume `eventcheck_eventcheck-postgres-data` mounted at `/var/lib/postgresql/data`, `eventcheck_default` network, host port 5433 mapping, and `unless-stopped` policy. It was restored and returned to `running` / `healthy` with the same ID, volume, mappings, network, and restart policy. Before/after Docker container, volume, and network snapshots matched. Ports 3101 and 5178 were free after cleanup. Read-only post-run checks found no container, volume, network, or image with the successful run's project/tag identity.

## Failed setup/cleanup iterations retained as history

These earlier attempts are not product failures and are not included in the successful result counts:

1. **2026-12-10 00:36 ICT / 2026-12-09 17:36 UTC:** the Compose project name contained uppercase `T`/`Z`; the `postgres-compose-up` manifest step exited 1 before disposable database setup, so tests did not run. Cleanup's fixture audit also recorded exit 1 because Compose rejected that invalid project name; `cleanup_failure=1`. Original PostgreSQL restoration and environment-file removal steps recorded exit 0. The clean candidate worktree was preserved temporarily for review; its Git state is clean at the approved SHA. Its machine-specific path is omitted. The separate top-level runner exit code was not recorded. The original manifest remains in its run-scoped temporary log directory and has SHA-256 `edca48ddbef5f2c41b3a26cebaa59b567fa5587224c6a40e761715c7c4f8a7d4`.
2. **2026-12-10 00:37 ICT / 2026-12-09 17:37 UTC:** all verification command steps passed, but the post-test fixture audit found 32 Sessions after a zero-Session baseline and recorded cleanup exit 1; `cleanup_failure=1`. Scoped disposable resources were removed, the original database container was restored, the clean worktree was removed, and logs were retained. The separate top-level runner exit code was not recorded. The successful retry added guarded deletion only for sessions proven run-created by the empty baseline. The failed-at-cleanup manifest SHA-256 is `1ba9ddec897351bf347c33dd7167cb0e5afecc4972fffc0114393ccba1a5f5de`.

The runner used lowercase project IDs in the successful retry and added an immediate guard against established client connections on 5433. These runner-only corrections were kept outside the repository; no application/test source or accepted contract changed.

The three retained run-log directories (101 files total) were scanned for credentialed database URLs, password assignments, GitHub/OAuth/API/Bearer tokens, and private-key headers. No matching credential patterns were found. The local-only run environment file was removed by the exact-path cleanup step.

## Successful execution identity and retained-log integrity

Successful run ID: `20261209t17401796838030z-000b4f0fb856581389d0b7dd2afffa47`.

The manifest contains 44 timed step entries; all verification and cleanup entries record exit 0, `verification_steps_all_zero=1`, and `cleanup_failure=0`. It records `original_exit=0` at cleanup entry, but does not capture the shell process's final exit status independently; the top-level exit is NOT RECORDED. The manifest starts timed steps at `17:40:30Z` and cleanup finishes at `17:41:22Z`; the 52 seconds cover only that interval. The runner invocation start and complete wall-clock duration are NOT RECORDED. SHA-256 values below identify retained raw outputs; they remain local outside the repository. Sanitized excerpts with source hashes are in [the portable evidence package](evidence/issue-100/phase-2b-sanitized-excerpts.md).

| Retained raw log | SHA-256 |
|---|---|
| `run-manifest.txt` | `5718c23f6a997482e6a81b8b844711284fd1d8fc89b7c25089c22852929e1fb7` |
| `server-unit.log` | `b148d00e6adb57b8c83847c6caba5e923526760b1b54e72b4d38ce533c2d8e18` |
| `client-unit.log` | `c437063d3c2ed438c47293c405021d8261711b9240bebfe147cafd54068b8be7` |
| `postgres-integration.log` | `aad6c141e63450e0d2310b7d6498af7edbd692a3c2a4c6b817db78b010969bb6` |
| `playwright-e2e.log` | `830c97bec0b24386c06a125e1779157fd44ad72a8c36f8f2c6085c99a4635c5f` |
| `typecheck.log` | `cada180582e7c12412b2e393057c035ee3683ce2548e8483daa9fbfd0a1a931f` |
| `production-build.log` | `9bac4d3ea772bc1cd4e6af719c7b5f16a0e57996e887d74f4647992605667f7b` |
| `docker-image-build.log` | `a858a5775598e03909ef725e9b8882da672eeb45edda705a31af82363e4555d4` |
| `migrations.log` | `761ae9be4edc75d9dae4290d603e8c7780deaa07a670efc6f6c90d6a7d6ffb19` |
| `fixture-fingerprint-baseline.log` | `f72c4b3ae25a25015741a516f2cde4e6e657bee1ffde21ed06bf3e1dfbfbc42a` |
| `fixture-fingerprint-after.log` | `f72c4b3ae25a25015741a516f2cde4e6e657bee1ffde21ed06bf3e1dfbfbc42a` |
| `runner script (review-time hash; not recorded by the execution manifest)` | `7f8047be183ebbd30279eec5ab298172bd71c2e275a70ec464e8e9844e3b8e16` |
| `sanitized excerpt derivative before the 2026-12-11 CI addendum (historical hash)` | `e8ce0df8544c2481db06c00579194360c1fc502ea35ef0b32154991a1af18245` |
| `current sanitized excerpt derivative (working tree; includes historical aae0 excerpts and the 2026-12-11 integrated CI summary)` | `1834b24768a1bd4b70feefb363ab8fab7fa5218f75a581abb918feee12e95ca9` |

The runner-script digest was calculated during this evidence review from the retained run-scoped local runner file; its machine-specific path is omitted. It is not an execution-time hash, and the manifest does not bind that file cryptographically to the run. Its observed modification time was `2026-12-10T00:40:13+07:00`, before the first timed step, but that alone is not cryptographic provenance.

## Scope and remaining acceptance work

For the historical `aae0` execution, the unrecorded top-level process exit and missing full ephemeral container ID remain evidence limitations. Those limitations do not apply to the separately reported 2026-12-11 `7b6830` run, which records both. Neither run itself verifies an exact current production release, deployment, final UAT, security disposition, migration compatibility with an older runtime image, rollback, restore, or signed Final Product DoD. The separate Team 47 decision recorded on 2026-12-12 is **ACCEPT WITH CONDITIONS** for `c6c86bb` / `eventcheck-00019-tfk` only, with 11 PASS / 4 PARTIAL / 0 FAIL; it is documented in the [Round 3 acceptance record](../../uat/final-delivery/round-3-acceptance-decision.md). `PDOD-10` is PASS only for scoped reproducibility on the integrated staging candidate. Overall product acceptance remains incomplete pending the separate Issue #99 gates, F-08 contract/FD-08 gaps, team/instructor disposition, and final release evidence.

## Integrated staging CI checkpoint — 2026-12-11

This is a separate GitHub Actions execution, not a rerun of the 2026-12-10 clean local Phase 2B procedure.

| Identity | Verified value |
|---|---|
| Current `sprint-3-staging` commit | `7b6830ea93cfb741d1eaa66e09130494ea6d8455` |
| Staging tree | `d45b7973ccf60049a9704ad7b33ab550656d30a2` |
| Main commit at refresh | `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` |
| Workflow / run | `CI & Docker Build` / [48728877368](https://github.com/Ttime52/EventCheck/actions/runs/48728877368) |
| Event | `pull_request` |
| PR head / base | `63c54c9e7f3fe3264a79eda88d5d5d6e24d40c62` / `3599ce7bedf20bb60dc7129515d133c9f8f9b4a3` |
| Generated merge | `9d868ce1660bb5e036873e1f749cd30713a5ed26`; parents are the head and base above; its tree matches `7b6830…` |
| Workflow conclusion | SUCCESS; all listed test/build/container jobs passed |

Verified CI stages and counts:

- Isolated CI PostgreSQL provisioning, Prisma generation/validation, migrations and synthetic seed: PASS.
- Server unit tests: 64 passed; 107 database-dependent tests skipped in this phase and separately executed by the integration step.
- Guarded PostgreSQL integration: 107 passed, including F-04 Organizer registration integration 7/7.
- Frontend tests: 40 passed; typecheck and production build: PASS.
- Playwright: 31 passed.
- Unified Docker image build: PASS. The CI image is not a retained registry artifact and has no production/runtime mapping.

Staging also contains the F-02 fetch mock test correction from PR #119 and PR #116 production clock changes. This CI confirms the integrated staging source tree only. It does not prove a deployed revision, independent UAT acceptance, production authenticated smoke, recovery/rollback, or final Product DoD. The original local Phase 2B run remains historical evidence for candidate `aae0…` only. At that historical pre-merge checkpoint, PR #113 remained at its earlier head pending integration; PR #113 was subsequently merged, as recorded in the Product DoD.

## Integrated-candidate local clean reproducibility — 2026-12-11

The exact integrated staging candidate was independently exercised in a clean detached worktree. The complete commands, exact test counts, environment, migration ledger, evidence hashes, security findings, image inspection, fixture cleanup, and restoration are recorded in the [candidate-specific run report](evidence/issue-100/phase-2b-integrated-clean-run-2026-12-11.md). The report distinguishes this local run from both the original `aae0` execution and CI run `48728877368`. The runner exit was 0 and cleanup passed. This is scoped reproducibility evidence only; it does not establish final release verification or acceptance.

## Revision-19 security reassessment checkpoint — 2026-12-12

This is a read-only security checkpoint, separate from the 2026-12-11 staging-candidate clean reproducibility run above. It does not update that run's candidate identity or claim a new test execution.

- **Accepted release:** source `c6c86bb626ade6ae1e977e4903841b159d3a28bf`; lockfile SHA-256 `5bbcf86be2777005b0920e5f922feeef990d3e953a48265fb5404162d3c12b3b`; Cloud Run revision `eventcheck-00019-tfk`; OCI index `sha256:b63e9530fdeb8089be2fc4956e922eb32b1fb8c91dc8f9c98e782989efdf7b7c`; Linux/amd64 platform digest `sha256:759ed030f724b36cf5e66e0b62a863297e60b301299889aa55996da37235d035`.
- **Audit chronology:** The initial registry-backed attempts were reported blocked by DNS ENOTFOUND. Their original command handoff/transcript was not located in this review, so exact start times and per-command exit codes cannot be independently confirmed here; this does not establish that those metadata were never recorded. Earlier captured audit-full.json and audit-prod.json remain available in the original security source export (directory eventcheck-security-audit.Ao7sAO). Read-only review rehashed them and the corresponding manual-retry files in directory eventcheck-audit-retry.hW2NSQ: both pairs are byte-identical, with the full and production hashes recorded below/in the linked evidence. These earlier JSON files contain auditReportVersion, vulnerabilities and metadata, with no error object; they are not raw transcripts proving the DNS-blocked attempts succeeded or explaining when/how those earlier JSON were obtained. The manual retry retains both JSON and two empty stderr files. Matching hashes verify file identity, not registry freshness. No missing transcript was reconstructed. The subsequent manual retry was reported at 2026-12-12 15:48:17–15:48:19 UTC on Node v24.14.0/npm 11.9.0. `npm audit --json` and `npm audit --omit=dev --json` each exited 1. Results were 2 critical, 4 high, 1 moderate across 7 full-audit package records, and 4 high package records in the production-filtered audit. Empty stderr captures and retained JSON files are under `/tmp/eventcheck-audit-retry.hW2NSQ/`; full JSON SHA-256 `77a22ebeab5b216c19eb54fc05fe51447a7917dbaed8d05c71a7cf582b84cfc4`; production-filtered JSON SHA-256 `084036785f5a961b695061b7169b37e57c47e285c80414d203c4891878c81fdc`. The retained earlier JSON and retry pairs were independently rehashed and compared byte for byte and match; matching hashes do not prove registry freshness.
- **Image method/result:** inspected the exact immutable platform digest by pulling it locally, exporting the stopped image filesystem, and reading package manifests only. The container was never started and no package code, production request, SQL, or database connection was executed. The rootfs export hash was `854ea84eea40d34df2d6ffa097e90e69e6b149e80829794633d0de29beba67f1`. The exact image contained all seven vulnerable audit package records at the versions in the inventory linked below; `@prisma/client@6.19.3` was also present but is not an affected audit record.
- **Reachability and disposition:** no advisory-specific function was demonstrated reachable through inspected serving HTTP paths. Deepmerge/Effect reachability through the production Prisma migration CLI remains **UNKNOWN** and requires review before the next migration-job execution. The 2026-11-27 temporary decision is historical and is not treated as revision-19 risk acceptance; the 2026-12-12 rollback/restore deferral is a separate decision. Current security risk disposition remains **PENDING**, with remediation/risk approver owners **TBD** and the 2026-12-13 reassessment checkpoint subject to grading availability. No fix or overall security PASS is claimed.

The temporary inspection image, container, rootfs export, and Docker config were removed. The rootfs, registry manifest response bodies, and a separate inspection transcript are **not retained**; do not recreate or cite them as retained evidence. See the [Issue #99 gate audit](issue-99-release-gate-audit.md) and [final technical debt inventory](final-technical-debt.md) for advisory mapping, reachability detail, verified controls, proposed remediation, and decision requirements.

## Live authenticated smoke checkpoint — 2026-12-13

The authorized live smoke is **PARTIAL / OPEN**: both synthetic roles and owned resource bodies were observed; wrong-role, cross-owner and cross-participant denial bodies were observed; two unauthenticated HTTP 401 statuses were captured. Both accounts signed out and Participant post-logout `/me` returned an UNAUTHENTICATED body. Authenticated numeric statuses and logout cookie-clearing headers were not captured; original pre-logout cookie replay was not executed, so original-session server invalidation remains NOT VERIFIED. See the [sanitized smoke consolidation](evidence/issue-99/issue-99-verification-closeout-2026-12-11.md#authenticated-smoke-evidence-consolidation--2026-12-13). No business data was mutated.

The retained integrated clean-run counts remain **242 executed tests passed** (64 server unit + 107 PostgreSQL integration + 40 client + 31 Playwright); the 107 database-dependent skips in the server-unit phase were separately executed by integration. This historical staging-candidate run is not relabelled as a new Production smoke or release test run.
