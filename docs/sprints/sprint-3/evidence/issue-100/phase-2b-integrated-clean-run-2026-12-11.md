# Issue #100 Phase 2B — Integrated Candidate Clean Reproducibility Run

**Result:** PASS for the scoped clean-environment reproducibility run on the exact integrated staging candidate. This result is not final product acceptance, release approval, deployment verification, independent UAT acceptance, or recovery evidence.

## Identity and environment

| Item | Verified value |
|---|---|
| Candidate commit / tree | `7b6830ea93cfb741d1eaa66e09130494ea6d8455` / `d45b7973ccf60049a9704ad7b33ab550656d30a2` |
| Relationship to main | `main`=`5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`; distinct commit identity. The candidate is the merged staging tree, not a new main/release commit. |
| Detached checkout | Clean before install; exact candidate and tree; temporary worktree removed after successful cleanup. |
| Run ID / UTC window | `20261211T073734Z-0fa914faed61eea5c2409996af460ca4`; 2026-12-11 07:37:34–07:39:11 UTC (14:37:34–14:39:11 ICT). |
| Host runtime | Node `v24.14.0`; npm `11.9.0` (observed versions, not project pins). |
| Package lock | `package-lock.json` SHA-256 `5bbcf86be2777005b0920e5f922feeef990d3e953a48265fb5404162d3c12b3b`. |
| Docker | Context `desktop-linux`; disposable project `eventcheck-issue100-p2b-20261211t073734z-0fa914faed61eea5c2409996af460ca4`; PostgreSQL bound to loopback `127.0.0.1:5433`. |
| Database | Guard confirmed `eventcheck_test/public`; database migration ledger: 7 total, 7 finished, 0 rolled back. The unrelated existing development database was not queried or migrated. |
| Run-owned PostgreSQL container | Full ID `f7d46a985a1e8f16ad74bb6d36b1ac22e0f3b6d60ae052d3419222ce5467f2e8`; the runner manifest held the shortened `docker ps -q` ID, and a read-only Docker event query supplied the full ID after cleanup. Its project-scoped volume and network were removed after verification. |
| Runner / overall result | Temporary runner SHA-256 `ea3730aa8146572e85fe4f1b8fb3f5b3a84d909f7468117b897d27646495f416`; manifest records `runner_exit=0`, no verification failures, and no cleanup failures. |

Portable sanitized representation of the historical recorded commands (temporary local paths omitted; command options and semantics retained): `python3 "$RUNNER_SCRIPT"`, where `RUNNER_SCRIPT` represents the runner script used during that execution, and `docker --context desktop-linux build --pull=false --tag eventcheck-issue100-p2b-20261211t073734z-0fa914faed61eea5c2409996af460ca4:7b6830ea93cfb741d1eaa66e09130494ea6d8455 "$WORKTREE"`, where `WORKTREE` represents that run's clean detached checkout. This is a sanitized historical command representation, not a claim that the original runner remains available or that these commands are directly reproducible from retained artifacts. It is not byte-identical to the original command text. The raw runner and worktree paths are intentionally omitted; their recorded run ID and source commit remain above.

## Executed checks

All listed commands ran in the clean detached checkout. Database-backed commands used the existing `guarded-db-command.mjs` safety guard and the isolated database above. `npm audit` nonzero results are advisory findings, not runner/test failures; the runner deliberately recorded those audits and continued.

