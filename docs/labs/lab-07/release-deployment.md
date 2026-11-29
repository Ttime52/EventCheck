# L7-06 — Release and deployment readiness

**Status at documentation update (2026-11-29):** PR #89 is open from `sprint-2-staging` to `main`. Its current head before this documentation-only branch is `45f56764c2bd2dd2641edc9da4566efa63eae548`. This record separates verified repository/CI evidence from owner-executed Cloud observations. No release merge, rollback, or post-deployment session test is claimed.

## Candidate and CI identity

| Item | Evidence | Status |
| --- | --- | --- |
| Staging candidate | `45f56764c2bd2dd2641edc9da4566efa63eae548` (`sprint-2-staging`) | Verified from Git/GitHub before this documentation update |
| Main base | `19a4a0921985ff4378e08fbeca245fd274dd3798` | Verified from Git/GitHub |
| PR | [#89](https://github.com/Ttime52/EventCheck/pull/89), staging to main | Open; review feedback remains to be resolved |
| Current successful PR CI | [Run #46233147305](https://github.com/Ttime52/EventCheck/actions/runs/46233147305), workflow **CI & Docker Build**, completed 2026-11-29 | Success on PR head `45f56764c2bd2dd2641edc9da4566efa63eae548`; generated PR merge revision `9df7199bf4b5501eca2989124c524aa7119884f6` |
| CI coverage | Isolated PostgreSQL integration 102/102 (including L7 12/12 and existing F-01 7/7); backend unit phase 64 passed / 102 database-dependent tests skipped in that separate invocation; client 37/37; Playwright 30/30; typecheck, build and Docker build passed | Counts belong to separate workflow phases and are not summed as unique tests |
| Prior staging-tree CI | [Run #46230445422](https://github.com/Ttime52/EventCheck/actions/runs/46230445422), generated merge revision `690844d051cff40ed54a4a4a839ffa9c4d7c4c70` | Passed on PR #88; tree matched the integrated staging tree. Historical, not a run for current documentation changes |

Run #46233147305 predates the documentation corrections in `docs/76-release-readiness`. Once the documentation-only PR is reviewed and merged into `sprint-2-staging`, PR #89's head changes and its CI must run again. Do not attribute the existing CI result to that future revision.

### Copy-ready PR #89 status replacement

> **CI status:** The required **CI & Docker Build** workflow completed successfully in [run #46233147305](https://github.com/Ttime52/EventCheck/actions/runs/46233147305) on 2026-11-29. It tested PR head `45f56764c2bd2dd2641edc9da4566efa63eae548` via generated merge revision `9df7199bf4b5501eca2989124c524aa7119884f6`. The workflow passed isolated PostgreSQL integration (102/102, including L7 12/12 and F-01 regression 7/7), client tests (37/37), Playwright (30/30), typecheck, production build and Docker build. The separate backend unit invocation passed 64 tests and skipped 102 database-dependent tests, which ran in the integration phase.
>
> **Pre-release Cloud baseline:** Owner-executed read-only Cloud Shell inspection on 2026-11-29 reports `eventcheck-00016-hfp` serving 100% traffic and ready with runtime digest `sha256:84ba17ce…e9990742`. The actual OCI inspection confirms this is the `linux/amd64` child manifest in parent index `sha256:377096eb…10ca162d`, the digest pushed by deployment run #46165309336 for main SHA `19a4a0921985ff4378e08fbeca245fd274dd3798`. The digest discrepancy is resolved as index versus runtime manifest; the separate attestation manifest is listed, but its signature/provenance was not cryptographically verified. Public service-level `/health` and `/api/ready` returned HTTP 200. The five latest migration-job executions completed; these records do not verify the live migration ledger. No rollback was run.
>
> The successful run and Cloud observations predate the current documentation-only corrections. After those corrections are reviewed and integrated into `sprint-2-staging`, CI must rerun for the updated PR head. Formal review, release approval, main integration, deployment, live-ledger confirmation and post-deployment verification remain pending. OCI index membership and runtime platform identity are resolved; cryptographic verification of the attestation is not claimed.

Use this replacement for the outdated CI/Cloud paragraph in the PR description. Do not remove its still-pending review/deployment checklist items.

## Cloud Run baseline

The owner executed fresh read-only Cloud Shell inspections on 2026-11-29. The sanitized transcription is in [Cloud baseline evidence](evidence/l7-06/cloud-baseline-2026-11-29.txt); the verbatim safe Artifact Registry and OCI manifest commands/output supplied by the owner are in [pre-release OCI image manifests](evidence/l7-06/pre-release-oci-image-manifests.txt). The historical deployment build excerpt is retained separately in [digest evidence](evidence/l7-06/deployment-digest-run-46165309336.txt). Codex did not authenticate to GCP or independently execute the Cloud Shell commands.

| Property | Owner-reported observation |
| --- | --- |
| Project / region | `cpe334-th-008` / `asia-southeast1` |
| Service / URL | `eventcheck` / <https://eventcheck-4otxlp3nna-as.a.run.app> |
| Latest-created, latest-ready and serving revision | `eventcheck-00016-hfp` |
| Traffic and service readiness | 100% traffic to the reported serving revision; service `Ready`, `ConfigurationsReady` and `RoutesReady`: true |
| Revision creation time | `2026-11-28T16:33:04.560141Z` |
| Revision inspection time | `2026-11-29T06:55:18Z` |
| Revision conditions | `Ready`, `Active`, `ContainerHealthy`, `ContainerReady` and `ResourcesAvailable`: true |
| Revision image | Both `spec.containers[0].image` and `status.imageDigest` report `sha256:84ba17ce34edcd6184d941caaec67de60c40b18fc0ddc65bbd0b0114e9990742`; OCI inspection identifies it as `linux/amd64` |

The serving revision is the existing main deployment, not the staging candidate. At approximately `2026-11-29T06:52:58Z`, public service-level GET `/health` returned HTTP 200 `{"status":"ok"}` and GET `/api/ready` returned HTTP 200 `{"status":"ready"}`. These checks were not direct revision-pinned requests.

The owner inspected five recent `eventcheck-migrate` executions; all reported COMPLETE 1/1 and RUNNING 0: `eventcheck-migrate-db9nn` (2026-11-28 16:32:39 UTC), `eventcheck-migrate-kgbjt` (15:51:43 UTC), `eventcheck-migrate-wqxm8` (09:35:15 UTC), `eventcheck-migrate-cxvkm` (2026-11-22 12:47:55 UTC), and `eventcheck-migrate-hnh85` (11:10:40 UTC). Execution history does not independently verify the live database migration ledger.

### Digest reconciliation — RESOLVED

The owner supplied actual Artifact Registry metadata and OCI index inspection output, preserved in [pre-release OCI image manifests](evidence/l7-06/pre-release-oci-image-manifests.txt). The output enumerates the child descriptor and establishes the digest relationship:

| Digest / role | Verified evidence |
| --- | --- |
| Parent OCI image index: `sha256:377096eb31585d8b211bdf273c59fff929c767a390959213dde894d210ca162d` | Artifact Registry commit tag `19a4a0921985ff4378e08fbeca245fd274dd3798` resolves to this digest. OCI media type is `application/vnd.oci.image.index.v1+json`. Deployment run #46165309336 pushed and configured this digest. |
| Child runtime manifest: `sha256:84ba17ce34edcd6184d941caaec67de60c40b18fc0ddc65bbd0b0114e9990742` | The index descriptor lists this child with media type `application/vnd.oci.image.manifest.v1+json` and platform `linux/amd64`. It matches the serving Cloud Run revision's `spec.containers[0].image` and `status.imageDigest`. |
| Attestation manifest: `sha256:4580a82926aba6da85cfb3282be26ce0293dbb681fb9960ac5b7e59fd30ea187` | The index lists it as `unknown/unknown` and marks it `attestation-manifest`, referencing the runtime manifest. The attestation itself was not cryptographically verified. |

The historical deployment digest was not incorrectly recorded: it is the parent image index, while Cloud Run reports the selected runtime child. Preserve both digests with their respective roles. Deployment run #46165309336 targeted main commit `19a4a0921985ff4378e08fbeca245fd274dd3798`; the serving revision is `eventcheck-00016-hfp` at 100% traffic.

## Database compatibility and rollback proposal

Compared with the actual PR base `origin/main` at `19a4a0921985ff4378e08fbeca245fd274dd3798`, the L7-06/release delta changes authentication behavior and adds L7 test/runner coverage but does not change Prisma schema or migrations. The F-05/F-06 schema and all seven existing migrations are already present on that base; the two Lab 7 migration files are not new release changes. The successful PR CI integration phase applied those seven migrations to its isolated PostgreSQL database. The owner-reported completed Cloud migration executions add operational history but do not establish the live UAT database's current migration ledger. The code/schema diff is therefore backward-compatible by inspection, but live-ledger compatibility and an actual production rollback remain unverified.

Proposed rollback target: Cloud Run revision `eventcheck-00016-hfp`, freshly observed as 100% serving and ready with runtime manifest `sha256:84ba17ce34edcd6184d941caaec67de60c40b18fc0ddc65bbd0b0114e9990742` (`linux/amd64`) inside parent OCI index `sha256:377096eb31585d8b211bdf273c59fff929c767a390959213dde894d210ca162d`. Its source deployment record is main SHA `19a4a0921985ff4378e08fbeca245fd274dd3798`; the Artifact Registry commit tag resolves to that parent index. Revision identity and digest relationship are verified. The existing rollback script's image tag resolves to the parent index; rollback execution and live migration-ledger verification remain outstanding.

The existing `deploy/release.sh` supports `ROLLBACK=true`; it skips migrations and reuses a prior image by digest before routing traffic. Treat this as a proposed procedure, not evidence of successful rollback. Do not run it as part of this documentation task.

### F-01 dependency-risk disposition and release gate

The temporary risk decision and technical assessment are recorded in [Sprint 2 release verification §Team Security Risk Acceptance](../../sprints/sprint-2/release-verification.md#team-security-risk-acceptance) and the [F-01 dependency assessment](../../security/f-01-dependency-risk-assessment.md).

| Item | Status and evidence |
| --- | --- |
| Vulnerability remediation | Deferred by the owner-reported team decision through reassessment on 13 December 2026, subject to grading availability. Seven known findings remain (2 critical, 4 high, 1 moderate); affected tooling remains in the image. Versions were not upgraded, and the acceptance does not claim remediation or vulnerability-free status. |
| Risk acceptance scope | Permits temporary retention of current dependency versions under documented controls. It is conditional and is not formal release approval or a waiver of pre-deployment controls. |
| Synthetic-data control | Owner attested in the 2026-11-27 release-verification evidence that deployed accounts/events/registrations/attendance are synthetic. This is an owner attestation, not an independent database inventory. |
| Production runtime design | Docker/source configuration specifies the compiled Express/static application, and CI built the production image successfully. This verifies intended image configuration, not effective command/args or absence of other exposed tooling on the live revision. Tooling packages remain present in the image per the F-01 assessment. |
| Live exposure verification | Still required before deployment: inspect current revision command, args, ports, environment, ingress and services; establish that Vite/Vitest/watch servers or test tooling are not exposed. The Cloud evidence here confirms revision health/digest/traffic but does not provide those runtime settings. |
| Credential, secret and IAM controls | Prior owner read-only metadata review recorded WIF and direct secret/IAM bindings in `docs/sprints/sprint-2/release-verification.md`. It also disclosed shared runtime identity, Editor grants, unverified inherited permissions and `latest` secret selectors. Those are documented limitations; this 2026-11-29 Cloud evidence did not re-audit IAM or secret configuration. |
| Audit/remediation checkpoint | The dependency assessment requires registry-backed full and production-filtered audits, production image dependency inspection, and re-audit of high/critical findings before deployment. The temporary acceptance defers version remediation but does not record those final-release checks as completed or waive that explicit pre-deployment condition. Confirm the final-release disposition with both owners. |
| Ongoing controls | Reassess if dependencies/exposure/exploitability changes, review again at final release and by 13 December, protect credentials/restrict cloud permissions, and preserve availability through the instructor's grading period. The exact grading end date still requires confirmation. |

Therefore, the team decision permits temporarily retaining the vulnerable dependency versions, but does **not** remove explicit pre-deployment requirements to verify production dependency exposure and complete the specified final audit/reassessment. Those checks remain release blockers; health/readiness alone does not satisfy them.

## Owner preflight commands

Run from an authorized Google Cloud Shell session. These commands inspect metadata and public readiness only; they do not print secret payloads or mutate resources.

```bash
gcloud run services describe eventcheck \
  --project=cpe334-th-008 --region=asia-southeast1 \
  --format='yaml(status.url,status.latestCreatedRevisionName,status.latestReadyRevisionName,status.traffic,status.conditions)'

gcloud run revisions describe eventcheck-00016-hfp \
  --project=cpe334-th-008 --region=asia-southeast1 \
  --format='yaml(metadata.creationTimestamp,spec.containers[0].image,status.imageDigest,status.conditions)'

gcloud run jobs executions list --job=eventcheck-migrate \
  --project=cpe334-th-008 --region=asia-southeast1 --limit=5

gcloud artifacts docker images describe \
  asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck:19a4a0921985ff4378e08fbeca245fd274dd3798 \
  --project=cpe334-th-008 --format='value(image_summary.fully_qualified_digest)'

# Optional repeat of the completed, read-only OCI descriptor check.
docker buildx imagetools inspect --raw \
  asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck@sha256:377096eb31585d8b211bdf273c59fff929c767a390959213dde894d210ca162d \
  | jq -r '.manifests[] | [.platform.os, .platform.architecture, .digest] | @tsv'

curl -fsS https://eventcheck-4otxlp3nna-as.a.run.app/health
curl -fsS https://eventcheck-4otxlp3nna-as.a.run.app/api/ready
```

Save sanitized outputs with the observation time, identity of the queried revision, image digest, traffic allocation, conditions and migration execution result. Never include credentials, cookies, database URLs or secret values.

## Post-deployment verification plan

After release approval and deployment, use only authorized synthetic accounts and record outcomes without credentials or session material:

1. Confirm the deployed revision, digest, 100% traffic allocation, readiness and migration execution.
2. Verify public discovery remains available; a Participant is denied Organizer-only operations; an Organizer retains the expected role/ownership restrictions; logout invalidates replay; and a fresh login succeeds.
3. For the real idle-timeout demonstration, use separate synthetic sessions. Session A may make one protected request before the cutoff. Session B logs in, performs no authenticated activity for at least 15 minutes plus a network margin, then calls a protected endpoint and must receive HTTP 401 `UNAUTHENTICATED` with its session cookie cleared; a new login must work. Do not poll protected endpoints or reuse the request that refreshes idle time as evidence of expiry. Do not claim millisecond precision or the 8-hour boundary from this live demonstration; those boundaries are covered by deterministic tests.
4. Verify representative persistent records through authorized APIs after the deployed restart/revision change, without exposing synthetic credentials or private fields.

No post-deployment check in this plan has been executed for the staging candidate.

## Remaining release gates

- Resolve PR #89 review feedback, obtain formal teammate approval, and rerun PR CI after the documentation-only staging integration.
- Confirm the live database migration ledger without changing records; OCI index membership and runtime platform are resolved in the attached owner-executed evidence.
- Confirm the deployment image's dependency exposure and the required controls from the accepted temporary risk disposition.
- Obtain explicit release acceptance, integrate the reviewed release PR into `main`, and tag only after approval.
- Deploy the accepted main revision using the existing workflow; do not create an ad hoc deployment path.
- Capture post-deployment health, authorization, idle-timeout and persistence results, and verify rollback readiness before calling release verification complete.
- Keep the service available through the instructor-required grading period; the exact end date depends on the course's grading availability requirement and must be confirmed by the owners.

**Readiness:** staging functional/CI verification is recorded as successful for the revision shown above. The release itself is not approved or deployed. Fresh Cloud baseline evidence, post-deployment verification, rollback validation and formal release gates remain open.
