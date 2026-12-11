# Issue #100 Phase 2B — Sanitized Execution Excerpts

This file preserves excerpts from the earlier candidate `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`; it is historical and is not the 2026-12-11 integrated-candidate run. See the separate [integrated clean-run evidence](phase-2b-integrated-clean-run-2026-12-11.md).

These are short, manually selected excerpts from retained raw outputs for run `20261209t17401796838030z-000b4f0fb856581389d0b7dd2afffa47`. They are not newly executed output. Identifiers, credentials, environment values, and unnecessary machine-specific details are omitted. The run manifest and source logs remain outside the repository in a run-scoped local temporary evidence directory identified by that run ID; they are not committed or publicly available here.

## Candidate, target, and run timing

Source: `run-manifest.txt`; source SHA-256 `5718c23f6a997482e6a81b8b844711284fd1d8fc89b7c25089c22852929e1fb7`.

```text
candidate=aae0d695b3d9cb914d6f9e252eb70d52095bebf0
head=aae0d695b3d9cb914d6f9e252eb70d52095bebf0
working_tree=detached-clean-at-candidate
docker_context=desktop-linux
database identity: eventcheck_test/public
```

First timed step: `2026-12-09T17:40:30Z`; cleanup completion: `2026-12-09T17:41:22Z`. This is the manifest's 52-second step-and-cleanup window only. Runner invocation start and total wall-clock duration were not captured. The run-ID timestamp is not treated as process start. The manifest has 44 timed steps, each recorded with `exit=0`, `verification_steps_all_zero=1`, `cleanup_started ... original_exit=0`, and `cleanup_failure=0`. A separate top-level process exit code was not recorded.

## Unit, integration, browser, and build excerpts

The exact UTC start/end and command exit code below are copied from the source manifest; test/build output excerpts are from corresponding raw logs.

| Check and command | Manifest UTC start–finish; command exit | Actual output excerpt | Source log SHA-256 |
|---|---|---|---|
| Runtime | `node --version` / `npm --version`; `17:40:30Z`; 0 each | Node `v24.14.0`; npm `11.9.0`. These are observed run versions, not project pins. | `node-version.log`: `66067cd148ad9719b8fd48e9e233a4dcfa29b9a5e449f9463f9f6b0fb2c58ada`; `npm-version.log`: `d9f29f5aab43c8c1a8d6acc856e258b89735f541aa5e1f07b39a62f28bfa8d06` |
| `npm ci` | `17:40:31–17:40:35Z`; 0 | Fresh install completed in detached candidate worktree. | `b568313421fd77f431c9d549aaec76a76788fea6dda9ff22c216b08bcdfbe71e` |
| Prisma generate — `npm run prisma:generate` | `17:40:39–17:40:40Z`; 0 | Prisma Client v6.19.3 generated. | `ed1196557664b61265398367000dda9bb05c3066b1af32a3f054e880d4a1f9b4` |
| Prisma validate — `node server/scripts/guarded-db-command.mjs -- npm run prisma:validate` | `17:40:40Z`; 0 | Prisma schema valid; guarded database identity was `eventcheck_test/public`. | `b8e0ba6acbce397dd9e68afa530fdf40a7d75cd384bee1632255cc2c556bd916` |
| Synthetic seed — `node server/scripts/guarded-db-command.mjs -- npm run db:seed --workspace=server` | `17:40:41–17:40:42Z`; 0 | Two synthetic seed accounts; identifiers and credentials omitted. | `95824e3ddc9d49456d4a79a450be1dcd6b360c953aa862fea41641dfae8f3894` |
| Server unit — `env -u DATABASE_URL -u E2E_DATABASE_URL npm test --workspace=server -- --run` | `17:40:42–17:40:44Z`; 0 | Test Files: 9 passed / 11 skipped (20); Tests: 64 passed / 107 skipped (171). | `b148d00e6adb57b8c83847c6caba5e923526760b1b54e72b4d38ce533c2d8e18` |
| Client unit — `npm test --workspace=client -- --run` | `17:40:44–17:40:45Z`; 0 | `Test Files  3 passed (3)`; `Tests  40 passed (40)` | `c437063d3c2ed438c47293c405021d8261711b9240bebfe147cafd54068b8be7` |
| Prisma migrations — guarded `prisma migrate deploy` | `17:40:40–17:40:41Z`; 0 | All seven checked-in migrations applied to isolated `eventcheck_test/public`. | `761ae9be4edc75d9dae4290d603e8c7780deaa07a670efc6f6c90d6a7d6ffb19` |
| PostgreSQL — `node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace=server` | `17:40:49–17:41:00Z`; 0 | `Test Files  11 passed (11)`; `Tests  107 passed (107)`; no failed or skipped tests. Suite counts: auth 7; L7 auth 12; events 7; public events 5; registration 12; organizer registrations 7; F-05 13; F-06 16; F-07 17; F-08 7; production provisioning 4. | `aad6c141e63450e0d2310b7d6498af7edbd692a3c2a4c6b817db78b010969bb6` |
| Playwright — `npm run test:e2e` | `17:41:00–17:41:12Z`; 0 | `Running 31 tests using 5 workers`; `31 passed (11.2s)` | `830c97bec0b24386c06a125e1779157fd44ad72a8c36f8f2c6085c99a4635c5f` |
| Typecheck — `npm run typecheck` | `17:40:45–17:40:47Z`; 0 | Server and client TypeScript checks completed. | `cada180582e7c12412b2e393057c035ee3683ce2548e8483daa9fbfd0a1a931f` |
| Production build — `npm run build` | `17:40:47–17:40:49Z`; 0 | Server `tsc` passed; Vite `✓ built in 452ms`. Vite emitted a non-blocking warning that a minified JS chunk exceeded 500 kB. | `9bac4d3ea772bc1cd4e6af719c7b5f16a0e57996e887d74f4647992605667f7b` |
| Local Docker build — `docker --context desktop-linux build --tag <run-scoped-local-tag> .` | `17:41:12–17:41:14Z`; 0 | BuildKit completed; local manifest-list digest recorded below. | `a858a5775598e03909ef725e9b8882da672eeb45edda705a31af82363e4555d4` |