| Check | Command | Result and observed count | Exit |
|---|---|---|---:|
| Clean dependency install | `npm ci` | PASS | 0 |
| Prisma Client | `npm run prisma:generate` | PASS | 0 |
| Prisma validation | `node server/scripts/guarded-db-command.mjs -- npm run prisma:validate` | PASS; guard identified `eventcheck_test/public` | 0 |
| Versioned migrations | `node server/scripts/guarded-db-command.mjs -- npm exec -- prisma migrate deploy --schema server/prisma/schema.prisma` | PASS; seven existing migrations applied | 0 |
| Migration status / ledger | `node server/scripts/guarded-db-command.mjs -- npm exec -- prisma migrate status --schema server/prisma/schema.prisma`, then read-only guarded ledger count | PASS; schema up to date; 7 finished, 0 rolled back | 0 |
| Synthetic seed | `node server/scripts/guarded-db-command.mjs -- npm run db:seed --workspace=server` | PASS; two synthetic users only | 0 |
| Server unit | `npm test --workspace=server -- --run` with database URL variables removed | PASS; 64 passed, 107 database-dependent tests skipped; 9 files passed, 11 skipped | 0 |
| Client unit | `npm test --workspace=client -- --run` | PASS; 40/40 across 3 files | 0 |
| PostgreSQL integration | `node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace=server` | PASS; 107/107 across 11 files; 0 failed, 0 skipped. F-04 7/7. | 0 |
| Playwright | `npm run test:e2e` | PASS; 31/31 | 0 |
| Typecheck | `npm run typecheck` | PASS | 0 |
| Production build | `npm run build` | PASS | 0 |
| Local Docker image | Exact command recorded above | PASS; local image ID `sha256:f6b356d5b82725fb6d023ac1fe854ec9c41255f80b62f816b6bc6b858ddf4eeb`; exact run tag removed after inspection; not pushed/deployed | 0 |
| Full dependency audit | `npm audit` | Nonzero because 7 vulnerable package records were reported: 2 critical, 4 high, 1 moderate | 1 |
| Production-filtered audit | `npm audit --omit=dev` | Nonzero; 4 high vulnerable package records | 1 |

The PostgreSQL suites comprised auth 7, events 7, public events 5, registration 12, organizer registrations 7, F-05 13, F-06 16, F-07 17, F-08 7, L7 auth 12, and production provisioning 4. The Playwright execution included TEST-F08-07. The server unit skips are separately covered by the PostgreSQL integration run; they are not server-unit passes.

## Fixture baseline and cleanup

Immediately after synthetic seeding, `Attendance`, `Event`, `Registration`, and `Session` each had zero rows; `User` had two synthetic rows. The five table fingerprints were checked again after tests and cleanup and matched the baseline exactly. The post-cleanup output was:

```text
Attendance|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
Event|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
Registration|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
Session|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
User|2|42dbfe92a9834bffdd9d66d1f34403fb3e8d3a1ec5c205f1926304852ef76c05
```

The initial empty `Session` baseline established test ownership; cleanup removed 32 run-created Sessions through the database guard. All five final table counts and fingerprints matched. The disposable project, volume, network, and image tag were removed. The original container `eventcheck-postgres-1` (ID `f4070893b50cbeed23e8283d5e341e0a5fd87b1945099703eb3d7887c6cbb661`) was restarted and returned healthy with its original named volume, mount, network, published port, restart policy, and ID. Pre/post container, volume, and network inventory snapshots have identical SHA-256 `b27767d6a059d5e875714f4a0181a9efb62ae4a6a20ade829cdfc353e4f8de20`. No development database contents were read. A related `node:24-alpine` base image was pulled because it was absent and retained for future local builds; no unrelated image/container/volume was removed.

## Fresh security observations

The full audit reported seven affected package records: two critical, four high, and one moderate. The production-filtered audit reported four high records. The candidate lockfile versions and current audit evidence are summarized below. Counts are affected package records, not distinct advisories or proof of exploitability in EventCheck.

