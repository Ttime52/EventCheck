# Issue #99 — Post-deployment verification evidence

**Primary observation date:** 2026-12-09 (UTC unless stated otherwise)
**Documentation audit continuation:** 2026-12-11 (read-only Cloud Logging revision-label queries and local evidence reconciliation)
**Release commit:** `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`
**Source PR:** [#110](https://github.com/Ttime52/EventCheck/pull/110)
**Deployment run:** [48302335473](https://github.com/Ttime52/EventCheck/actions/runs/48302335473)

The 2026-12-10 read-only GitHub metadata recheck reports Issue #99 is **OPEN** and PR #110 is **MERGED** with an approved review decision. The Issue body is empty; release follow-up scope is taken from the linked PR review comments, not inferred from an Issue checklist.

This is a sanitized record of Cloud Run, Artifact Registry, Cloud SQL metadata, and public HTTP observations collected on 2026-12-09, plus owner-supplied post-deployment CSV and UI screenshot evidence. Cloud SQL and public application observations were not refreshed on 2026-12-10 or 2026-12-11. Cloud Run revision/service and Artifact Registry image metadata were rechecked read-only on 2026-12-11; GitHub metadata was checked on 2026-12-10 and rechecked for this continuation. The separate read-only Cloud Logging queries for the UAT windows are recorded below. This note contains no secret payloads, passwords, session cookies, authorization headers, database credentials, or Participant UUID. The GitHub Actions deployment workflow performed the release migration/deployment; the documentation audit did not trigger it, make authenticated application requests, execute SQL, rollback, restore, or mutate business records. The 2026-12-11 continuation queried Cloud Logging, read Cloud Run/Artifact Registry metadata, and inspected local evidence only.

**Current status:** Round 2 independent UAT evidence has been received and the report-level results are reconciled case by case in the Issue #99 audit; formal tester acceptance remains unsigned. Issue #95 remains responsible for recording the canonical disposition of UAT-01/02/06/07 and FD-11 gaps, all partial and blocked substeps, confirmation that no outstanding Production UAT retests remain, and signed acceptance or authorized documented limitations. Suspend Production-changing activity and authenticated smoke until that disposition is recorded and the release owner separately authorizes the Production window. The verified historical release identity is commit `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, Cloud Run revision `eventcheck-00018-vmv`, deployment run `48302335473`. A read-only Cloud Run metadata recheck during this continuation reported revision18 latest ready with 100% traffic; the command timestamp was not captured. The request-log query confirms returned request entries in the two reported windows carried revision `eventcheck-00018-vmv`, without identifying testers.

### Independent Final UAT / Product Team review summary

| Source/stage | Reported result | Status and interpretation |
|---|---|---|
| Team 47 UAT report | 11 PASS, 3 PARTIAL, 1 BLOCKED, 0 FAIL | Reported original tally. |
| FD-14-only reclassification | 10 PASS, 4 PARTIAL, 1 BLOCKED | Reclassifying FD-14 alone moves one case from PASS to PARTIAL. |
| Product Team preliminary strict review | 7 PASS, 7 PARTIAL, 1 BLOCKED | Preliminary pending UAT-02 and FD-11 confirmations; final tester acceptance remains unsigned. |
| Product finding disposition | No new confirmed product defect requiring a new release identified | OBS-F3 is a test-method mismatch (set `registrationDeadline` through owner-authorized PATCH after Event creation); OBS-F1 is a possible UX improvement; OBS-F2 remains unresolved. OBS-03, OBS-04, and OBS-07 retests are reported PASS. Independent retests and confirmations remain tracked under Issue #95. |

These counts and classifications are recorded from the received report and Product Team review summary. This audit did not modify Issue #95 records or independently execute the UAT.

### Independent UAT Round 2 — 2026-12-10

The supplied report identifies run token `FD05-1210B` and an execution window of approximately 10:38–11:57 ICT. It records **14 execution rows: 10 PASS, 4 BLOCKED, 0 FAIL**. This is the report's Round 2 row count, not a reconciled overall acceptance tally. The report says it found no newly confirmed product defect. The Round 2 report claims source `5bf38ce` / revision `eventcheck-00018-vmv`, but says its `/api/health` identity check returned 404 and the deployment identity was not verifiable to the tester. The 2026-12-11 read-only Cloud Logging query found 151 service request entries in the corresponding UTC window, all labelled `eventcheck-00018-vmv`. This verifies serving revision for those returned entries at service-log scope, not that any entry belongs to this tester or proves every UAT request was logged. No Production login or database query was performed by this audit. The historical release SHA-to-image-to-revision mapping is recorded below; contemporaneous individual tester attribution remains unverified.

| Case | Round 2 report result and reported observation | Screenshot support / limitation |
|---|---|---|
| FD-09 | Partial: protected `/api/v1/me` and `/api/v1/me/registrations` reportedly returned 401 `UNAUTHENTICATED` after 16m32s idle; exact 15-minute cutoff and 8-hour absolute expiry were BLOCKED. | `R2_FD-09_idle_expired_login_page_2026-12-10.jpg` preview shows the login page. It does not prove the elapsed interval or API status. |
| FD-10 | Partial: deadline reportedly saved through Event Settings, persisted across reload, allowed a registration before deadline, and rejected a later one with 409 `REGISTRATION_CLOSED` and unchanged remaining places; exact deadline instant was BLOCKED. | `R2_FD-10_deadline_after_refresh_2026-12-10.jpg` preview shows the Event Settings deadline after reload. It does not prove API status, server timestamp, or a registration transition. |
| FD-12 | Partial: cancellation reportedly returned 409 `CANCELLATION_CLOSED` after start and 409 `REGISTRATION_CHECKED_IN` for a checked-in registration, with state and attendance retained; exact-start cancellation was BLOCKED. | No screenshot is cited for the cancellation API or state-preservation assertions. |
| FD-13 | Partial: Participant POST to `/api/v1/organizer/registrations/{id}/attendance` reportedly returned 403 `FORBIDDEN` (authorization denial); Participant POST to `/api/v1/me/registrations/{id}/attendance` reportedly returned 404 (unsupported route). Organizer POST to the organizer attendance route returned 201; duplicate returned 409 `ATTENDANCE_ALREADY_EXISTS`, preserving one Attendance row; exact start/end edges were BLOCKED. | The summary screenshot shows resulting UI state, not the HTTP statuses, duplicate request, or exact boundary behavior. The 403 denial and 404 unsupported route are distinct results. |
| FD-14 | Reported PASS for the Round 2 check-in summary transition: active 2, remaining 1, checked in 1, not checked in 1, rate 50%. The report says duplicate check-in did not alter counts. | `R2_FD-13_FD-14_checkin_summary_2026-12-10.jpg` preview visually shows the Organizer summary values, 50.0% attendance, and a checked-in Participant row. It does not prove API responses or persistence outside the displayed state. |
| OBS-F3 | Reported closed/by design: deadline was set after Event creation through Event Settings, consistent with the corrected test method. | Deadline screenshot supports the visible saved setting only; the disposition remains a reported UAT finding, not a new contract decision. |

The API responses, times, before/after counts, and state-preservation results above are tester-reported and were not independently queried by this documentation update. The three supplied screenshot previews were visually consistent with the described UI states. The report names `.jpg` files; the original screenshot binaries' actual format (including the reported JPG/WEBP provenance), dimensions, hashes, and byte identity were not independently verified. No password, cookie, or session token is visible in the previews. Keep the source report and screenshot originals under Issue #95's UAT evidence ownership; do not treat screenshots as proof of HTTP results.

The report's own combined-case summary is not adopted as formal acceptance. The Issue #99 audit provides a separate evidence assessment for all 15 cases; Round 1 gaps for UAT-01, UAT-02, UAT-06, UAT-07, and FD-11 remain identified and must be reconciled in the canonical Issue #95 records. Automated boundary tests listed in the Issue #99 audit demonstrate implementation/test coverage only; they are not independent deployed UAT execution. “Accepted with documented limitations” is a proposed disposition pending authorized Product Team/tester confirmation.

### Historical Cloud Run serving identity during the UAT window

The Product Team review had previously reported that, during 9 December 2026 21:20–22:00 ICT, all 210 returned request-log entries identified Cloud Run revision `eventcheck-00018-vmv`. For this documentation update, a new read-only Cloud Logging query was executed for each reported UAT window using the service-level request-log filters recorded below. The Round 1 query returned 210 entries, all naming revision `eventcheck-00018-vmv`; the Round 2 query returned 151 entries, also all naming that revision. This verifies the revision label on each returned service request log in those time windows. It does **not** establish which individual testers, accounts, or actions generated any request, and it does not prove that every tester request generated a retained log entry. No raw request logs, paths, identities, cookies, or headers are included here. No log artifact was created.

The exact filters used were:

```text
logName="projects/cpe334-th-008/logs/run.googleapis.com%2Frequests"
resource.type="cloud_run_revision"
resource.labels.location="asia-southeast1"
resource.labels.service_name="eventcheck"
```

The Round 1 window was `2026-12-09T14:20:00Z` inclusive to `2026-12-09T15:00:00Z` exclusive (21:20–22:00 ICT). The Round 2 window was `2026-12-10T03:38:00Z` inclusive to `2026-12-10T04:57:00Z` exclusive (10:38–11:57 ICT). The query selected only Cloud Run request entries in the project/region/service and the respective UTC interval; the returned count and distinct revision label were reviewed without retrieving sensitive request content. These queries were executed read-only during this audit continuation; the count does not independently validate the UAT step results or tester attribution.

## Approval and release identity

- PR #110 was approved by Ttime52 at `2026-12-09T12:20:57Z` and merged by Ttime52 at `2026-12-09T12:30:37Z` as `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`.
- Ttime52's [approval review](https://github.com/Ttime52/EventCheck/pull/110#pullrequestreview-6260031129) agrees to merge `sprint-3-staging` into `main`, accepts the documented residual security risks subject to the recorded team disposition, and lists deployment verification, persistence, authenticated smoke, rollback/compatibility, and Independent Final UAT as follow-ups.
- KwanchanokThungsuk's [release-approval comment](https://github.com/Ttime52/EventCheck/pull/110#issuecomment-7551024122) confirms the same merge scope and follow-up distinction. This is not blanket authorization for direct production writes, rollback, or restore.
- The earlier [PR #111 evidence review](https://github.com/Ttime52/EventCheck/pull/111#pullrequestreview-6259920504) approved the documentation/evidence scope and explicitly kept actual restore, rollback execution, and runtime compatibility unverified.
- GitHub reports `main` at `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` and `sprint-3-staging` at `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`. The GitHub compare reports no changed files between their trees; staging is one commit behind in graph history.

The approvals authorize the reviewed release merge. The reviewers' written follow-up scope does not authorize an actual rollback, restore, new fixture, or other production mutation. The temporary dependency decision remains the 2026-11-27 recorded team acceptance through the 2026-12-13 reassessment checkpoint, subject to grading availability; vulnerabilities remain unresolved.

The requestor reports that a teammate explicitly approved an **application rollback rehearsal**. This is recorded as requestor-reported; the exact rollback authorization was not independently located in the inspected GitHub review/comment metadata. The reported scope does not include database restore, migration reversal, business-data mutation, or unrelated infrastructure changes. Although Round 2 evidence has now been received, the rehearsal remains suspended pending Issue #95 reconciliation of Round 1 and Round 2 limitations, disposition of all partial/blocked cases, confirmation that no outstanding Production UAT retests remain, and signed acceptance or authorized documented limitations, plus a separately authorized release-owner window. No rollback was executed during this documentation task.

## GitHub Actions — `Deploy to Cloud Run`

- Run `48302335473`, event `push`, branch `main`, exact head `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, conclusion **SUCCESS**.
- Run interval `2026-12-09T12:30:41Z` to `2026-12-09T12:36:07Z` (5m 26s).
- `ci / test-and-docker` job `148297627830`: **SUCCESS**. The isolated database migration/seed, backend unit, PostgreSQL integration, frontend/typecheck/build, Playwright, and Docker build steps reported success. The deployment run metadata did not provide one authoritative aggregate test count; no aggregate count is asserted here.
- `deploy-and-smoke-test` job `148299157431`: **SUCCESS**. Configuration validation, Google authentication, image build/push, migration/deploy, smoke step, and deployment summary steps succeeded.
- The workflow pushed tag `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`; push output reported OCI index digest `sha256:5d4d4d67676ff10e13c9b30580264153f799722d5bf4f7493e8a33cba6dab4fa`.
- Authenticated smoke was **SKIPPED**. The smoke step output was `PASS /health`, `PASS /api/ready`, `PASS /`, `SKIP login`; no Participant or Organizer authenticated request was made by the workflow.
- An earlier audit note reported a Node.js 20 deprecation warning for `actions/checkout@v4`, `google-github-actions/auth@v2`, and `google-github-actions/setup-gcloud@v2`. The original run log is not included in this evidence note; the read-only retrieval attempt on 2026-12-10 could not connect to GitHub's API. Treat the warning as **REPORTED, NOT INDEPENDENTLY VERIFIED** and retain it as a follow-up under Issue #100 pending log confirmation. No workflow upgrade was made here.

## PR #110 exact-head CI

- Workflow `CI & Docker Build`; run `48299377810`; event `pull_request`; branch `sprint-3-staging`; exact head `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`; conclusion **SUCCESS** at `2026-12-09T12:17:20Z`.
- Job `test-and-docker` (`148287272373`) succeeded. The job steps for isolated PostgreSQL container initialization, migration/seed, backend PostgreSQL integration, frontend/typecheck/build, Playwright and Docker build all report SUCCESS. No authoritative aggregate test count was exposed in run metadata; counts are not claimed.
- [Exact run and job](https://github.com/Ttime52/EventCheck/actions/runs/48299377810/job/148287272373).

## Artifact Registry and Cloud Run

- Artifact Registry image tag `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` resolves to OCI index `sha256:5d4d4d67676ff10e13c9b30580264153f799722d5bf4f7493e8a33cba6dab4fa` (`application/vnd.oci.image.index.v1+json`).
- Read-only manifest inspection showed a `linux/amd64` child manifest `sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`; this exactly matches the Cloud Run revision's runtime image digest. A second `unknown/unknown` descriptor was present (`sha256:1c7331dbaf76554e080ae652f599e6207fc3f83133f593ebce646c67043e4cef`); it is not treated as a runnable platform image. Artifact metadata reports SLSA build level `unknown`.
- Cloud Run service `eventcheck`, region `asia-southeast1`, URL `https://eventcheck-4otxlp3nna-as.a.run.app`.
- Revision `eventcheck-00018-vmv`, created `2026-12-09T12:35:45.645735Z`; latest-created and latest-ready revision were both `eventcheck-00018-vmv`. Conditions Ready, ConfigurationsReady, RoutesReady, Active, ContainerHealthy, ContainerReady, and ResourcesAvailable were true at observation; 100% of service traffic went to this revision.
- Runtime image: `asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck@sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`.
- Runtime configuration observed: production mode, Bangkok timezone, 1 CPU, 512 MiB memory, concurrency 80, 300-second timeout, max scale 3/min scale 0, ingress `all`. Service IAM grants `allUsers` `roles/run.invoker`; this is a public service. Database access is configured through the `eventcheck-database-url` Secret Manager reference using selector `latest`; no payload was retrieved.
- Prior revision/image `eventcheck-00017-nbs` remains in Artifact Registry at `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`, but the revision is now retired. Availability does not establish database compatibility or rollback success.
- The December 9 read-only recheck recorded service traffic at 100% to `eventcheck-00018-vmv` (Ready/Active), platform digest `sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`. The previous revision was Ready but Retired/Inactive. Artifact Registry resolved the full-SHA previous tag `5d42ac33cbea4061b87779102bdfc91f54a75082` to OCI index `sha256:4a380cadeb6b71caa98b936580850c4779031e1135f51d79230288adae3186f7`; the final tag `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` resolved to OCI index `sha256:5d4d4d67676ff10e13c9b30580264153f799722d5bf4f7493e8a33cba6dab4fa`. These checks confirmed both full-SHA `release.sh` tag inputs were available at that observation; they do not prove runtime compatibility or current serving state.

## Migration execution

- Cloud Run Job execution: `eventcheck-migrate-9v9jz`, created `2026-12-09T12:34:49.991712Z`, completed `2026-12-09T12:35:39.507301Z`, `Completed=True`, succeeded count `1`.
- Execution logs report `7 migrations found in prisma/migrations` and `No pending migrations to apply.` No failed migration was reported by this execution.
- This establishes successful completion of the release migration Job. It is not a post-deployment direct query of the physical `_prisma_migrations` ledger, and does not establish index/data invariants beyond the prior supplied evidence.

## Public smoke checks

Deployment workflow ran the repository smoke script, which performs GET requests and logged the three `PASS` results above. Separately, direct service-level GET observations at approximately `2026-12-09T12:49:37Z` recorded:

| Request | Result | Body |
|---|---|---|
| `GET /health` | HTTP 200 | `{"status":"ok"}` |
| `GET /api/ready` | HTTP 200 | `{"status":"ready"}` |
| `GET /` | PASS in deployment smoke script | The script verified the HTML response. No status code was printed by that script. |

The direct health/readiness requests were service-level, not pinned revision requests. The service traffic inspection shortly before them reported 100% to `eventcheck-00018-vmv`.

The documentation audit later repeated public, read-only GETs on 2026-12-09 at `14:25:01Z` (`21:25:01 ICT`): `/health` returned `{"status":"ok"}` and `/api/ready` returned `{"status":"ready"}`. These are service-level responses, not revision-pinned requests; the read-only Cloud Run recheck immediately before them reported 100% traffic to `eventcheck-00018-vmv`.

## Backup, PITR, persistence, and recovery

- Cloud SQL instance `eventcheck-pg` is RUNNABLE. Backups are enabled, retention is seven backups, and transaction log retention is seven days.
- Read-only backup listing returned seven successful automated backups. Latest ID `1796785200000` has `SUCCESSFUL` status and end time `2026-12-09T04:42:28.447Z`.
- The inspected Cloud SQL Console screenshot `production-backup-verification.png` explicitly shows automated backups Enabled, retention 7, seven successful backup entries, and **Point-in-time recovery Disabled**. PITR is a confirmed recovery limitation; do not enable it. The original PNG is 2048×1330, 406584 bytes, SHA-256 `cd898ea139554d59966705707a7cef85ccc92b4ce94c039c693a6495669252bb`; it remains unchanged and is excluded from staging because browser chrome contains unrelated tabs/profile UI. A pixel-faithful crop is available as `production-backup-verification-redacted.png` (1718×930, SHA-256 `c7b3a5b0f88727cd54df97e93e080167cb6e1da1a8295358dadf87709f03e6ef`). The crop preserves backup settings, all seven entries, original colors, and PITR Disabled while removing browser chrome/profile UI. No credentials, cookies, or secret values were observed.
- The Console screenshot confirms PITR is **DISABLED**. Backup availability does not establish restore integrity.
- The sole local pre-deployment CSV `persistence-before-deployment.csv` was created `2026-12-09T18:15:56+07:00` (18:15:56 ICT). No separate approximately 19:26 ICT export was found. The raw CSV `registration_timestamp` is `2026-11-28T11:23:57.348` with no timezone suffix; it records capacity 2, one ACTIVE registration, blank cancellation time, and attendance count 0. It is a pre-deployment baseline only.
- The owner-supplied `persistence-before-deployment.csv` (metadata reported as `2026-12-09T18:15:56+07:00`) and `persistence-after-final-deployment.csv` (metadata reported as `2026-12-09T20:24:53+07:00`) are both ASCII CSVs with 11 columns and one data row. The metadata timestamps are reported provenance; they are not independently reconstructed from Git history. The available files have identical header and row values and each SHA-256 is `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55`. The expected named exports `studio_results_20261209_1926.csv` and `studio_results_20261209_2024.csv` are absent. Thus the comparison below is complete for the actual available pair but cannot establish the contents of those specifically named exports; the approximately 19:26 pre-deployment snapshot remains missing.

The following field-by-field comparison uses the CSV bytes present in the repository. Blank CSV cells are represented as `(empty)`; no attempt was made to infer a different database NULL representation. Both files contain exactly one data row. The fixture identity agrees across the two rows. No UI-derived label (for example, Upcoming/Ongoing/Ended) is a CSV field; those labels are time-dependent presentation and are excluded from persistence comparison.

| Field | Before deployment | After deployment | Comparison | Difference |
|---|---|---|---|---|
| `event_id` | `12b34fe4-96d0-4851-b460-2f67de295000` | `12b34fe4-96d0-4851-b460-2f67de295000` | MATCH | None |
| `title` | `UAT-T47-20261128-01-07 Persistent Registration` | `UAT-T47-20261128-01-07 Persistent Registration` | MATCH | None |
| `capacity` | `2` | `2` | MATCH | None |
| `startAt` | `2026-12-10T02:00:00Z` | `2026-12-10T02:00:00Z` | MATCH | None |
| `endAt` | `2026-12-10T04:00:00Z` | `2026-12-10T04:00:00Z` | MATCH | None |
| `registrationDeadline` | (empty) | (empty) | MATCH | None |
| `registration_id` | `55a08be7-b01b-42b1-83db-d5ebb14622f4` | `55a08be7-b01b-42b1-83db-d5ebb14622f4` | MATCH | None |
| `registration_status` | `ACTIVE` | `ACTIVE` | MATCH | None |
| `registration_timestamp` | `2026-11-28T11:23:57.348` | `2026-11-28T11:23:57.348` | MATCH | None |
| `cancelledAt` | (empty) | (empty) | MATCH | None |
| `attendance_count` | `0` | `0` | MATCH | None |

**Scoped result:** 11/11 exported fields match for the same one-row Event/Registration fixture. This is owner-supplied pre/post query output, inspected from repository files; this audit did not query Production directly. It is not evidence of all database records, all columns, the missing 19:26 export, a successful restore, or tester-specific request attribution.
- Visually inspected owner-supplied screenshots show the target Participant registration and Organizer registration/Event views after deployment. They display Event ID `12b34fe4-96d0-4851-b460-2f67de295000`, Registration ID `55a08be7-b01b-42b1-83db-d5ebb14622f4`, ACTIVE / Not Checked In, PUBLISHED, capacity 2, summary Active 1 / Cancelled 0 / Checked In 0 / Not Checked In 1 / Remaining Seats 1, and attendance rate 0.0%. Screenshots do not establish HTTP statuses or prove that the audit observed login/logout execution.
- The Organizer registration original exposed an unrelated Participant UUID. The raw file is preserved and excluded from staging; a derivative `persistence-after-organizer-redacted.png` masks that row. Pixel verification found no changed pixels outside the opaque redaction region. Its redacted image preserves the visible Registration ID and summary.

### New owner-supplied post-deployment database exports

The requestor supplied the following files; they were inspected locally as query output, not executed by this audit. File metadata timestamps are on 2026-12-09 ICT.

| File | Inspected result | SHA-256 |
|---|---|---|
| `production-after-migration-ledger.csv` | 7 rows; names match the 7 `server/prisma/migrations` folders; every row has `finished_at`, blank `rolled_back_at`, and `applied_steps_count=1`. Metadata `20:57:59 ICT`. | `7a3ef0acb45848a5aa059886c84290b003a87e1a58b03c1f3de8bdacd9d907c2` |
| `production-after-index-verification.csv` | 22 rows: same 21 application indexes as the pre-deployment export plus `_prisma_migrations_pkey`; all valid/ready. After mapping `index_definition` to `definition`, all 21 app index keys, uniqueness flags, valid/ready flags and definitions match exactly. Metadata `21:00:02 ICT`. | `f31d1442f246f38db0cb5b0cde790bb529f8fd2ff8a463028207b161280344eb` |
| `production-after-duplicate-login.csv` | Aggregate only: 0 duplicate login groups and 0 excess rows. Metadata `21:01:45 ICT`. | `7be4cd2997fc013551264ebad5ab5477e3fbf413268dfe7eb87708f9044b9fd3` |
| `production-after-duplicate-registration.csv` | Aggregate only: 0 duplicate ACTIVE Participant/Event groups and 0 excess rows. Metadata `21:02:12 ICT`. | `54c56f572c0db8b7861dfc74e298c615626d2c1cf7cf8c35f03caff8d2b4b4c7` |

These are owner-supplied point-in-time results. The audit did not independently connect to Production or rerun SQL. The ledger export matches repository migration identities and the exported completion state; index comparison covers only listed indexes; duplicate counts do not prove absence of other data or runtime races. No row-level Participant or login identifiers are present in these aggregate exports.

### Inspected evidence integrity

The supplied UI screenshots and Cloud SQL backup screenshot were visually inspected; the table records the exact local files and hashes relevant to the evidence package. The raw session screenshot `participant-session-me.png` was not opened or included.

| File | Result / size | SHA-256 |
|---|---|---|
| `persistence-before-deployment.csv` | ASCII CSV, 11 columns, 1 row | `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55` |
| `persistence-after-final-deployment.csv` | ASCII CSV, 11 columns, 1 row | `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55` |
| `persistence-after-organizer.png` | PNG 2047×1200; UUID present; do not stage | `f5b38c80115957a3a55ba768e996ba7268d1d4ca3578bbbf0c1fd6d4645f11b1` |
| `persistence-after-organizer-redacted.png` | PNG 2047×1200; visually inspected redacted derivative | `634838c65a6eda4a85f11260c8ac9b28199ab710668a0191459955d10772d5a2` |
| `persistence-after-organizer-event.png` | PNG 2048×1330 | `cd0d811a4907f831f208385b3fb74e9845e5a7d960f6f067e0512b47ee9d76a7` |
| `persistence-after-participant.png` | PNG 2048×1330 | `7778852f305e5ec14b47393acadbeee4e73056d2a631ef1d1330d8807e9eefb1` |
| `production-backup-verification-redacted.png` | Pixel-faithful crop, PNG 1718×930; retains backup enabled, 7 retained, all seven entries, and PITR Disabled; removes browser chrome/profile UI | `c7b3a5b0f88727cd54df97e93e080167cb6e1da1a8295358dadf87709f03e6ef` |
| `final-deployment-success.webp` | WebP; browser chrome shows unrelated tabs/profile UI; do not stage raw | `a425106945151a3f2a8e6c20b6ae08365d6a8eb6478903c19d8f9b50480d587c` |

The separate `participant-session-me.png` file remains excluded as instructed and was not inspected. Do not stage it. `final-deployment-success.webp` was inspected but is unnecessary because CI details are available by URL and in this note; retain it unstaged unless a cropped derivative is separately reviewed.
- Do not compare derived UI lifecycle labels as persisted fields: Upcoming/Ongoing/Ended depends on current time. Compare IDs, title, capacity, start/end/deadline timestamps, registration ID/status/registeredAt/cancelledAt, and attendance count.
- Rollback and restore were **NOT RUN**. Prior-image compatibility with the current database schema/data/configuration is **NOT VERIFIED**. The old and current release commits have no diff in `server/prisma/schema.prisma`, `server/prisma/migrations/`, or `deploy/release.sh`; this source comparison is not runtime compatibility evidence.
- No non-production Cloud SQL restore/rollback rehearsal environment is documented in the repository. Do not create billable recovery resources without separate owner approval.

## Remaining verification and manual evidence

The supplied Participant and Organizer screenshots have been visually inspected and show the expected signed-in UI state. They do not prove HTTP response statuses or the login/logout sequence and do not satisfy the required authenticated Product Team smoke gate. Do not repeat UI work solely to recreate the screenshots. Perform the required gate only after Issue #95 reconciles Round 1 and Round 2, dispositions all partial/blocked cases, confirms no Production UAT retests remain, and records signed acceptance or authorized documented limitations; the release owner must separately authorize the Production window. When authorized, capture route/status and role-specific results separately without sharing credentials or cookies.

An authorized Cloud SQL reader should execute the SELECT below and compare all 11 values with the available pre-deployment baseline. Do not run any write statement.

```sql
SELECT
  e.id AS event_id,
  e.title,
  e.capacity,
  e."startAt",
  e."endAt",
  e."registrationDeadline",
  r.id AS registration_id,
  r.status AS registration_status,
  r."registeredAt" AS registration_timestamp,
  r."cancelledAt",
  (SELECT COUNT(*)::int FROM public."Attendance" a WHERE a."registrationId" = r.id) AS attendance_count
FROM public."Event" e
JOIN public."Registration" r ON r."eventId" = e.id
WHERE e.id = '12b34fe4-96d0-4851-b460-2f67de295000'
  AND r.id = '55a08be7-b01b-42b1-83db-d5ebb14622f4';
```

If the query returns no row or any selected field differs from the baseline, stop and preserve the sanitized output for owner review. Do not repair or mutate the record as part of verification.

## Owner-supplied database query exports and optional independent recheck

The owner-supplied CSVs above contain post-deployment outputs for the migration ledger, indexes, and duplicate aggregates. The audit did not use a direct database connection and did not independently execute SQL. If a second-person live check is still required, an authorized database owner may execute the read-only SQL below in Cloud SQL Studio and share sanitized outputs only; do not export Participant IDs or login identifiers. The existing CSVs are evidence of the supplied query results and should not be described as audit-executed queries.

### Applied migration ledger

```sql
SELECT migration_name, finished_at, rolled_back_at, applied_steps_count
FROM public."_prisma_migrations"
ORDER BY started_at;
```

Expected review: seven intended migration rows, `finished_at` populated, `rolled_back_at` NULL, and one expected applied step. The supplied export shows those values and the names match the seven repository migration folders; an independent live query was not performed by this audit.

### Physical public indexes and validity

```sql
SELECT tbl.relname AS table_name,
       idx.relname AS index_name,
       pi.indisunique AS is_unique,
       pi.indisvalid AS is_valid,
       pi.indisready AS is_ready,
       pg_get_indexdef(pi.indexrelid) AS definition
FROM pg_index pi
JOIN pg_class idx ON idx.oid = pi.indexrelid
JOIN pg_class tbl ON tbl.oid = pi.indrelid
JOIN pg_namespace ns ON ns.oid = tbl.relnamespace
WHERE ns.nspname = 'public'
ORDER BY tbl.relname, idx.relname;
```

Compare definitions to both supplied index CSVs and versioned migration SQL; do not include table rows in the result. Local comparison found no difference among the 21 application indexes.

### Duplicate/case-insensitive login groups (aggregate only)

```sql
SELECT count(*) AS duplicate_login_groups,
       coalesce(sum(n - 1), 0) AS excess_rows
FROM (
  SELECT count(*) AS n
  FROM public."User"
  GROUP BY lower("loginIdentifier")
  HAVING count(*) > 1
) duplicates;
```

### Duplicate ACTIVE Participant/Event registration groups (aggregate only)

```sql
SELECT count(*) AS duplicate_active_groups,
       coalesce(sum(n - 1), 0) AS excess_rows
FROM (
  SELECT count(*) AS n
  FROM public."Registration"
  WHERE status = 'ACTIVE'
  GROUP BY "participantId", "eventId"
  HAVING count(*) > 1
) duplicates;
```

These queries intentionally return counts only, not account or Participant identifiers. The post-deployment supplied exports report zero duplicate groups and zero excess rows for both checks; the audit did not independently execute the queries.

### Read-only GCP metadata commands

The following commands were executed successfully for Cloud SQL/backup and previous-image metadata (no secret payloads retrieved):

```bash
gcloud sql instances describe eventcheck-pg --project=cpe334-th-008 --format='json(name,state,settings.backupConfiguration)'
gcloud sql backups list --instance=eventcheck-pg --project=cpe334-th-008 --format='table(id,status,endTime)'
gcloud run revisions describe eventcheck-00017-nbs --region=asia-southeast1 --project=cpe334-th-008 --format='json(metadata.name,status.imageDigest,status.conditions)'
gcloud artifacts docker images describe asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck@sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec --project=cpe334-th-008 --format='json(image_summary.digest,image_summary.fully_qualified_digest)'
```

The inspected Cloud SQL Console screenshot explicitly confirms PITR is disabled. Do not infer PITR enablement from seven-day transaction-log retention.

## GCP metadata checks and release recovery scope

- A read-only Cloud SQL metadata recheck reports instance `eventcheck-pg` RUNNABLE, backups enabled, seven retained backups and seven-day transaction-log retention. Seven backup records were SUCCESSFUL; latest ID `1796785200000`, completed `2026-12-09T04:42:28.447Z`. The screenshot confirms PITR **DISABLED**. This is a recovery limitation, not an unknown state.
- Read-only Cloud Run and Artifact Registry rechecks confirm prior image `eventcheck-00017-nbs` / digest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec` remains available in the registry. The Cloud Run revision is retired. Availability is not rollback or schema compatibility evidence.
- Ttime52's PR #110 approval explicitly lists actual rollback execution and runtime compatibility as post-merge follow-ups. The requestor reports explicit teammate approval for an application-only rollback rehearsal; no exact approval comment was independently found in GitHub metadata. The approval does not extend to restore, migration reversal, business-data changes, or unrelated infrastructure. PR #111 says to keep restore/rollback/compatibility unverified until authorized recovery confirmation. Whether database restore is mandatory for Issue #99 closure remains unclarified; keep restore **NOT RUN**.
- No rollback, restore, traffic change, migration execution, backup creation, or Production business-data mutation was performed in this continuation.

## Application rollback rehearsal preparation — SUSPENDED / NOT EXECUTED

The 2026-12-09 read-only Cloud Run inspection recorded `eventcheck-00018-vmv` Ready/Active with 100% traffic and image digest `sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`. Previous revision `eventcheck-00017-nbs` was Ready but retired/Inactive; Artifact Registry confirmed the prior immutable image was available at `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`. These are historical December 9 observations, not a fresh December 10 Production inspection. Previous-image runtime compatibility remains **NOT VERIFIED**.

The requestor reports teammate approval for an application rollback rehearsal only. No linked approval record for the specific rehearsal was independently verified. Database restore, migration reversal, business-data mutation, and unrelated infrastructure changes are excluded. PITR is disabled. The latest automated backup predates final release; a fresh on-demand backup immediately before rehearsal is recommended, but creation requires separate approval and was not performed. Round 2 has now been received, but the rehearsal remains suspended until Issue #95 reconciles the Round 1 limitations, dispositions partial/blocked cases, confirms that no outstanding Production UAT retests remain, and records signed acceptance or an authorized documented-limitation disposition; a separately authorized release-owner window is also required.

The repository rollback path (`ROLLBACK=true`) does not switch to the existing retired revision. It resolves the commit SHA image tag, skips CI/build/seed/migration, creates a **new Cloud Run revision** with that image, then sets 100% traffic to `--to-latest`. Because the script does not use `--no-traffic`, treat its service update as the cutover boundary; the subsequent traffic command is not a pre-cutover pause. The exact prepared commands are documented in [the Issue #99 audit runbook](../../issue-99-release-gate-audit.md#prepared-application-rollback-rehearsal-runbook--do-not-execute-from-this-document). For convenience, the commands (not run) are:

```bash
PROJECT_ID=cpe334-th-008 REGION=asia-southeast1 IMAGE_TAG=5d42ac33cbea4061b87779102bdfc91f54a75082 SERVICE_NAME=eventcheck MIGRATE_JOB_NAME=eventcheck-migrate ROLLBACK=true bash deploy/release.sh
PROJECT_ID=cpe334-th-008 REGION=asia-southeast1 IMAGE_TAG=5bf38cecb1af11fe3c9737bf1e158e4ce06c1129 SERVICE_NAME=eventcheck MIGRATE_JOB_NAME=eventcheck-migrate ROLLBACK=true bash deploy/release.sh
```

First deploys the previous image for the rehearsal; second redeploys the known final image and routes it to 100%. This does not reverse any migration. A direct `update-traffic --to-revisions=eventcheck-00018-vmv=100` is a traffic-only alternative if the revision remains routable, but does not exercise the repository rollback path and should not be the planned sole method. A no-traffic tagged prior-image revision can provide startup/readiness/auth-smoke preflight without shifting user traffic, but creates a Production revision and connects to Production dependencies; it is still a Production mutation, requires the approval to cover it, and does not satisfy actual traffic rollback acceptance.

**Rehearsal readiness: SUSPENDED pending Issue #95 disposition and an authorized recovery window.** After Issue #95 reconciles Round 1 and Round 2, dispositions all partial/blocked cases, confirms no Production UAT retests remain, and records signed acceptance or an authorized documented-limitation disposition, reconfirm rollback approval scope, operator/window/on-call authority, image/service identity, persistence baseline and health, and obtain a separate decision on a fresh on-demand backup given disabled PITR. Use the existing UAT-07 synthetic fixture only; do not create another. Capture the same read-only persistence query before rollback, while the previous image serves, and after final-image restoration, along with revision/image/traffic, health/readiness, role-specific smoke, ledger/index/duplicate evidence. Authenticated smoke creates/invalidates Session rows; it must not be described as a zero-write DB operation. See the audit runbook for exact stage filenames and abort conditions. No restore testing or database change is authorized.
