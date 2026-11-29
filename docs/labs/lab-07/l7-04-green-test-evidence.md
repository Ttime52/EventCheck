# L7-04 — Issue #74 implementation and GREEN evidence

## Revision and source identity

- Approved RED PR #86 head: `3ed550e2c1ec24562b79a05ca4bd41255f688a36`, approved and merged into `sprint-2-staging`.
- Original RED commit: `46a0ae338ab42a2af0d6cd34929e7d3d876b0316`.
- Implementation branch/base: `feature/74-l7-04-implementation-green`, starting HEAD `7dc10791f9a44c11a905acd315b5a491de65d6b2` (PR #86 merge).
- All four owner-provided GREEN logs record tested HEAD `7dc10791f9a44c11a905acd315b5a491de65d6b2` and the same uncommitted working-tree status.
- Approved L7-03 test source SHA-256 before and after implementation: `bc92d295f39c2032903294c49504462d459be3d79904614fcb68c0379a33db86` (unchanged).
- Pre-change auth SHA-256: `1fd92dd7b5f3c7ad6f19ad56c42fc5d18044c0c6ad0c97541dee74b6b1a5a486`.
- Post-change auth SHA-256: `81cc10fda6d5cd52d4d371896232bef7ea5df9295cc37443f63f6a4dbfe97231`.

## Implementation

The sole production change in `server/src/auth.ts` is:

```diff
-const IDLE_MS = 30 * 60 * 1000;
+const IDLE_MS = 15 * 60 * 1000;
```

`ABSOLUTE_MS` remains eight hours. Both existing expiry comparisons consume `IDLE_MS`, retaining rejection at exactly the cutoff. Session invalidation, cookie clearing, guarded activity refresh, routes and session persistence are unchanged. No schema or migration change was made.

## Owner-executed verification — 29 November 2026, Asia/Bangkok

The logs identify `E2E_DATABASE_URL` loaded from `.env`, and confirm `127.0.0.1:5433/eventcheck_test?schema=public` by a read-only database/schema identity query before each run. All report exit 0, no signal, process error or timeout.

| Verification | Command | Result | Evidence |
| --- | --- | --- | --- |
| Exact boundary | `npm run test --workspace server -- src/l7-auth.integration.test.ts --no-file-parallelism -t TEST-L7-01-02` | 2 passed; 10 filtered; exit 0 | [exact-green log](evidence/l7-04/exact-2026-11-29T04-17-11-359Z.txt) |
| Complete Lab 7 suite | `npm run test --workspace server -- src/l7-auth.integration.test.ts --no-file-parallelism` | 12 passed; 0 failed; 0 skipped; exit 0 | [suite-green log](evidence/l7-04/suite-2026-11-29T04-17-24-685Z.txt) |
| Preserved behavior | `npm run test --workspace server -- src/l7-auth.integration.test.ts --no-file-parallelism -t 'TEST-L7-01-01|TEST-L7-01-04|TEST-L7-01-05|TEST-L7-01-06|TEST-L7-01-07'` | 5 passed; 7 filtered; exit 0 | [preserved-green log](evidence/l7-04/preserved-2026-11-29T04-17-31-273Z.txt) |
| Existing F-01 regression | `npm run test --workspace server -- src/auth.integration.test.ts --no-file-parallelism` | 7 passed; 0 failed; 0 skipped; exit 0 | [F-01 regression log](evidence/l7-04/baseline-2026-11-29T04-17-36-916Z.txt) |
| Typecheck | `npm run typecheck` | PASS, server and client; exit 0 | [static checks](evidence/l7-04/static-checks.txt) |
| Runner syntax | `node --check server/scripts/l7-03-red-check.mjs` | PASS, exit 0 | [static checks](evidence/l7-04/static-checks.txt) |
| Whitespace | `git diff --check` | PASS, exit 0 | [static checks](evidence/l7-04/static-checks.txt) |

These GREEN commands were invoked through a temporary local helper derived from the L7-03 runner to use the L7-04 evidence destination and issue identifier. The helper was removed afterward. The log headers preserve each underlying npm argument vector; the helper did not alter the test source or assertions. Its verification evidence is distinct from the original RED logs.

## RED-to-GREEN comparison

The same test source was used: L7-03 and all GREEN logs record matching SHA-256 `bc92d295f39c2032903294c49504462d459be3d79904614fcb68c0379a33db86`.

| STS | Original RED result | GREEN result |
| --- | --- | --- |
| TEST-L7-01-01 | 1 pass | Pass in 12-case suite and 5-case preservation run |
| TEST-L7-01-02 | 2 expected failures: HTTP 200 instead of 401 | 2/2 pass in exact-boundary run and full suite |
| TEST-L7-01-03 | Expected failure: eligible registration returned 201 instead of 401 | Pass in full suite |
| TEST-L7-01-04 | Pass | Pass in full suite and preservation run |
| TEST-L7-01-05 | Pass | Pass in full suite and preservation run |
| TEST-L7-01-06 | Pass | Pass in full suite and preservation run |
| TEST-L7-01-07 | Pass | Pass in full suite and preservation run |
| TEST-L7-01-08 | 4 expected failures: protected operations returned 200/201 instead of 401 | Pass in full suite |

The full 12/12 passing run proceeds beyond each former RED status assertion. Thus that run verifies the associated expected 401 `UNAUTHENTICATED` response, cookie clearing, persisted invalidation time, unchanged `lastActivityAt` and `absoluteExpiry`, and unchanged protected domain state where asserted. It also executes the public access, role/ownership, logout/replay and valid-session preservation checks. No claim is made beyond assertions present in the test source.

## Scope and cleanup limitations

The test source hash is unchanged; the production diff is limited to the one-line timeout constant. The user-supplied logs and `implementation-diff.txt` show no schema, migration, CI, existing test or unrelated feature change. The temporary runner is absent.

The logs demonstrate the database target and successful test exits. The supplied evidence directory does not include a post-GREEN read-only database cleanup query, so cleanup after these four GREEN runs has not been independently verified from the available artifacts. Test teardown code was not modified. No L7-03 cleanup evidence is substituted for this missing post-run check.

At the original GREEN evidence capture, the guarded integration runner and CI did not yet include `src/l7-auth.integration.test.ts`; adding the suite to `server/scripts/integration-check.mjs` belonged to L7-05 / Issue #75. This paragraph records that checkpoint only. L7-05 later integrated the suite and ran it in CI, as recorded in [regression/integration evidence](regression-integration.md). The original GREEN run itself does not claim full F-01–F-08 regression, frontend auth checks, browser, restart, production build or Docker verification.

**Status at original L7-04 evidence capture:** GREEN implementation and the specified L7-03 GREEN/F-01 tests passed; L7-05 integration and broader regression/release gates were then pending. This sentence preserves that historical checkpoint, not current L7-05 status.

**Subsequent status update (2026-11-29):** L7-05 was completed and reviewed in PR #88, merged into `sprint-2-staging` at `45f56764c2bd2dd2641edc9da4566efa63eae548`, with successful CI run [#46230445422](https://github.com/Ttime52/EventCheck/actions/runs/46230445422). This follow-up does not alter the original GREEN execution results above. The `main` release and Cloud Run deployment remain under Issue #76.