| Package / candidate lockfile version | Audit severity and advisory | Dependency classification | Local image inspection | Applicability and evidence limit |
|---|---|---|---|---|
| `vitest` 3.2.7 | Critical package record; its vulnerable dependency chain includes the `@vitest/mocker` and `tinypool` findings below | Direct server development/test dependency | Present; image version was not inspected | Test tooling exposure is confirmed in the local image. No reachable application exploit was demonstrated. |
| `@vitest/mocker` 3.2.7 | Moderate; GHSA-82fw-gwwq-j7x9 and GHSA-qxg6-89mg-rqv8 | Transitive under Vitest; development/test tooling | Present; image version was not inspected | Advisory applies to mock tooling; runtime exploitability in EventCheck was not demonstrated. |
| `tinypool` 1.1.1 | Critical; GHSA-5gmw-xhrv-c9v3 and GHSA-85c8-ppgw-ccpr | Transitive under Vitest; development/test tooling | Present; image version was not inspected | Worker/test tooling is present in the local candidate image. No application request-path exploit was demonstrated. |
| `prisma` 6.19.3 | High package record; audit suggests Prisma 7.10.1 | Direct server development CLI/tooling dependency | CLI absent | Audit record is retained; the local image inspection found the CLI absent. A major upgrade has Prisma/schema/build compatibility risk. |
| `@prisma/config` 6.19.3 | High; inherits `deepmerge-ts` and `effect` findings | Transitive Prisma configuration/tooling dependency | Present; image version was not inspected | Package presence is confirmed, but advisory reachability from application request paths was not demonstrated. |
| `deepmerge-ts` 7.1.5 | High; GHSA-ggr8-5vv4-36mx | Transitive through `prisma > @prisma/config` | Not individually checked | The advisory concerns stack exhaustion on recursive object graphs. Image presence and application reachability were not verified. |
| `effect` 3.21.0 | High; GHSA-7589-6fvf-x4pw | Transitive through `prisma > @prisma/config` | Not individually checked | The advisory concerns ReDoS in `Schema.TemplateLiteral`. Image presence and application reachability were not verified. |

The audit logs are retained as human-readable text, not raw JSON. Both audit commands exited 1 according to the run manifest. No raw JSON is available to validate. The audit-suggested parent upgrades are major-version changes; compatibility must be assessed in a separate reviewed change. No dependency change or team risk acceptance is represented here. The team/release owner must record a current decision and reassessment by 2026-12-13, subject to grading availability. Deployment/release disposition remains pending that decision; this report does not accept the risk.

Inspection of the locally built image found `vitest`, `@vitest/mocker`, `tinypool`, `@prisma/config`, `typescript`, and `tsx` present under `/app/node_modules`; the `prisma` CLI package was absent. This confirms development/testing tooling is present in this locally built candidate image. It does not identify the contents of an Artifact Registry or Cloud Run image. The advisories remain unresolved; no remediation or team risk acceptance is claimed. See [technical-debt inventory](../../final-technical-debt.md) for required security disposition.

## Earlier setup attempts on 2026-12-11

Three runner attempts preceded the successful run. They are harness/setup incidents, not candidate test failures; none ran database tests or stopped the original PostgreSQL container:

1. Run `20261211T072521Z-28f09377896aef5a9cfa3bd814c9da85` stopped before Docker setup because a generated output path already existed.
2. Run `20261211T072602Z-53d03a3d95ec20c4c4c1218a48061b1e` stopped before worktree setup because the local `node:24-alpine` base image was not cached.
3. Run `20261211T072714Z-7e7b0e2a244759c015ab43a614a819ee` completed clean install, Prisma generation, and browser installation, then the misplaced guarded validation step ran before the disposable database was created and correctly refused connection. The original PostgreSQL container was not stopped; no database contents were accessed. The runner was corrected so guarded validation happens only after disposable database identity verification.

Their raw logs/manifests remain in separate run-scoped local temporary evidence directories named for their respective run IDs. They are outside the repository, are not committed or publicly available here, and are excluded from successful run counts; they remain preserved as harness history.

## Raw evidence provenance and hashes

Raw logs and the manifest remain outside the repository in a run-scoped local temporary evidence directory identified by run ID `20261211T073734Z-0fa914faed61eea5c2409996af460ca4`. They are not committed or publicly available here. The evidence below records the SHA-256 of each retained file; the command environment file was removed and is not retained. `run-manifest.txt` SHA-256: `613ec3e6f118b68ed1964e847eaf28cde8df03f8876b7d9f65f5bfa1907280d2`.