## Prisma and local image build

Source `migrations.log` SHA-256: `761ae9be4edc75d9dae4290d603e8c7780deaa07a670efc6f6c90d6a7d6ffb19`.

```text
20261113210000_f01_authentication
20261114150000_f02_event_publishing
20261115090000_f03_registration_foundation
20261115120000_registration_restrict_delete
20261122173000_user_login_identifier_case_insensitive_unique
20261124120000_f05_registration_deadline
20261125160000_f06_cancellation_attendance_guard
All migrations have been successfully applied.
```

The versioned migrations ran only against the disposable, guarded `eventcheck_test/public` database. No production migration job ran. Guarded identity log SHA-256 is `e06f2b38ce60f64706869e820a250481790a9dc0bb38bc755154e836610df225`; bounded PostgreSQL readiness log SHA-256 is `cf7a411ee7013b6377bf08596374c6be2280e84c6fa6d15fc5421e2213de513e` (`ready_attempt=2/30`).

Source `docker-image-build.log` SHA-256: `a858a5775598e03909ef725e9b8882da672eeb45edda705a31af82363e4555d4`.

```text
docker --context desktop-linux build --tag <run-scoped-local-tag> .
#30 exporting manifest list sha256:4fcd1e3d48b999c029ff3e0b1d3e5dbe1ba61f60abc9a0d1781fcbd967d0b4a0 done
#30 DONE 0.1s
```

The manifest records this build step exit 0. The local image/tag was removed during run-scoped cleanup; it was not pushed or deployed.

## Fixture and cleanup excerpt

Source baseline and final logs each have SHA-256 `f72c4b3ae25a25015741a516f2cde4e6e657bee1ffde21ed06bf3e1dfbfbc42a`.

```text
Attendance|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
Event|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
Registration|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
Session|0|4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945
User|2|fef3146727e7620b38d31ec3865eeb045a11c98122d74913fa81f55f7f577e14
```

The same rows and fingerprints appear in the baseline and final snapshots. The runner's documented algorithm in the retained source is Node `crypto.createHash("sha256")` over `JSON.stringify` of each table's `to_jsonb` rows ordered by `id`; it is not SQL `md5()`. The post-seed baseline proved `Session` had zero rows, so the guarded cleanup removed 32 sessions created by this test run before recomputing the final fingerprint.

Sanitized cleanup lines from the manifest:

```text
cleanup_started=2026-12-09T17:41:14Z original_exit=0
run_created_sessions_removed=32
cleanup_step=run-owned-session-cleanup started=2026-12-09T17:41:14Z finished=2026-12-09T17:41:14Z exit=0
fixture_database_fingerprint=UNCHANGED
cleanup_step=fixture-audit-before-disposal ... exit=0
cleanup_step=compose-project-down ... exit=0
cleanup_step=exact-image-remove ... exit=0
cleanup_step=restore-original-postgres ... exit=0
cleanup_step=exact-worktree-remove ... exit=0
cleanup_step=exact-env-file-remove ... exit=0
cleanup_finished=2026-12-09T17:41:22Z cleanup_failure=0 worktree_preserved=0
```

The original PostgreSQL container's ID, named volume, mount, network, published port, restart policy, and healthy state matched the recorded pre-run identity after restoration. Before/after container, volume, and network snapshots matched. The successful manifest identifies the run-scoped Compose project and volume; it does not record the full ephemeral container ID.

## Earlier attempts retained as history

The raw manifests for the two unsuccessful attempts remain in their original run-scoped temporary evidence directories and are not rewritten or committed. Their recorded SHA-256 values are `edca48ddbef5f2c41b3a26cebaa59b567fa5587224c6a40e761715c7c4f8a7d4` (invalid uppercase Compose project name; setup failed before database/tests) and `1ba9ddec897351bf347c33dd7167cb0e5afecc4972fffc0114393ccba1a5f5de` (verification commands passed, then cleanup correctly failed because 32 test-created Sessions remained). The latter was a fixture-cleanup limitation in that run, not evidence of a product defect. The first attempt's clean detached worktree was preserved temporarily and is intentionally not removed by this documentation task; its machine-specific path is omitted.

## Provenance and hash scope

Source-log hashes above were recalculated from retained raw files during review. This Markdown file is a sanitized derivative; calculate and record its own SHA-256 only after its content is finalized. The executed runner is retained as a run-scoped local evidence file; its machine-specific path is omitted, and its digest was not stored in the run manifest. Review-time SHA-256 of that file: `7f8047be183ebbd30279eec5ab298172bd71c2e275a70ec464e8e9844e3b8e16`. That review-time digest does not cryptographically bind the script to the execution. No raw environment file, credential, token, or private key is reproduced here.

## Separate integrated-staging CI excerpt — 2026-12-11

Source: completed GitHub Actions run [48728877368](https://github.com/Ttime52/EventCheck/actions/runs/48728877368), workflow `CI & Docker Build`, PR event. Tested generated merge `9d868ce1660bb5e036873e1f749cd30713a5ed26` (head `63c54c9e7f3fe3264a79eda88d5d5d6e24d40c62`, base `3599ce7bedf20bb60dc7129515d133c9f8f9b4a3`). Its tree `d45b7973ccf60049a9704ad7b33ab550656d30a2` matches merged staging commit `7b6830ea93cfb741d1eaa66e09130494ea6d8455`.

The following is a **normalized and sanitized summary**, not a verbatim transcript. The source log consists of per-suite CI lines; it does not print one aggregate `11 passed / 107 passed` line for PostgreSQL. The 11-suite/107-test totals below are sums of the individual suite results. The downloaded source log was checked on 2026-12-11 and has SHA-256 `6b1bd4b9218ebd335b515c19d37c74c4e66411c67c9b902458d95e61fddf6c10`.

```text
Isolated PostgreSQL database ready: eventcheck_test/public
Running PostgreSQL integration suite: src/organizer-registrations.integration.test.ts
Test Files 1 passed (1)
Tests 7 passed (7)
PostgreSQL integration: 11 individual suite invocations passed; 107 individual tests passed in total
Frontend Test Files 3 passed (3)
Frontend Tests 40 passed (40)
Playwright 31 passed
Backend unit Tests 64 passed; 107 database-dependent tests skipped
Typecheck/build step: success
Build unified production Docker image: success
Workflow conclusion: SUCCESS
```

The source log identifies `src/f08.integration.test.ts` and its seven named tests, including TEST-F08-02, TEST-F08-01/04, TEST-F08-05, Issue #92 Scenarios A–C, and TEST-F08-04's uncommitted-insert snapshot case; all seven passed. The sanitized summary is separate from the historical local runner manifest. CI output redacted its database URL; no credentials or secret values are included. It does not establish that a local clean-environment Phase 2B runner was executed against this integrated tree.