| File | SHA-256 |
|---|---|
| `npm-ci.log` | `b568313421fd77f431c9d549aaec76a76788fea6dda9ff22c216b08bcdfbe71e` |
| `prisma-generate.log` | `d0f5729395ca59ca8fbade1fa90f753bb3951e41af0330afdde579d494b0459c` |
| `prisma-validate.log` | `c53d84e351f1033a2d658c5640231e120ad1bc2d6fd90f578de22ccda886928e` |
| `migration-deploy.log` | `b0bc2f954aa5f0ccad5d2e81f6e97e70bf35873c5436f5afab3ccc8b9f70b8a0` |
| `migration-status.log` | `16f0b3be9c6c54b69f66a09bba52eb7b043e8b308b5cd99ec10a7fed8ee563a0` |
| `migration-ledger-count.log` | `32c291b140b13bcfc8f51ab07d662fc37406b2c410d5867fa835e516f4dcd06e` |
| `seed.log` | `95824e3ddc9d49456d4a79a450be1dcd6b360c953aa862fea41641dfae8f3894` |
| `baseline-fingerprint.log` and `after-cleanup-fingerprint.log` | `5f4f44ceee26e21529db45e1154634aeb1883eb0073c90740c4f35774bb81d9a` each |
| `server-unit.log` | `991bade72656ab82ef377acfc8ba67fb8650058e3238421c6c336558cedea4f9` |
| `client-unit.log` | `68fe5cec09ae4ad6114ae67153b55f4d97fd2b146d77897dc8bd7bef5d1d4d26` |
| `postgres-integration.log` | `6e2526a94f58e089f588443b7f462dca747a8dccc65b243d93dd34c51b082810` |
| `playwright-e2e.log` | `1c97feb9de51db9bf46fc985acd0fa9f73f40187a64fb35899290c37d0f15d34` |
| `typecheck.log` | `cada180582e7c12412b2e393057c035ee3683ce2548e8483daa9fbfd0a1a931f` |
| `production-build.log` | `d58a5dd3d6005687ef755e07d987def75bbddaea56b9ca8be6ca77056ae0908b` |
| `docker-image-build.log` | `3458f448ccf620738a76133210d7935322e43afa207014e5a48355b7bdccffed` |
| `runtime-image-tooling-inspection.log` | `ca6fd649c6a88021a8804d9feb87816bf24ac263c7e2e6f732f5ffe4383984b6` |
| `npm-audit.log` / `npm-audit-production.log` | `474234c499e33d87f6c278850d8aa03d0120b7a4e6d8915e884d2317c8c15ea2` / `ca587054fceae27c78659df6df92448f5483e1d8df0b7130b70b12e8e2ba38ac` |
| Pre/post Docker inventory snapshots | `b27767d6a059d5e875714f4a0181a9efb62ae4a6a20ade829cdfc353e4f8de20` each |

## Limitations and disposition

This run establishes clean local reproducibility only for integrated staging commit `7b6830…`. It does not make that staging tree the final release candidate, prove that production serves it, or itself constitute independent UAT. A later Team 47 decision records **ACCEPT WITH CONDITIONS** for `c6c86bb` / `eventcheck-00019-tfk` only (11 PASS / 4 PARTIAL / 0 FAIL); see the [Round 3 acceptance record](../../../../uat/final-delivery/round-3-acceptance-decision.md). This run also does not close unresolved FD-08 assertions, accept Draft F-08 v0.8, disposition dependency/image security risk, verify a restore or rollback, or establish final Product DoD. It remains scoped reproducibility evidence, not final deployed-product acceptance.

### Evidence limitations

- The run manifest records `runner_exit=0`, `verification_failures=[]`, and `cleanup_failures=[]`; the external shell/process capture of the runner's top-level exit code was not retained. The independent top-level exit therefore cannot be verified from retained evidence.
- The manifest records runner SHA-256 `ea3730aa8146572e85fe4f1b8fb3f5b3a84d909f7468117b897d27646495f416`, but the runner source was not retained, so that hash cannot be recomputed or independently tied to source contents.
- Raw `npm audit --json` outputs are unavailable. The retained human-readable audit logs and manifest record `npm audit` and `npm audit --omit=dev` exit codes of 1; JSON validity and complete machine-readable fields cannot be checked.
- The local image inspection resolved package presence only. It did not record installed versions for packages found in the image. Candidate lockfile versions above are not claimed as independently inspected image versions.
- The external Artifact Registry and Cloud Run images were not inspected. The audit and image observations do not demonstrate exploitability, deployed-image contents, risk acceptance, or release approval. Security disposition remains pending a team/release-owner decision.

The successful integrated staging verification remains scoped to `7b6830…`. Production deployment evidence is recorded separately; Team 47's later conditional UAT acceptance is scoped to revision 19. Recovery/rollback, security disposition, and final Product DoD/team sign-off remain open.
