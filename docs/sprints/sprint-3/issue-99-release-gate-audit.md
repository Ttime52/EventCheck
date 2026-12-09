# Issue #99 — Final Release GCP and Persistence Audit

**Audit date:** 2026-12-09 ICT
**Branch:** `docs/99-final-deployment-evidence`
**Source baseline audited:** `d89e18a57075abfc8570aac17a6c886e59908e92`
**Current Git HEAD before this documentation edit:** `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`
**Status:** PARTIALLY COMPLETE — Independent Final UAT report received and reviewed; awaiting retest/acceptance disposition and an authorized rollback window.

No dedicated Issue #99 audit document existed in the repository; this file is the focused destination for the audit material removed from the FD-05 UAT execution ledger. It does not redefine Issue #95 acceptance criteria. The FD-05 ledger remains limited to independent final-release UAT cases, observations and defect retests; see [FD-05 execution records](../../uat/final-delivery/execution-records.md).

## Evidence provenance

Historical revision `eventcheck-00017-nbs` evidence remains identified as historical. This continuation independently read GitHub PR/Actions metadata, Cloud Run service/revision state, Artifact Registry metadata and manifest, Cloud SQL backup metadata/configuration, and public service endpoints on 2026-12-09. The production deployment and migration were performed by the approved GitHub Actions workflow after PR #110 merged; this audit did not trigger that workflow or perform production writes. No secret payload, password, cookie, authorization header, or database credential was retrieved. The requestor supplied post-deployment CSV exports and authenticated UI screenshots; this audit inspected those local files but did not independently connect to Production or issue SQL/API requests. The migration ledger, index catalog, and duplicate-check CSVs are owner-supplied query outputs, not queries executed by this audit.

**Current release hold:** The external team has submitted an Independent Final UAT report, and the Product Team has completed a preliminary strict review under Issue #95. Final tester acceptance remains unsigned; UAT-02 and FD-11 confirmations and the disposition of reported partial/blocked cases remain pending. The final release identity is commit `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, Cloud Run revision `eventcheck-00018-vmv`, deployment run `48302335473`. The 100% traffic value below is historical, not refreshed in this documentation continuation. Do not perform rollback, preflight revision creation, traffic changes, backup creation, authenticated production smoke, or any other Production-changing or account-interfering action until the UAT retest/acceptance disposition is recorded and the release owner separately authorizes a rollback window.

## Independent Final UAT and Product Team review — report received

The following is recorded from the received Team 47 report and the Product Team's preliminary strict review. This documentation update does not modify Issue #95 execution records, independently reproduce the UAT, or sign acceptance on behalf of Team 47.

| Review stage | Reported result | Interpretation / remaining action |
|---|---|---|
| Team 47 report | 11 PASS, 3 PARTIAL, 1 BLOCKED, 0 FAIL | Original report tally; retain as reported. |
| FD-14-only reclassification | 10 PASS, 4 PARTIAL, 1 BLOCKED | Reclassifying FD-14 alone moves one case from PASS to PARTIAL; this is a classification adjustment, not a new execution. |
| Product Team preliminary strict review | 7 PASS, 7 PARTIAL, 1 BLOCKED | Preliminary only, pending UAT-02 and FD-11 confirmations. Final tester acceptance is unsigned. |
| Product defect/release assessment | No new confirmed product defect requiring a new release identified | OBS-F3 is a test-method mismatch: configure `registrationDeadline` using the owner-authorized PATCH after Event creation. OBS-F1 is a possible UX improvement. OBS-F2 remains an unresolved handoff observation. |
| Previously reported retests | OBS-03, OBS-04 and OBS-07 retests reported PASS | Keep their original evidence under Issue #95; these reports do not substitute for the outstanding independent retests and confirmations still tracked there. |

The UAT/strict-review counts are user-supplied from the received report/review. They are not independently recalculated in this repository, and this audit does not claim final UAT acceptance.

## New-fixture persistence verification plan — NOT RUN

This plan concerns creating a separate production fixture for a future revision change. It remains unexecuted and is not needed to describe the supplied existing-fixture before/after CSV comparison. It is not executable until fixture creation, revision change, and cleanup are explicitly approved and available.

### Preconditions

- Written owner/release approval for a production synthetic-data test, named test window, target revision(s), rollback authority and cleanup operator.
- Confirmation that only synthetic Organizer and Participant accounts will be used and that no existing UAT Event, Registration or Attendance is reused.
- A verified deployed revision identity, image digest, service URL and database target; no test proceeds from `NODE_ENV` or a guessed database.
- A run manifest containing a unique title/UUID, account IDs, intended Event/Registration IDs, start/end timestamps, and an abort/cleanup owner.
- A rollback decision and migration-compatibility review before changing revisions.

### Minimum safe fixture

One dedicated synthetic Organizer account, one dedicated synthetic Participant account, one newly created published Event with a unique title and future registration window, and one ACTIVE Registration. No Attendance is required for the persistence check. Capture the returned IDs and all relevant fields before any revision change.

### Authorized operations and cleanup conclusion

Organizer login is `POST /api/v1/auth/login` (`server/src/app.ts:27–38`). Event creation is `POST /api/v1/events` (`:45–58`). Participant registration is `POST /api/v1/events/:eventId/registrations` (`:82–102`), with identity derived from the authenticated session. Authorized reads are Organizer Event detail (`:295–307`), Organizer registrations (`:311–348`), Organizer summary (`:358–396`), and Participant registration list/detail (`:238–260`).

The repository has **no public Event-delete or Registration-delete API**. Cancellation is an authorized Participant operation, `POST /api/v1/me/registrations/:registrationId/cancel` (`server/src/app.ts:131–156`), and is valid only before Event start when the registration is ACTIVE and not checked in. It changes the row to `CANCELLED`, sets `cancelledAt`, and deliberately preserves historical Registration data; therefore cancellation is not deletion and is not sufficient cleanup by itself.

Prisma confirms `Registration.event` and `Registration.participant` use `onDelete: Restrict`, while Attendance and Event relationships also use restrictive deletes (`server/prisma/schema.prisma:51–103`). An Event with a Registration cannot be deleted until dependent Registration (and any Attendance) rows are removed. The scripts and integration tests use direct Prisma deletion only against isolated test fixtures; that is not an approved production procedure. Consequently, production fixture cleanup is **BLOCKED** until the owner supplies an approved administrative/operator procedure with exact run-owned IDs and authorization. Do not invent an endpoint, bypass authorization, or issue direct production SQL.

### Controlled persistence sequence

1. Obtain the preconditions above and record the release/revision identity.
2. Login as Organizer, create the unique Event, then login as Participant and create the Registration.
3. Capture Event fields `id`, `organizerId`, title, description, location, start/end, deadline, capacity, publication state and `createdAt`; capture Registration ID, Event ID, Participant ID, status, `registeredAt` and `cancelledAt`.
4. Change revision only through the documented approved release procedure; do not run this step during this audit.
5. After readiness, use fresh authenticated sessions to repeat all authorized reads and compare IDs, associations, status, timestamps and capacity/publication fields before/after. Fresh sessions distinguish persistence from a cached browser response.
6. If any comparison fails, stop and preserve evidence. If all pass, execute cleanup only through the approved operator procedure; otherwise the run remains blocked with live synthetic data requiring owner action.

## Rollback semantics

`deploy/release.sh:54–83` resolves the selected Artifact Registry tag to an immutable digest. In normal mode it updates and waits for the migration job, then updates the Cloud Run service. In rollback mode (`ROLLBACK=true`) it **deploys the previously built immutable image as the service's new latest revision**; it does not route traffic to an existing revision object. The subsequent `gcloud run services update-traffic ... --to-latest` sends 100% traffic to that newly created latest revision, even if traffic had previously been pinned. Previous-image compatibility with the current database schema, migration state and actual traffic restoration is **NOT VERIFIED**; no rollback was executed.

## Issue #99 gate status

| Gate | Status | Evidence / limitation |
|---|---|---|
| Source/deployment traceability | PASS (scoped) | PR #110 merged as `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`; deployment run `48302335473` used that exact SHA. Artifact Registry index and Cloud Run platform manifest were matched by manifest inspection. SLSA build level remains unknown. |
| Public health/readiness smoke | PASS | Deployment job logged `PASS /health`, `PASS /api/ready`, `PASS /`; independent GETs at 12:49 UTC returned HTTP 200 and expected JSON. This audit repeated read-only GETs at 14:25:01Z and observed `{"status":"ok"}` and `{"status":"ready"}`. Authenticated login was skipped by the workflow. |
| Cloud Run latest revision / traffic | PASS (last observed; handoff baseline) | The last read-only service inspection reported `eventcheck-00018-vmv` latest created/ready with 100% traffic and Ready/ConfigurationsReady/RoutesReady true. The revision was ready/healthy. The requestor reports that this release was handed to the external UAT team; expected traffic remains 100% to the final release, but this continuation did not refresh Cloud Run state. This does not prove row-level persistence. |
| Migration execution and physical ledger | PASS (owner-supplied scoped evidence) | Release execution `eventcheck-migrate-9v9jz` completed successfully (1/1); logs say seven migrations found and no pending migrations. The supplied post-deployment ledger CSV contains all seven repository migration names, each finished with one applied step and none rolled back. This audit inspected the export; it did not connect to the database. |
| Physical indexes and duplicate checks | PASS (owner-supplied scoped evidence) | Post-deployment export contains the same 21 application index names/unique flags/readiness/definitions as the pre-deployment export; all 21 are valid and ready. A separate `_prisma_migrations_pkey` is included in the post export. Duplicate login and duplicate ACTIVE Participant/Event aggregates both report zero groups and zero excess rows. These are supplied point-in-time query outputs, not an independent live query by this audit. |
| Persistence across revision change | PASS (owner-supplied, scoped) | The available pre-deployment CSV (18:15:56 ICT) and post-deployment CSV (20:24:53 ICT) contain the same 11-column header and one identical Event/Registration row; their SHA-256 hashes match. The separately named `studio_results_20261209_1926.csv` and `studio_results_20261209_2024.csv` are not present, so those exact exports are not verified. This proves only the selected row/fields represented by the available files. |
| Participant and Organizer authenticated UI views | PASS (owner-supplied screenshots, scoped); authenticated HTTP smoke PENDING | Inspected screenshots show signed-in Participant and Organizer views for the target Event/Registration. They show ACTIVE / Not Checked In; Organizer view also shows PUBLISHED, capacity and summary. Screenshots do not establish HTTP status codes or the login/logout sequence. Authenticated HTTP/role-specific smoke is a recorded release follow-up, not optional; defer it until Issue #95 UAT is complete and separately authorized. |
| Participant session and own-registration retrieval | PASS (previously supplied, scoped) | Earlier requestor-supplied `/api/v1/me` and own-registration observations identify the Participant role and ACTIVE target record. They were from the prior revision and do not independently prove post-deployment API retrieval. |
| Automated Cloud SQL backup availability | PASS (availability only) | Read-only CLI lists seven successful automated backups; latest ID `1796785200000` reports SUCCESSFUL and end time `2026-12-09T04:42:28.447Z`. Backup availability does not prove successful restore. |
| Backup/PITR configuration | BACKUPS VERIFIED; PITR DISABLED | Cloud SQL Console screenshot explicitly reports automated backups Enabled, seven retained, and Point-in-time recovery Disabled. The seven backups are availability evidence only; PITR is a confirmed recovery limitation. |
| Previous image availability | PASS (image exists); runtime compatibility NOT VERIFIED | Prior revision `eventcheck-00017-nbs` and Artifact Registry digest `sha256:6db10709…` are still described. Revision is now retired after the release; no rollback was executed. |
| Rollback execution | PREPARED; SUSPENDED pending UAT retest/acceptance disposition and separate owner window | Procedure reviewed; the requestor reports teammate approval for application-only rehearsal. No Production rollback was performed, and exact approval metadata was not independently located. Resume only after UAT-02 / FD-11 confirmations and final acceptance disposition are recorded and the release owner authorizes the separate maintenance window. |
| Database restore | NOT RUN; outside reported rollback approval | Backups are not restore evidence; no restore/rehearsal was performed. No restore authorization was supplied. |
| Security disposition for release | APPROVED WITH RECORDED CONDITIONS; residual debt remains | PR #110 approvals accept the documented residual risks subject to the 2026-11-27 temporary team disposition. Vulnerabilities and runtime-image exposure remain; reassessment is due 2026-12-13 subject to grading availability. |
| PR #110 exact-head CI | PASS | `CI & Docker Build` / `test-and-docker` SUCCESS for exact PR head `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`, run `48299377810`, completed `2026-12-09T12:17:20Z`. Isolated PostgreSQL initialization and integration-test steps succeeded. The post-merge deployment run is recorded separately. |
| Independent final UAT (#95) | REPORT RECEIVED; PRELIMINARY PRODUCT TEAM REVIEW COMPLETE; FINAL ACCEPTANCE PENDING | Team 47 reported 11 PASS / 3 PARTIAL / 1 BLOCKED / 0 FAIL; the Product Team preliminary strict review is 7 PASS / 7 PARTIAL / 1 BLOCKED, pending UAT-02 and FD-11 confirmations. Final tester acceptance is unsigned. Continue retests/confirmations under Issue #95; no rollback or account-interfering production checks until disposition and a separate release-owner window. |
| Final DoD/security (#100) | NOT RUN | Separate gate. |

Issue #99 remains **PARTIALLY COMPLETE — Independent Final UAT report received and reviewed; awaiting retest/acceptance disposition and an authorized rollback window.** Deployment, public health checks, the available selected-row before/after comparison, and owner-supplied post-deployment ledger/index/duplicate exports are verified at the stated scope; supplied Participant/Organizer screenshots corroborate rendered state. No independent database connection or authenticated HTTP status capture was performed by this audit. Authenticated HTTP/role-specific smoke is a recorded release follow-up and is pending. Team 47 reported 11 PASS / 3 PARTIAL / 1 BLOCKED / 0 FAIL; reclassifying FD-14 alone yields 10 PASS / 4 PARTIAL / 1 BLOCKED; the Product Team preliminary strict review yields 7 PASS / 7 PARTIAL / 1 BLOCKED, pending UAT-02 and FD-11 confirmations. Final tester acceptance remains unsigned. No new confirmed product defect requiring a new release was identified by the preliminary review; OBS-F3 is a test-method mismatch, OBS-F1 a possible UX improvement, and OBS-F2 remains unresolved. The received report records OBS-03/04/07 retests as PASS; any additional independent retests and confirmations remain tracked under Issue #95. PITR is confirmed disabled. The requestor reports teammate approval for an application rollback rehearsal, but no linked approval metadata was independently verified; rollback is suspended until retest/acceptance disposition and a separately authorized window. Previous-image runtime compatibility remains NOT VERIFIED. A fresh on-demand backup is recommended before rehearsal, subject to separate approval; none was created. Database restore remains NOT RUN, outside reported rollback approval. No report tally is treated as signed final tester acceptance and Issue #99 is not complete.

### PR #110 reviewer requests

| Reviewer request | Status | Evidence / limitation |
|---|---|---|
| Team release approval and security-risk disposition | APPROVED WITH CONDITIONS | Ttime52 approved the release PR on 2026-12-09 and KwanchanokThungsuk confirmed release approval before merge; both accepted documented residual security risks subject to the recorded team disposition. See exact links below. This is not an unconditional security claim. |
| Pre-deployment persistence baseline | CAPTURED; limitations documented | The only local baseline CSV is timestamped 2026-12-09 18:15:56 ICT; a separate approximately 19:26 ICT export was not found. The snapshot predates deployment and does not itself prove post-deployment persistence. |
| Recovery and rollback plan | DOCUMENTED; rollback/compatibility execution pending | Ttime52 approved the PR #111 evidence scope while keeping restore, rollback and compatibility unverified. PR #110 explicitly lists actual rollback execution and compatibility as post-merge follow-ups. Backup and image availability are verified; rollback and restore were **NOT RUN**. Restore-test necessity for Issue closure is not explicit and needs owner clarification. |
| PR #110 CI | PASS for exact PR head | `CI & Docker Build` / `test-and-docker` succeeded for `aae0d695b3d9cb914d6f9e252eb70d52095bebf0` in run `48299377810` at `2026-12-09T12:17:20Z`; PostgreSQL integration step succeeded. The deployment run is separate. |
| Deployment and post-deployment procedure | DEPLOYED; post-deployment verification PARTIAL | Deployment run and public GET checks pass. The owner-supplied CSV pair matches across 11 selected fields; owner-supplied ledger/index/duplicate exports and UI screenshots support the scoped checks. Authenticated HTTP status/login/logout evidence remains pending as a recorded release follow-up; defer further account requests until Issue #95 UAT is complete and separately authorized. The database exports were not independently queried by this audit. |

### PR #110 GitHub status — owner-verified metadata

| Field | Reported value |
|---|---|
| PR state / draft | MERGED / not draft |
| Base SHA before merge | `5d42ac33cbea4061b87779102bdfc91f54a75082` |
| Current `main` SHA | `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` |
| Staging source branch at current review | `sprint-3-staging`, `aae0d695b3d9cb914d6f9e252eb70d52095bebf0` |
| Release merge commit / merged by / time | `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` / Ttime52 / `2026-12-09T12:30:37Z` |
| Review decision | APPROVED; Ttime52 submitted `2026-12-09T12:20:57Z`; [review](https://github.com/Ttime52/EventCheck/pull/110#pullrequestreview-6260031129) |
| Exact-head PR CI | SUCCESS; run `48299377810`, event `pull_request`, head `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`, completed `2026-12-09T12:17:20Z`; [run/job](https://github.com/Ttime52/EventCheck/actions/runs/48299377810/job/148287272373) |
| Deployment workflow / event / result | `Deploy to Cloud Run` / `push` to `main` / SUCCESS |
| Deployment run / interval | `48302335473`; `2026-12-09T12:30:41Z`–`12:36:07Z` |
| CI & deploy jobs | `ci / test-and-docker` SUCCESS; `deploy-and-smoke-test` SUCCESS |
| Evidence | [deployment run](https://github.com/Ttime52/EventCheck/actions/runs/48302335473); jobs `148297627830`, `148299157431` |

PR/review/merge metadata and run/job details were independently inspected through GitHub CLI/API for this update. PR #110 is merged; approval applied to merging the release branch and explicitly identified post-merge follow-ups. It does not grant blanket operational authorization for rollback, restore, or business-data writes. Exact-head run `48299377810` is a `pull_request` run for `aae0d695b3d9cb914d6f9e252eb70d52095bebf0` and concluded SUCCESS at `2026-12-09T12:17:20Z`. Setup, isolated PostgreSQL initialization/migration/seed, server unit tests, PostgreSQL integration, frontend/typecheck/build, Playwright, and Docker steps report SUCCESS. The run metadata does not provide authoritative per-test counts; none are inferred.

### Recorded approval and recovery scope

- Ttime52's [PR #110 approval review](https://github.com/Ttime52/EventCheck/pull/110#pullrequestreview-6260031129), submitted `2026-12-09T12:20:57Z`, approves merging `sprint-3-staging` into `main`. It explicitly lists final deployment verification, post-deployment persistence, authenticated smoke tests, actual rollback execution/compatibility, and Independent Final UAT as post-merge follow-ups. It accepts documented residual security risks subject to the team's recorded risk disposition.
- KwanchanokThungsuk's [PR #110 release-approval comment](https://github.com/Ttime52/EventCheck/pull/110#issuecomment-7551024122), posted `2026-12-09T12:29:45Z`, confirms release approval and the merge decision, while likewise acknowledging deployment, persistence, rollback compatibility, and Independent Final UAT as follow-ups.
- Ttime52's [PR #111 evidence review](https://github.com/Ttime52/EventCheck/pull/111#pullrequestreview-6259920504), submitted `2026-12-09T12:13:18Z`, approves the evidence-consolidation scope and explicitly agrees to keep restore, rollback execution, and runtime compatibility marked unverified; it says to keep Issue #99 open until release approval, authorized recovery confirmation, deployment, authenticated smoke and before/after persistence are complete.
- These records confirm approval to merge and conditional acceptance of the documented risk disposition. They do not authorize production fixture creation or cleanup, direct SQL writes, traffic changes, rollback, restore, or creation of recovery resources. No such authorization is inferred here.

## Pre-deployment persistence verification — Existing UAT-07 Fixture

**Result: PASS for the supplied pre-deployment Participant/Organizer observation (read-only business-data verification); cross-revision comparison is recorded separately below.**

Before the final deployment, the requestor supplied authenticated API observations from a read-only business-data verification of the existing Sec01-Team047 UAT-07 fixture against the production EventCheck service. This later documentation update performed no additional calls as part of that earlier observation. The supplied evidence identifies:

- Event ID: `12b34fe4-96d0-4851-b460-2f67de295000`
- Event title: `UAT-T47-20261128-01-07 Persistent Registration`
- Registration ID: `55a08be7-b01b-42b1-83db-d5ebb14622f4`
- Event ID on Registration: `12b34fe4-96d0-4851-b460-2f67de295000`
- Registration status: `ACTIVE`
- Created at: `2026-11-28T11:23:57.348Z` (28 November 2026, 18:23:57.348 ICT)
- Organizer registrations API: HTTP `200`
- Response key: `registrations`
- Expected Registration found: `true`
- Latest ready Cloud Run revision: `eventcheck-00017-nbs`
- Traffic allocation: `100%` to `eventcheck-00017-nbs`

The existing Registration remained retrievable through the production Organizer API while revision `eventcheck-00017-nbs` was latest ready and received all service traffic. This is evidence that the existing synthetic UAT-07 Registration remained present and readable on the observed serving revision.

### Scope and limitations

- The supplied verification was read-only with respect to Event/Registration business data: no Event or Registration was created, modified, cancelled or deleted.
- Login creates a Session record, so this was not a zero-write database operation; the requestor supplied the authenticated observations and confirmed logout after capture.
- The check used an existing synthetic UAT fixture with permission to inspect it.
- It did not create a new synthetic Event or Registration for Issue #99.
- Participant identity and own-registration retrieval were supplied from the serving application at the earlier revision; that observation alone did not compare state across a revision change.
- No direct database query or database restore test was performed.
- Rollback readiness and previous-image/database compatibility were not tested.
- This is a scoped persistence result only and does not complete the Issue #99 release gates.

The evidence files are inventoried below. The previously committed Cloud Run screenshot contains the local username and host in its terminal prompt; inspection found no credentials or secret values. Preserve the historical original and use a redacted derivative for any future reuse. The rollback-readiness and API screenshots remain redaction-required; the two specifically excluded screenshots remain excluded.

The earlier UAT-07 observation remains a pre-deployment result. A scoped comparison of the available pre-deployment and post-deployment CSVs, plus supplied UI screenshots, is documented below; direct post-deployment SQL/API calls by this audit remain unperformed.

## Untracked file audit: `12.2.3`

Read-only inspection found a regular empty file (`0` bytes), created and modified `2026-12-09 15:51:36 +07`, with the extended attribute `com.apple.provenance`. Repository search found no reference in Git-tracked files, scripts, logs or documentation. Its origin is **ORIGIN UNKNOWN**. It was not modified, renamed, deleted, staged or added to the documentation change.

## Earlier Participant API observation — PASS (supplied, pre-deployment)

The Participant routes are scoped by the authenticated session's Participant ID: `GET /api/v1/me`, `GET /api/v1/me/registrations`, and `GET /api/v1/me/registrations/:registrationId`. This documentation update performed no additional Production calls. The requestor supplied the authenticated `/api/v1/me` and own-registration observations and confirmed logout. Login creates a Session record, so the supplied verification was not a zero-write database operation; it was read-only with respect to Event/Registration business data.

The requestor also supplied post-deployment Participant and Organizer screenshots, described below. These support the visible UI state. If the reviewer requires an HTTP-level authenticated smoke result in addition to the screenshots, the account holder must separately capture sanitized route/status evidence and confirm sign-in/sign-out; do not infer either from the images or expose credentials/cookies.

The requestor reports that the earlier `GET /api/v1/me` identified Production Demo Participant A with role `PARTICIPANT`, and confirmed logout after capture. The supplied earlier registration retrieval reports Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4`, Event `12b34fe4-96d0-4851-b460-2f67de295000`, the expected UAT-07 title, `ACTIVE`, and `registeredAt` `2026-11-28T11:23:57.348Z`. This is **PASS (supplied, scoped)** for the earlier Participant identity and own-registration observation only; it is not evidence of post-deployment HTTP status codes or login/logout execution.

## Post-deployment persistence and UI evidence — PASS (scoped, owner-supplied)

The requestor supplied `persistence-after-final-deployment.csv` and three post-deployment UI screenshots. The CSV is ASCII CSV with one data row and 11 fields. The available pre-deployment `persistence-before-deployment.csv` has the same header and a row byte-for-byte equal to the after-deployment row. Both files have SHA-256 `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55`. The before file metadata is `2026-12-09T18:15:56+07:00`; the after file metadata is `2026-12-09T20:24:53+07:00`. No field changed in the available pair.

The specific filenames `studio_results_20261209_1926.csv` and `studio_results_20261209_2024.csv` were not found under the repository. The available pair instead uses the repository names above; therefore the requested 19:26 export is **MISSING**, and the exact filename/time provenance of that export cannot be confirmed. The comparison is **PASS, scoped to the one selected Event/Registration row in the available CSVs**, not a complete database persistence or restore test.

| Field | Pre-deployment / post-deployment result |
|---|---|
| `event_id` | Same: `12b34fe4-96d0-4851-b460-2f67de295000` |
| `title` | Same: `UAT-T47-20261128-01-07 Persistent Registration` |
| `capacity` | Same: `2` |
| `startAt` / `endAt` | Same: `2026-12-10T02:00:00Z` / `2026-12-10T04:00:00Z` |
| `registrationDeadline` | Same: empty |
| `registration_id` | Same: `55a08be7-b01b-42b1-83db-d5ebb14622f4` |
| `registration_status` | Same: `ACTIVE` |
| `registration_timestamp` | Same: `2026-11-28T11:23:57.348` |
| `cancelledAt` | Same: empty / NULL representation |
| `attendance_count` | Same: `0` |

The original Organizer screenshot visibly included an unrelated Participant UUID. Its raw file remains unchanged and is classified **DO NOT STAGE / REDACTION REQUIRED**. The separate `persistence-after-organizer-redacted.png` masks only that UUID row with an opaque fill sampled from the screenshot; pixel comparison verified that no pixels outside the redaction rectangle changed. The Participant UUID is not transcribed here.

Visual inspection of supplied post-deployment screenshots:

- [Organizer registrations, redacted](evidence/issue-99/persistence-after-organizer-redacted.png): target Registration ID is visible, status `ACTIVE`, attendance `Not Checked In`; summary shows capacity 2, Active 1, Cancelled 0, Remaining seats 1, Checked in 0, Not checked in 1, and attendance rate 0.0%. Check-in is disabled because the Event is upcoming.
- [Organizer Event details](evidence/issue-99/persistence-after-organizer-event.png): target Event ID, title, capacity 2 and `PUBLISHED` state are visible.
- [Participant registration detail](evidence/issue-99/persistence-after-participant.png): synthetic Participant role and target Registration ID/title are visible; registration is `ACTIVE` and attendance is `Not Checked In`.

These screenshots support the rendered UI state at capture. They do not show network response status codes, prove that this audit observed the login or logout sequence, or establish the role through an independent API response. The participant-session screenshot is deliberately excluded and was not opened. No after-deployment business-data mutation was performed by this audit.

## Screenshot and evidence inventory

The inventory distinguishes files already tracked at the current branch HEAD, untracked excluded/redaction-required files, and absent artifacts. Source screenshots remain unchanged. Separate derivatives exist for the redacted Organizer registration screenshot and the backup screenshot crop; both are working-tree files and have not been staged.

| Local evidence file | Classification and content review |
|---|---|
| `persistence-before-deployment.csv` | **COMMITTED.** Tracked at current HEAD; one synthetic UAT Event/Registration baseline, no Participant ID or credentials. Metadata `2026-12-09T18:15:56+07:00`; SHA-256 `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55`. Pre-deployment only; the requested 19:26-named file is missing. |
| `persistence-after-final-deployment.csv` | **SAFE TO COMMIT.** ASCII CSV, 11 columns and one row; all fields equal the available baseline row; no Participant ID or credentials. Metadata `2026-12-09T20:24:53+07:00`; SHA-256 `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55`. |
| `production-index-verification.csv` | **COMMITTED.** Tracked at current HEAD; schema/index definitions and validity/readiness flags, with no row-level participant data or credentials. |
| `cloud-run-revision-terminal.png` | **REDACTION REQUIRED; already tracked/committed.** Read-only inspection found the local terminal username and host in the prompt; no password, token, cookie, authorization header, database credential, or secret value is visible. This image was already tracked and merged through PR #109. Do not delete it or rewrite history. For any new evidence package, make a separate derivative that crops the prompt and unrelated editor contents while retaining only the revision/traffic output, inspect it, and link the derivative; the original remains unchanged. |
| `production-migration-ledger.png` | **COMMITTED.** Tracked at current HEAD; viewed locally: seven migration rows marked APPLIED, no credentials or business-row values. This is pre-deployment screenshot evidence. The post-deployment ledger is separately represented by the owner-supplied CSV listed below; no direct post-deployment SQL was executed by this audit. |
| `production-indexes.png` | **COMMITTED.** Tracked at current HEAD; viewed locally: Cloud SQL Studio query and index definitions, no business-row values. CSV is the fuller 21-row inventory. |
| `production-duplicate-login.png` | **COMMITTED.** Tracked at current HEAD; aggregate result only, zero duplicate lower-case login groups/excess rows; no login identifiers shown. |
| `production-duplicate-registration.png` | **COMMITTED.** Tracked at current HEAD; aggregate result only, zero duplicate ACTIVE participant/Event groups/excess rows; no participant/registration IDs shown. |
| `production-after-migration-ledger.csv` | **SAFE TO COMMIT after owner/evidence policy review.** Owner-supplied CSV, 7 data rows, matches all seven migration directory names; each row has finished timestamp and 1 step, none rolled back. Metadata `20:57:59 ICT`; SHA-256 `7a3ef0acb45848a5aa059886c84290b003a87e1a58b03c1f3de8bdacd9d907c2`. No credentials or business-row identifiers. Audit did not query Production directly. |
| `production-after-index-verification.csv` | **SAFE TO COMMIT after owner/evidence policy review.** Owner-supplied CSV with 22 rows (21 application indexes plus `_prisma_migrations_pkey`), all valid and ready; its application definitions match the pre-deployment export. Metadata `21:00:02 ICT`; SHA-256 `f31d1442f246f38db0cb5b0cde790bb529f8fd2ff8a463028207b161280344eb`. No row-level user data. |
| `production-after-duplicate-login.csv` | **SAFE TO COMMIT after owner/evidence policy review.** Aggregate-only output reports `0` duplicate login groups / `0` excess rows. Metadata `21:01:45 ICT`; SHA-256 `7be4cd2997fc013551264ebad5ab5477e3fbf413268dfe7eb87708f9044b9fd3`. |
| `production-after-duplicate-registration.csv` | **SAFE TO COMMIT after owner/evidence policy review.** Aggregate-only output reports `0` duplicate ACTIVE registration groups / `0` excess rows. Metadata `21:02:12 ICT`; SHA-256 `54c56f572c0db8b7861dfc74e298c615626d2c1cf7cf8c35f03caff8d2b4b4c7`. |
| `production-backup-verification.png` | **EXCLUDE RAW.** Preserve unchanged. PNG 2048×1330, SHA-256 `cd898ea139554d59966705707a7cef85ccc92b4ce94c039c693a6495669252bb`. It confirms backup enabled, 7 retained, seven successful entries, and PITR Disabled, but includes unrelated browser tabs/profile UI. No credentials, cookies, tokens, or secret values were observed. |
| `production-backup-verification-redacted.png` | **SAFE TO STAGE.** Pixel-faithful crop of the original PNG; preserves colors and all backup settings/seven entries, removes browser tabs/profile UI and surrounding personal interface. PNG 1718×930; SHA-256 `c7b3a5b0f88727cd54df97e93e080167cb6e1da1a8295358dadf87709f03e6ef`. The original remains unchanged. |
| `production-rollback-readiness.png` | **REDACTION REQUIRED.** Shows Artifact Registry digest lookup and SLSA unknown, but terminal prompt exposes local username/host; redact prompt and unrelated output, retaining digest/SLSA status. Original unchanged. |
| `persistence-before-organizer.png`, `persistence-before-organizer-event.png` | **COMMITTED.** Tracked at current HEAD; viewed locally: synthetic demo account/Event, summary and event fields; no credentials or UUIDs visible. Before-deployment evidence only. |
| `persistence-before-organizer-api.png` | **REDACTION REQUIRED.** Response exposes participant identifiers; redact participant ID/name and unrelated response details, retaining only minimum approved target Event/Registration fields. |
| `persistence-before-participant.png` | **COMMITTED.** Tracked at current HEAD; viewed locally: synthetic Participant and target Event/registration state; no credentials or UUIDs visible. Does not establish post-revision persistence. |
| `persistence-after-organizer.png` | **DO NOT STAGE / REDACTION REQUIRED.** PNG 2047×1200; modified `20:33:03 ICT`; contains target registration and summary but also an unrelated Participant UUID. Original SHA-256 `f5b38c80115957a3a55ba768e996ba7268d1d4ca3578bbbf0c1fd6d4645f11b1`; original preserved unchanged. |
| `persistence-after-organizer-redacted.png` | **SAFE TO COMMIT.** PNG 2047×1200; separate derivative masks the Participant UUID row using sampled background color. Pixel verification found zero changes outside the redaction rectangle. SHA-256 `634838c65a6eda4a85f11260c8ac9b28199ab710668a0191459955d10772d5a2`. Visually inspected after redaction; original screenshot colors/content outside the mask are preserved. |
| `persistence-after-organizer-event.png` | **SAFE TO COMMIT.** PNG 2048×1330; modified `20:33:58 ICT`; visually confirms target synthetic Event ID/title, capacity 2 and PUBLISHED state. No credentials or Participant UUID visible. SHA-256 `cd0d811a4907f831f208385b3fb74e9845e5a7d960f6f067e0512b47ee9d76a7`. |
| `persistence-after-participant.png` | **SAFE TO COMMIT.** PNG 2048×1330; modified `20:28:20 ICT`; visually confirms synthetic PARTICIPANT view, target Registration ID/title, ACTIVE and Not Checked In. No Participant UUID, credentials, cookies or network headers visible. SHA-256 `7778852f305e5ec14b47393acadbeee4e73056d2a631ef1d1330d8807e9eefb1`. |
| `final-deployment-success.webp` | **REDACTION REQUIRED / DO NOT STAGE RAW.** WebP image, modified `20:38:41 ICT`, SHA-256 `a425106945151a3f2a8e6c20b6ae08365d6a8eb6478903c19d8f9b50480d587c`. Shows successful deployment run, commit and digest; browser chrome includes unrelated tabs/profile UI and a tracking query in the address bar. No credentials/cookies visible. The sanitized CI/deployment details are already recorded in this document; a cropped derivative is optional, raw file should remain unstaged. |
| `persistence-before-participant-api.png` | **REDACTION REQUIRED.** Response contains multiple other Registration/Event identifiers and participant identity fields; redact all unrelated records and identifiers and retain only minimum approved target fields. |
| `participant-session-me.png` | **EXCLUDED.** Explicitly excluded by requestor; previous review found a user UUID and browser/network context. Do not stage or link as included evidence. |
| `persistence-registration-console.png` | **EXCLUDED.** Explicitly excluded by requestor; previous review found unrelated Registration/Event identifiers. Do not stage or link as included evidence. |
| `production-migration-ledger-full.png` | **MISSING.** Exact filename absent; available `production-migration-ledger.png` is separately classified above. |
| `post-deployment-2026-12-09.md` | **WORKING-TREE EVIDENCE.** Sanitized summary of release/deployment observations, owner-supplied CSV comparison and screenshot inspection. It contains no secret payloads or Participant UUID. |
| `studio_results_20261209_1926.csv`, `studio_results_20261209_2024.csv` | **MISSING (exact names).** Not found in the repository. The available before/after CSVs under the names above are structurally valid and identical, but cannot be represented as the specifically named exports. |
| `.DS_Store` at repository root, `docs/`, `docs/sprints/`, `docs/sprints/sprint-3/`, `docs/sprints/sprint-3/evidence/`, and `docs/sprints/sprint-3/evidence/issue-99/` | **EXCLUDED.** Finder metadata; do not stage. |
| `12.2.3` | **EXCLUDED.** Origin unknown; do not stage, rename, modify or delete. |

The derivative `persistence-after-organizer-redacted.png` preserves the original screenshot except for its opaque UUID redaction region; `production-backup-verification-redacted.png` is an exact-color crop of the backup screenshot. Both originals remain unchanged. Other **REDACTION REQUIRED** screenshots remain unchanged and should not be staged until separate derivatives are reviewed. The Cloud Run screenshot is already tracked/committed through PR #109; retain the historical file and use only a reviewed derivative in any future evidence package. Inspection found no credentials or secrets in that screenshot.

### Evidence provenance summary

- **Already committed:** the baseline CSV, index CSV, migration/index/duplicate screenshots, and three before-deployment UI screenshots are tracked at the current staging HEAD. `cloud-run-revision-terminal.png` is also tracked from PR #109 but remains flagged for redaction before future reuse.
- **Current uncommitted evidence:** the post-deployment evidence note, after CSV, redacted Organizer screenshot derivative, Organizer Event and Participant screenshots, four new database CSVs, and the redacted backup screenshot crop are working-tree files. The raw backup screenshot remains unstaged. No file has been staged or committed in this continuation.
- **Excluded:** all `.DS_Store` files, `12.2.3`, `participant-session-me.png`, and `persistence-registration-console.png` remain excluded and are not part of the allowlist.
- **Missing:** exact `studio_results_20261209_1926.csv` and `studio_results_20261209_2024.csv` names and `production-migration-ledger-full.png` remain absent. The repository-named persistence pair is identical and hashes match. Backup availability does not prove successful restore.
- **Owner-supplied:** post-deployment persistence CSV, migration ledger/index/duplicate CSVs, and Participant/Organizer/backup screenshots were inspected locally. Current Cloud Run state, Artifact Registry image availability, backup list/configuration, public GETs, migration execution metadata, and revision state were independently checked in this continuation.

The post-deployment visual, persistence, migration-ledger, physical-index, and duplicate-check claims above are based on inspected owner-supplied artifacts. The exact 19:26 export remains missing; no direct live catalog/migration-ledger/duplicate query was executed by this audit. Issue #99 remains PARTIALLY COMPLETE — the Independent Final UAT report is received and reviewed; await UAT-02 / FD-11 confirmations, disposition of the partial/blocked cases, signed tester acceptance, and an authorized rollback window before further authenticated account checks or the rehearsal. Runtime compatibility, backup decision, and separate recovery/security gates remain open.

## Migration and release traceability review

- **Migration execution path:** `.github/workflows/deploy.yml` calls `bash deploy/release.sh` only after CI/build. In normal mode, `deploy/release.sh` resolves the commit-tagged Artifact Registry image to an immutable digest, updates `eventcheck-migrate`, runs `gcloud run jobs execute ... --wait`, and only then updates the service and routes traffic to `--to-latest`. The migration command configured by `deploy/deploy.sh` is `npx prisma migrate deploy`. Rollback mode skips migration. The application entry point `server/src/index.ts` starts the HTTP listener and installs SIGINT/SIGTERM shutdown handlers; it does not run migrations, seeding, or provisioning at startup.
- **Versioned database changes:** seven migration directories exist under `server/prisma/migrations`. They create User/Session, Event, Registration and Attendance structures; add date/capacity/deadline/status constraints and restrictive relationship behavior; create the lower-case unique login index; and create attendance/registration compound uniqueness and lookup indexes. The release workflow ran `prisma migrate deploy`; this audit did not execute a migration.
- **Migration evidence:** pre-deployment evidence reported seven applied migrations. The post-deployment execution `eventcheck-migrate-9v9jz` completed successfully and its logs report seven migrations found and no pending migrations. The supplied `production-after-migration-ledger.csv` independently lists the seven names in `server/prisma/migrations`, each with `finished_at` populated, `rolled_back_at` blank, and one applied step. This audit checked the local CSV against the repository migration names; the CSV remains owner-supplied query output, not a live query performed by this audit.
- **Physical indexes:** the supplied pre-deployment CSV has 21 application indexes; the post-deployment CSV has those same 21 application index keys plus `_prisma_migrations_pkey`. Normalizing the pre/post definition-column name shows identical index names, uniqueness, valid/ready flags, and definitions for all 21 application indexes. All post rows are valid and ready. The partial ACTIVE-registration predicate is unchanged. This compares owner-supplied exports; it is not an independent live query and does not validate all table definitions, foreign keys, check constraints, collation or operator classes.
- **Data constraints:** supplied post-deployment aggregate CSVs report duplicate login groups/excess rows `0/0` and duplicate ACTIVE Participant/Event groups/excess rows `0/0`. These are owner-supplied, point-in-time results inspected locally; the audit did not connect to the database. They do not replace application or database constraint tests.
- **Previous deployment chain (historical):** source commit `5d42ac33cbea4061b87779102bdfc91f54a75082`, Actions run `46238857123`, OCI index `sha256:4a380cadeb6b71caa98b936580850c4779031e1135f51d79230288adae3186f7`, platform manifest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`, revision `eventcheck-00017-nbs`.
- **Final release chain (independently inspected 2026-12-09):** PR #110 merge/release commit `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`; Actions run `48302335473`; Artifact Registry OCI index `sha256:5d4d4d67676ff10e13c9b30580264153f799722d5bf4f7493e8a33cba6dab4fa`; manifest inspection confirms its `linux/amd64` child digest `sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`, matching Cloud Run runtime digest; revision `eventcheck-00018-vmv`. SLSA build level remains unknown. See [sanitized post-deployment evidence](evidence/issue-99/post-deployment-2026-12-09.md).

### Historical serving identity during the UAT window

The Product Team review reports that, during 9 December 2026 21:20–22:00 ICT, all 210 returned Cloud Run request-log entries identified revision `eventcheck-00018-vmv`. This is a reported historical serving-identity result for the returned log set; it does not identify individual testers, accounts, or attribute requests to Team 47. No exact sanitized query or query-output artifact was found in the repository files reviewed for this update. The original query provenance is therefore unavailable here; no new log query was run and no log artifact was created. Preserve this as report-supplied evidence, not an independently reproduced audit result.

## Rollback-readiness distinctions

| Area | Status | Finding |
|---|---|---|
| Application revision rollback procedure | DOCUMENTED; NOT EXECUTED | Script deploys the selected immutable image as a new Cloud Run revision and uses `--to-latest`; it does not route traffic to an existing revision object. |
| Previous image availability and revision metadata | VERIFIED AVAILABLE; NOT DEPLOYED | `eventcheck-00017-nbs` is retired. Artifact Registry resolves the full source tag `5d42ac33cbea4061b87779102bdfc91f54a75082` to OCI index `sha256:4a380cadeb6b71caa98b936580850c4779031e1135f51d79230288adae3186f7`; the `linux/amd64` platform image matches Cloud Run runtime digest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`. Availability does not establish compatibility. |
| Database backup availability | VERIFIED (availability only) | Latest automated backup `1796785200000` has status SUCCESSFUL and end time `2026-12-09T04:42:28.447Z`; seven backups retained. |
| PITR configuration | CONFIRMED DISABLED | The inspected Cloud SQL Console screenshot explicitly shows Point-in-time recovery Disabled. Do not enable it under this task. |
| Previous-image/schema compatibility | NOT VERIFIED | Source diff from previous release `5d42ac33…` to current release `5bf38ce…` has no changes to Prisma schema, migrations, or `deploy/release.sh`. This is not runtime compatibility evidence. |
| Actual rollback and traffic restoration | Requestor-reported approval; SUSPENDED pending Issue #95 UAT and separate owner window; NOT RUN | The requestor reports explicit teammate approval for an application rollback rehearsal only. No rollback/traffic change was performed here; no independently linkable approval comment for this exact rehearsal was found in inspected PR metadata. Resume only after UAT-02 / FD-11 confirmations, disposition of partial/blocked cases and signed final tester acceptance are recorded, then the release owner authorizes the separate window. |
| Database restore/rehearsal | NOT RUN | Backups do not prove restorability; no restore was performed and no isolated recovery environment is documented in the repository. |

## 2026-12-09 persistence baseline and physical-index comparison

The locally available `persistence-before-deployment.csv` records one **pre-deployment** synthetic fixture: capacity `2`; one ACTIVE Registration; registered at `2026-11-28T11:23:57.348Z`; `cancelledAt` blank; Attendance count `0`. The Event window is `2026-12-10T02:00:00Z` through `2026-12-10T04:00:00Z` (09:00–11:00 Asia/Bangkok); the optional registration deadline is blank. The Organizer screenshot reports Active `1`, Cancelled `0`, Checked In `0`, Not Checked In `1`, Remaining Seats `1`, total records `1`. This establishes a baseline snapshot only, not persistence across a revision change. The file contains IDs; keep it in the restricted evidence set and omit unnecessary identifiers from public reporting.

### Comparison of 21 observed indexes with versioned migrations

The pre-deployment export contains 21 application indexes across User (3), Session (3), Event (4), Registration (6), and Attendance (5). The post-deployment export contains those same 21 plus the `_prisma_migrations` primary key. After mapping the pre-export `index_definition` column to the post-export `definition` column, comparison found **no differences** in the 21 application index keys, uniqueness, validity/readiness flags, or SQL definitions. In particular, the `Registration_active_participant_event_key` predicate in the post export (`status = 'ACTIVE'::"RegistrationStatus"`) matches the versioned migration predicate semantically. Every post-export row, including the internal migration-table primary key, is marked valid and ready.

| Table | Indexes represented in CSV | Migration source |
|---|---|---|
| User | `User_pkey`; `User_loginIdentifier_key`; `User_loginIdentifier_lower_key` | F-01 authentication migration; case-insensitive login migration |
| Session | `Session_pkey`; `Session_userId_idx`; `Session_absoluteExpiry_idx` | F-01 authentication migration |
| Event | `Event_pkey`; `Event_organizerId_idx`; `Event_publicationState_startAt_idx`; `Event_id_organizerId_key` | F-02 event migration; F-06 cancellation/attendance guard migration |
| Registration | `Registration_pkey`; `Registration_eventId_status_idx`; `Registration_participantId_status_idx`; `Registration_participantId_registeredAt_idx`; `Registration_active_participant_event_key`; `Registration_id_eventId_participantId_key` | F-03 registration foundation; F-06 cancellation/attendance guard migration |
| Attendance | `Attendance_pkey`; `Attendance_registrationId_key`; `Attendance_registrationId_eventId_participantId_key`; `Attendance_eventId_checkedInAt_idx`; `Attendance_participantId_checkedInAt_idx` | F-06 cancellation/attendance guard migration |

This is a local comparison of supplied catalog exports against versioned SQL, not an independent connection to the production database. The post-deployment ledger CSV matches all seven migration folder names, has seven completed rows, zero rolled-back rows, and one applied step per row. It does not establish every table definition, foreign key, check constraint, collation/operator class, or broader database health. The duplicate-check CSVs contain aggregate counts only and report zero duplicate login groups and zero duplicate ACTIVE Participant/Event groups. No SQL in this audit was executed against Production.

## Recovery evidence and rollback plan

Read-only Cloud SQL inspection found seven successful automated backups; latest backup `1796785200000` completed at `2026-12-09T04:42:28.447Z`. The Cloud SQL Console screenshot (`production-backup-verification.png`, SHA-256 `cd898ea139554d59966705707a7cef85ccc92b4ce94c039c693a6495669252bb`) shows automated backups Enabled, retention 7, seven successful entries, and Point-in-time recovery Disabled. Its pixel-faithful crop `production-backup-verification-redacted.png` (1718×930, SHA-256 `c7b3a5b0f88727cd54df97e93e080167cb6e1da1a8295358dadf87709f03e6ef`) preserves those settings and entries in original color and removes browser chrome/profile UI; keep the raw screenshot unchanged and unstaged. Backup availability does not demonstrate contents, restore usability, or a successful restore. Database restore and rollback were **NOT RUN**.

Primary prior-image candidate: revision `eventcheck-00017-nbs`, source `5d42ac33cbea4061b87779102bdfc91f54a75082`, OCI index `sha256:4a380cadeb6b71caa98b936580850c4779031e1135f51d79230288adae3186f7`, platform digest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`. Read-only Cloud Run inspection confirms the revision is Ready but retired/Inactive; Artifact Registry confirms the full source tag still resolves to this index. Current serving revision is `eventcheck-00018-vmv`, source `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, OCI index `sha256:5d4d4d67676ff10e13c9b30580264153f799722d5bf4f7493e8a33cba6dab4fa`, platform digest `sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`, Ready/Active with 100% traffic. `deploy/release.sh` accepts a commit-SHA image tag, resolves it to a digest, skips migration when `ROLLBACK=true`, updates the service with that image (creating a **new Cloud Run revision**), and calls `update-traffic --to-latest` to send traffic to that new latest revision. It does not route traffic back to an old revision object. A direct `gcloud run services update-traffic ... --to-revisions=...=100` can switch to an existing revision without creating a revision, but it is not the repository's rollback procedure, and the old revision is currently retired; it should not be the sole planned method. The requestor reports explicit teammate approval for an application rollback rehearsal; this exact approval was not independently located as a GitHub review/comment and is recorded as requestor-reported. It does not extend to database restore, migration reversal, business-data mutation, or unrelated infrastructure changes. No rollback or restore was performed.

The local Git comparison between previous source `5d42ac33cbea4061b87779102bdfc91f54a75082` and deployed source `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` has no diff in `server/prisma/schema.prisma`, `server/prisma/migrations/`, or `deploy/release.sh`. The supplied post-deployment migration ledger and index exports match the seven current migrations and the 21 app index definitions. Together these are positive source/schema signals, not runtime compatibility evidence. Whether the previous image works against current physical schema/data/configuration remains **NOT VERIFIED** until the rehearsal executes.

### Deployment and post-deployment verification sequence

The checked-in workflow `.github/workflows/deploy.yml` runs CI, builds/pushes an immutable image tagged by `github.sha`, invokes `deploy/release.sh`, then runs `deploy/smoke_test.py`. The deployment sequence was executed for release commit `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129` by run `48302335473`; the records below distinguish completed actions from pending checks:

1. **UAT hold and approvals:** the Final Release is handed to the external team for Issue #95. The report is received, but do not begin Production work until UAT-02 / FD-11 confirmations, disposition of partial/blocked cases, and signed final tester acceptance are recorded. Then attach or record the requestor-reported rollback approval, named operator, separate owner authorization, change window, incident contact, database owner acknowledgement, and decision on a fresh on-demand backup. PITR is disabled; do not enable it. Do not infer authority for database restore, migration reversal, business-data mutation, or unrelated infrastructure changes.
2. **Capture baseline after the hold lifts:** capture latest ready revision, 100% traffic and image digest; use the supplied post-deployment migration-ledger/index/duplicate CSVs as historical baseline evidence and obtain fresh authorized read-only checks; capture health/readiness and the existing UAT-07 fixture through its read-only SELECT. Do not create a fixture or use handed-off accounts until the UAT disposition is recorded and the release owner authorizes the separate window. Login/logout creates or invalidates Session records; no Event, Registration, Attendance, or User business-data mutation is part of the planned check.
3. **Deploy through the approved workflow — COMPLETED:** run `48302335473` deployed the `5bf38ce…` image after successful CI and migration job, creating `eventcheck-00018-vmv` and directing 100% traffic to latest. The workflow included deploy smoke checks.
4. **Post-deploy service and UI checks — PARTIAL:** public health/readiness passed. Owner-supplied Participant/Organizer screenshots show the fixture in the final release. CI authenticated smoke was skipped; no HTTP codes are claimed for the screenshots. Authenticated HTTP and role-specific smoke is a recorded release follow-up, not optional; it must wait until the UAT disposition and signed acceptance are recorded and the owner authorizes the separate window. Existing script `deploy/smoke_test.py` accepts one `SMOKE_EMAIL`/`SMOKE_PASSWORD` pair and verifies login, `/api/v1/me` success, and logout, but does not assert role-specific authorization or fixture details. Never expose credentials/cookies or reuse an account during external UAT.
5. **Post-deploy persistence/database checks — PASS (owner-supplied, scoped):** the available pre/post 11-field CSVs match; supplied post-ledger export matches seven migration folders, post-index export matches the 21 application indexes, and aggregate duplicate exports report zero groups/excess rows. These are local-file inspection, not an independent database connection. Exact expected exports `studio_results_20261209_1926.csv` and `studio_results_20261209_2024.csv` remain missing.
6. **Recovery — PREPARED; SUSPENDED; NOT EXECUTED:** user-reported teammate authorization covers application rollback rehearsal only. Keep suspended until the UAT-02 / FD-11 confirmations, partial/blocked-case disposition, and signed final tester acceptance are recorded, and a separate release-owner window is authorized. PITR is confirmed disabled, and latest automated backup predates the final release; recommend a fresh on-demand backup immediately before any rehearsal, subject to separate billable-resource approval. Actual rollback remains unrun and runtime compatibility unproven. No database restore or migration rollback is in scope.

## Prepared application rollback rehearsal runbook — DO NOT EXECUTE FROM THIS DOCUMENT

This runbook is prepared for the next separately authorized change window. No commands below were executed. User reports teammate approval for an application-image rollback rehearsal; the exact approval is not independently linked in GitHub metadata reviewed here. Confirm that this approval covers the chosen no-traffic preflight, traffic cutover, final-image return, operator, time window, monitoring, and emergency authority before acting. Database restore, migration reversal, Event/Registration/Attendance/User mutation, and unrelated infrastructure work are explicitly outside scope.

### Current observed identities and recovery protection

Read-only recheck on 2026-12-09 found project `cpe334-th-008`, region `asia-southeast1`, service `eventcheck`, Cloud SQL instance `eventcheck-pg` RUNNABLE, final revision `eventcheck-00018-vmv` Ready/Active with 100% traffic, source `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, runtime digest `sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`. The previous candidate `eventcheck-00017-nbs`, source `5d42ac33cbea4061b87779102bdfc91f54a75082`, digest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`, is Ready but retired/Inactive; its immutable Artifact Registry digest is currently available. Seven automated backups exist; latest `1796785200000` is SUCCESSFUL, but completed before the current final revision. PITR is disabled. Because rollback would run the previous image against the live database and there is no PITR, an authorized fresh on-demand backup immediately before the test is recommended. Creating it is potentially billable and is **not approved or performed by this task**. A successful backup still would not prove restore capability.

Read-only baseline and checkpoint commands (run only in the approved window for each stage):

```bash
gcloud run services describe eventcheck --project=cpe334-th-008 --region=asia-southeast1 --format='json(metadata.name,status.latestCreatedRevisionName,status.latestReadyRevisionName,status.traffic,status.conditions)'
gcloud run revisions describe eventcheck-00018-vmv --project=cpe334-th-008 --region=asia-southeast1 --format='json(metadata.name,spec.containers[0].image,status.imageDigest,status.conditions)'
gcloud run revisions describe eventcheck-00017-nbs --project=cpe334-th-008 --region=asia-southeast1 --format='json(metadata.name,spec.containers[0].image,status.imageDigest,status.conditions)'
gcloud artifacts docker images describe asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck:5d42ac33cbea4061b87779102bdfc91f54a75082 --project=cpe334-th-008 --format='json(image_summary.digest,image_summary.fully_qualified_digest)'
gcloud artifacts docker images describe asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck:5bf38cecb1af11fe3c9737bf1e158e4ce06c1129 --project=cpe334-th-008 --format='json(image_summary.digest,image_summary.fully_qualified_digest)'
gcloud sql backups list --instance=eventcheck-pg --project=cpe334-th-008 --format='table(id,status,endTime)'
curl --fail --silent --show-error https://eventcheck-4otxlp3nna-as.a.run.app/health
curl --fail --silent --show-error https://eventcheck-4otxlp3nna-as.a.run.app/api/ready
```

After creating a no-traffic or rollback revision, repeat the service description, take the actual `latestReadyRevisionName` from that output, and substitute that exact name in `gcloud run revisions describe REVISION_NAME ...`; do not use a guessed revision name. Confirm traffic percent and image digest from actual output before continuing.

### Optional no-traffic preflight

Cloud Run supports `--no-traffic` and a traffic tag. This can create a new Production revision with the prior immutable image while keeping the existing 100% assignment pinned to the current final revision. The tagged URL can be used for startup, public health/readiness, and approved authenticated smoke checks before a traffic cutover. This is a Production configuration/image change, may start containers that connect to the Production database, and is not a zero-risk or read-only check. It is useful as a safer preflight if the teammate's approval covers it, but **does not satisfy the actual rollback/traffic-restoration acceptance** because user traffic never exercised the prior image.

If separately authorized, the exact candidate command is:

```bash
gcloud run services update eventcheck \
  --image=asia-southeast1-docker.pkg.dev/cpe334-th-008/eventcheck/eventcheck@sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec \
  --project=cpe334-th-008 --region=asia-southeast1 \
  --no-traffic --tag=rollback-preflight
gcloud run services describe eventcheck --project=cpe334-th-008 --region=asia-southeast1 --format='json(status.latestCreatedRevisionName,status.latestReadyRevisionName,status.traffic)'
```

Use only the tagged URL returned in `status.traffic` to exercise that revision. Do not infer the tag URL. Record the new revision and image digest, confirm the original revision remains 100% traffic, then call the repository smoke script against the returned tagged URL. `--no-traffic` leaves traffic pinned to the pre-deploy latest revision; do not assume future `--to-latest` behavior without reviewing the resulting service traffic before each subsequent action.

### Main rehearsal and exact final-image return commands

The repository's documented path is the `ROLLBACK=true` branch of `deploy/release.sh`. It resolves the full commit SHA tag to an immutable Artifact Registry digest, skips tests/build/seed/migration, updates the Cloud Run service to that image (creating a **new** revision), and runs `gcloud run services update-traffic eventcheck --to-latest`, routing 100% to that newly created revision. It does not switch to the pre-existing retired revision object and does not reverse migrations. The script does not pass `--no-traffic`; treat the service update itself as the traffic cutover boundary, not the later explicit `update-traffic` line. Use this path to satisfy the documented rollback procedure, after all preflight gates pass.

Previous-image rollback command (prepared, not run):

```bash
PROJECT_ID=cpe334-th-008 REGION=asia-southeast1 IMAGE_TAG=5d42ac33cbea4061b87779102bdfc91f54a75082 SERVICE_NAME=eventcheck MIGRATE_JOB_NAME=eventcheck-migrate ROLLBACK=true bash deploy/release.sh
```

Known-final-image restoration command (prepared, not run; creates another new revision and routes it to 100%):

```bash
PROJECT_ID=cpe334-th-008 REGION=asia-southeast1 IMAGE_TAG=5bf38cecb1af11fe3c9737bf1e158e4ce06c1129 SERVICE_NAME=eventcheck MIGRATE_JOB_NAME=eventcheck-migrate ROLLBACK=true bash deploy/release.sh
```

The direct routing alternative is the verified Cloud Run CLI form below. It changes traffic only and does not create a new revision or exercise the release script. Use it only if the target revision still exists and is routable; current final revision `eventcheck-00018-vmv` is active now but will no longer be the active revision after the previous image receives traffic. If direct routing is rejected or unavailable, the image-based final restoration command above is the prepared fallback.

```bash
gcloud run services update-traffic eventcheck --to-revisions=eventcheck-00018-vmv=100 --project=cpe334-th-008 --region=asia-southeast1 --quiet
```

### Ordered checkpoints, smoke, persistence, and abort criteria

1. **Authorize and protect:** obtain written confirmation that the application-only rehearsal and exact commands are approved, identify release operator/database owner/on-call reviewer, confirm change window and incident contact. Because PITR is disabled and the latest automatic backup predates this release, request separate approval for a fresh on-demand backup and confirm its SUCCESSFUL status before proceeding. Do not create the backup without that approval. If backup approval is denied, the owner must explicitly decide whether rehearsal is postponed; do not infer risk acceptance.
2. **Verify baseline:** re-run the read-only identity commands above; confirm final revision still has 100% traffic and previous digest is available. Record health/readiness. Have an authorized DB owner capture the persistence SELECT in the [post-deployment evidence](evidence/issue-99/post-deployment-2026-12-09.md) and the ledger/index/duplicate SELECTs in that same file. Reconcile them against the supplied CSVs and existing UAT-07 values. No new fixture is needed.
3. **Optional preflight:** only if included in the approved scope, create the prior-image revision with `--no-traffic`, verify its tagged URL and confirm the final revision still receives 100%; run the public smoke script on that URL. This is a Production mutation and must not happen under this read-only preparation.
4. **Role-auth smoke preparation:** use the existing synthetic Organizer and Participant accounts via an authorized account holder. `deploy/smoke_test.py` accepts one `SMOKE_EMAIL`/`SMOKE_PASSWORD` pair per run and checks login, authenticated `GET /api/v1/me`, logout; values are never printed by the script. Supply each role's password through a hidden prompt/environment mechanism, not command-line arguments, pasted logs, shell tracing, or this document. The script only verifies an authenticated user ID and does not assert the role or the UAT fixture. In a browser, separately confirm Organizer access to the target Event/registration summary and Participant access to their own Registration; record only relevant status/role and never capture cookies/tokens. Login/logout creates/invalidates Session rows; do not interpret this as a zero-write database operation. No User/Event/Registration/Attendance business data should be changed.

   Example for each account, run separately in Bash with shell tracing disabled; type the synthetic login identifier and password at the hidden prompts. Do not paste entered values into logs or save terminal recordings containing prompts:

   ```bash
   set +x
   IFS= read -r -s -p 'Smoke login identifier: ' SMOKE_EMAIL; printf '\n'
   IFS= read -r -s -p 'Smoke password: ' SMOKE_PASSWORD; printf '\n'
   export SMOKE_EMAIL SMOKE_PASSWORD SMOKE_ORIGIN=https://eventcheck-4otxlp3nna-as.a.run.app
   python3 deploy/smoke_test.py https://eventcheck-4otxlp3nna-as.a.run.app
   unset SMOKE_EMAIL SMOKE_PASSWORD SMOKE_ORIGIN
   ```

   Repeat for the other role. The script alone does not establish the account's role; confirm role-specific UI access in an authorized browser session and do not export cookies or response bodies with unrelated user data.
5. **Capture before-rollback persistence:** re-run the existing 11-column SELECT in the [post-deployment evidence](evidence/issue-99/post-deployment-2026-12-09.md) and authorized role-specific reads; save as `rollback-before-<actual-date-time>.csv`, `rollback-before-organizer-smoke.txt`, and `rollback-before-participant-smoke.txt`. Store HTTP status only when directly recorded. Save Cloud Run service/revision/image/traffic output as `rollback-before-service.json`.
6. **Application rollback:** execute the previous-image command. Do not run a migration, seed, restore, or business-data write. Confirm new revision Ready/healthy, expected immutable digest, and 100% traffic. Save command output and read-only service/revision JSON as `rollback-release-output.txt` and `rollback-after-service.json`.
7. **Verify while previous image serves:** repeat public health/readiness; run Organizer and Participant smoke in separate sessions; read the same existing UAT-07 fixture via authorized reads/SELECT; repeat migration ledger, index, and aggregate duplicate checks. Compare persisted fields (Event/Registration IDs, title, capacity, start/end/deadline, Registration status/timestamps, attendance count). Save `rollback-after-previous-image.csv`, `rollback-after-previous-organizer-smoke.txt`, and `rollback-after-previous-participant-smoke.txt`. The seven migration ledger rows should be unchanged; do not execute a migration.
8. **Restore final image:** execute the final-image restoration command above (or, only if the selected emergency plan allows and it is routable, direct traffic back to `eventcheck-00018-vmv`). Confirm a Ready revision with the known final digest and 100% traffic. Save `final-restoration-output.txt` and `rollback-after-restoration-service.json`.
9. **Verify after restoration:** repeat health/readiness, both role checks, the same read-only persistence query, and the migration/index/duplicate checks. Save `rollback-after-final-restoration.csv`, `rollback-after-final-organizer-smoke.txt`, `rollback-after-final-participant-smoke.txt`, and `rollback-evidence-sha256.txt` containing hashes of sanitized outputs. Compare all phases and confirm no Event/Registration/Attendance/User business-data mutation. Session rows may be created/invalidated by authentication.

**Abort before cutover** if identities/digests do not match, image is missing, current final revision is not Ready/100%, ledger/index/duplicate or persistence baseline is unexpected, backup is not approved/successful when required by the owner decision, approval/window/operator/on-call is absent, health/readiness is failing, or the tagged revision cannot start. **Abort during rollback** if the prior image fails readiness/auth/privacy checks, fixture values differ, errors rise, or traffic cannot be positively confirmed. Stop further test requests, notify the authorized operator, and use only the pre-approved final-image restoration command (or verified direct traffic switch); do not attempt database restore, migration reversal, or data repair. If final restoration fails, follow the service owner's incident procedure and do not improvise further Production changes.

### Approval boundary and readiness

**Production rollback rehearsal readiness: BLOCKED pending pre-execution gates.** The application rollback itself is reported approved by the requestor; public GitHub evidence reviewed here does not independently record that specific approval. The current task is preparation only. PITR disabled and the available automatic backup predating the final release require a separate explicit decision on fresh on-demand backup and accepted residual risk. Confirm final details with the Cloud Run service owner and database owner before execution. Restore/PITR enablement, migration reversal, business-data changes, and unrelated infrastructure remain out of scope and unapproved.

## Security risks and required team disposition

The existing [FD-04 security evidence](fd-04-security-business-rules-nfr-evidence.md) records the latest audit counts as **2 critical, 4 high, 1 moderate** across seven package records; the production-filtered audit records **4 high**. It identifies Vitest/test tooling and Prisma configuration dependencies among the affected packages. The same evidence notes that the Dockerfile copies the builder's full `node_modules` into the runtime image, so the production-filtered audit is not proof of the deployed image's contents. No exploitability through an EventCheck endpoint was demonstrated, but the vulnerable packages remain in the assessed dependency tree and image recipe.

The team security-risk disposition is recorded in [Sprint 2 release verification](../sprint-2/release-verification.md#team-security-risk-acceptance): on 2026-11-27, both students agreed to temporarily retain the existing versions through the 2026-12-13 reassessment checkpoint, subject to instructor grading availability and the listed controls. In PR #110, Ttime52's [approval review](https://github.com/Ttime52/EventCheck/pull/110#pullrequestreview-6260031129) and KwanchanokThungsuk's [approval comment](https://github.com/Ttime52/EventCheck/pull/110#issuecomment-7551024122) explicitly accept the documented residual risks for this release, subject to that recorded disposition. This is a real conditional release decision, not a claim that vulnerabilities were fixed or that the service is vulnerability-free. Audit counts remain 2 critical, 4 high, and 1 moderate package records; the runtime image recipe includes the full builder dependency tree. Remediation, actual image-content inspection, and the 2026-12-13 reassessment remain security debt. Approval does not authorize unrelated operational changes.

| Advisory / finding | Affected dependency or component | Severity | Existing mitigation | Remaining risk | Source document and lines | Required release decision |
|---|---|---:|---|---|---|---|
| GHSA-82fw-gwwq-j7x9; GHSA-qxg6-89mg-rqv8 (Vitest package record) | `vitest` 3.2.7; server test tooling | Critical package record | Conditional team deferral and PR #110 release approval subject to the recorded disposition; no public test endpoint demonstrated. | Vulnerable tooling remains in the dependency tree; candidate image package contents/reachability are not fully inspected. | [FD-04 lines 198, 206](fd-04-security-business-rules-nfr-evidence.md#L198); [F-01 lines 57–74](../../security/f-01-dependency-risk-assessment.md#L57) | Preserve controls; inspect image contents and reassess/remediate by the checkpoint while maintaining grading availability. |
| GHSA-5gmw-xhrv-c9v3; GHSA-85c8-ppgw-ccpr | `tinypool` 1.1.1 via Vitest | Critical | Conditional temporary deferral and release approval are recorded; no request-handler use demonstrated. | Present in runtime image recipe; worker-loading risk remains for affected tooling scenarios. | [FD-04 lines 198–200](fd-04-security-business-rules-nfr-evidence.md#L200) | Maintain controls and reassess by 2026-12-13; no remediation is claimed. |
| GHSA-82fw-gwwq-j7x9; GHSA-qxg6-89mg-rqv8 | `@vitest/mocker` 3.2.7 | Moderate | Development/test tooling; no exposed mocker endpoint demonstrated. | Runtime recipe includes full builder dependencies; candidate image not inspected. | [FD-04 lines 199, 206](fd-04-security-business-rules-nfr-evidence.md#L199) | Verify image exposure and remediate or explicitly accept residual production risk; non-reachability is not remediation. |
| Prisma package audit record; individual advisory ID not enumerated in FD-04 | `prisma` 6.19.3 | High | Conditional temporary deferral and release approval are recorded; no exposed CLI endpoint demonstrated. | Full runtime dependency copy may include tooling; an upgrade requires migration/build/integration verification. | [FD-04 lines 201, 206](fd-04-security-business-rules-nfr-evidence.md#L201) | Preserve controls and reassess by 2026-12-13; test any upgrade before release. |
| Inherited `deepmerge-ts` and `effect` audit findings; no separate ID assigned to this aggregate record | `@prisma/config` 6.19.3 | High | Configuration/CLI dependency; no application request-handler import identified. | Transitive tooling is included by the runtime image recipe; source inspection alone does not establish image absence. | [FD-04 lines 202, 206](fd-04-security-business-rules-nfr-evidence.md#L202) | Verify image contents and remediate or explicitly disposition the production risk. |
| GHSA-ggr8-5vv4-36mx / CVE-2026-40345 | `deepmerge-ts` 7.1.5 via Prisma config | High | Known call site merges developer-controlled Prisma configuration; not an application request path. | Stack-exhaustion advisory remains in the dependency tree/runtime image recipe. | [FD-04 line 203](fd-04-security-business-rules-nfr-evidence.md#L203); [F-01 line 22](../../security/f-01-dependency-risk-assessment.md#L22) | Upgrade/override only with compatibility testing, or record explicit time-bounded release risk acceptance. |
| GHSA-7589-6fvf-x4pw | `effect` 3.21.0 via Prisma config | High | Tooling dependency; no application import identified by FD-04. | ReDoS advisory remains in tree/runtime image recipe. | [FD-04 line 204](fd-04-security-business-rules-nfr-evidence.md#L204) | Verify candidate image and record remediation or explicit release disposition plus Prisma regression verification. |
| SEC-03: runtime image copies full builder `/app/node_modules` and backend source | Dockerfile/runtime image | N/A | No public tooling endpoint or reachable EventCheck exploit demonstrated. | Production-filtered audit does not enumerate actual image contents; development/configuration tooling may be present in production. | [FD-04 lines 188, 206](fd-04-security-business-rules-nfr-evidence.md#L188) | Inspect the actual candidate image; harden or obtain explicit residual-risk disposition before deployment. |

The older F-01 assessment also lists `GHSA-38f7-945m-qr2g` for `effect` (F-01 lines 23–25). Reconcile it with the later FD-04 `GHSA-7589-6fvf-x4pw` finding during a fresh registry-backed audit; they are not silently merged here. The recorded totals remain 2 critical, 4 high, 1 moderate package records in the full audit and 4 high records in the production-filtered audit. PR #110 accepts the recorded residual-risk disposition conditionally; it does not imply remediation.

The deployment run emitted a GitHub Actions Node.js 20 deprecation warning for `actions/checkout@v4`, `google-github-actions/auth@v2`, and `google-github-actions/setup-gcloud@v2`. Track this as technical debt under Issue #100; no workflow upgrade was made here.

## Current Issue #99 conclusion

Issue #99 remains **PARTIALLY COMPLETE — Independent Final UAT report received and reviewed; awaiting retest/acceptance disposition and an authorized rollback window**. Read-only GitHub status reports Issue #99 **OPEN** and PR #110 **MERGED/APPROVED**. The handoff release is commit `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, revision `eventcheck-00018-vmv`, deployment run `48302335473`; 100% final-release traffic is the expected handoff state, not newly rechecked in this continuation. Deployment, public health/readiness, the available selected-row persistence comparison, and scoped owner-supplied migration/index/duplicate exports are recorded; these do not amount to full database verification. Participant/Organizer UI screenshots exist. Authenticated HTTP and role-specific smoke is a recorded follow-up, not optional, and is suspended while external UAT is in progress. PITR is **confirmed Disabled**; seven automated backups are available, but successful restore is not proved. The requestor reports teammate approval for application-only rollback, but no linked approval metadata was independently verified; rehearsal is **SUSPENDED / NOT RUN**, and previous-image runtime compatibility is **NOT VERIFIED**. A fresh on-demand backup is recommended before rehearsal, subject to separate approval; none was created. Restore remains outside the reported approval and NOT RUN. The exact 19:26 persistence export remains missing. No UAT result, unconditional release readiness, or Issue closure is claimed.

### Resumption sequence after Independent Final UAT

1. Resolve the UAT-02 and FD-11 confirmations, review the remaining partial/blocked findings with the external team under Issue #95, and obtain signed final tester acceptance; do not presume a pass from the preliminary tally.
2. Reconcile the live final release identity (commit, revision, image digest, readiness, and traffic) using fresh read-only checks.
3. Confirm rollback authorization, authorized operator, maintenance window, on-call contact, and immediate final-image restoration authority with the release owner.
4. Obtain the release owner's separate decision on a fresh on-demand backup, given confirmed disabled PITR and that the latest automatic backup predates the final release. Do not create it without authorization.
5. Capture fresh pre-rollback revision/image/traffic, health/readiness, persistence fields, migration/index/duplicate outputs, and authenticated Organizer/Participant smoke for the existing synthetic UAT-07 fixture.
6. Execute the application-only rollback rehearsal using the documented `ROLLBACK=true` release procedure; do not restore the database, reverse migrations, or change business data.
7. Verify the previous image's runtime compatibility through readiness, authenticated role-specific access, and unchanged fixture/database evidence; record failures without attempting data repair.
8. Restore the final application image using the prepared final-image command and verify its new revision is Ready with 100% traffic.
9. Recheck persistence and database invariants and repeat authorized authenticated smoke; record Session side effects separately from business-data immutability.
10. Obtain final peer review and determine Issue #99 closure readiness, keeping Issue #95, security/DoD #100, restore scope, and any remaining release gate distinct.

## Direct evidence and source links

The following links point to the exact repository source or historical deployment record discussed in this audit:

- [Deployment workflow](../../../.github/workflows/deploy.yml)
- [Deployment Actions run #46238857123](https://github.com/Ttime52/EventCheck/actions/runs/46238857123)
- [Final release deployment run #48302335473](https://github.com/Ttime52/EventCheck/actions/runs/48302335473)
- [PR #110 exact-head CI run #48299377810](https://github.com/Ttime52/EventCheck/actions/runs/48299377810)
- [Sanitized post-deployment evidence](evidence/issue-99/post-deployment-2026-12-09.md)
- [Deployed source commit `5d42ac33cbea4061b87779102bdfc91f54a75082`](https://github.com/Ttime52/EventCheck/commit/5d42ac33cbea4061b87779102bdfc91f54a75082)
- [Final release commit `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`](https://github.com/Ttime52/EventCheck/commit/5bf38cecb1af11fe3c9737bf1e158e4ce06c1129)
- [Migration source](../../../server/prisma/migrations/20261122173000_user_login_identifier_case_insensitive_unique/migration.sql)
- Migration Job evidence: project `cpe334-th-008`, region `asia-southeast1`, Job `eventcheck-migrate`, execution `eventcheck-migrate-kcxpk` (last supplied successful execution 2026-11-29 07:42 UTC). No verified direct Cloud Console URL for this execution is present in repository evidence, so none is invented.
- `docs/sprints/sprint-3/evidence/issue-99/cloud-run-revision-terminal.png` — already committed historical screenshot; inspection found local username/host only, no credential or secret. Preserve the original and use a reviewed redacted derivative for future reuse.

The deployed source commit `5bf38ce…` is from `main` and is distinct from the documentation branch HEAD. The Artifact Registry OCI-index-to-platform-manifest relationship was independently inspected; the linux/amd64 manifest matches the Cloud Run runtime digest. SLSA build level remains unknown.

## Ownership and approval requirements for blocked work

PR #110 release approval and merge are recorded, but no authorization for Production business-data writes, database restore, migration reversal, or fixture cleanup is recorded. The requestor reports teammate approval for an application-only rollback rehearsal. The existing UAT-07 fixture can be checked through read-only business-data verification; login/logout creates or invalidates Session rows. Merge approval does not authorize database mutation.

| Work item | Accountable owner | Authorized executor | Required approval/evidence | Preconditions and expected evidence |
|---|---|---|---|---|
| Post-deployment read-only business-data check of existing UAT-07 fixture | Owner supplied screenshots and CSV exports; authorized DB reader follow-up: **TBD** | Existing Participant/Organizer account holders supplied UI evidence; DB exports were supplied by owner | No new Event/Registration/Attendance is required. Login creates Session records; screenshots do not establish HTTP status or login/logout execution. | The available 11-field CSV comparison is PASS for one fixture; post-ledger/index/duplicate aggregate exports are present and locally inspected. Exact 19:26 export remains missing. Do not edit/cancel/check-in. |
| Application rollback rehearsal | Requestor reports teammate approval for application rollback only; approval metadata not independently linked; **SUSPENDED pending UAT retest/acceptance disposition and authorized window** | Authorized Cloud Run release operator with named on-call reviewer: **TBD** | Resolve UAT-02 and FD-11 confirmations and reported partial/blocked cases, record signed final tester acceptance, then confirm exact approval, window, operators, immediate final-image return authority, and separate fresh-backup decision | Follow the prepared runbook below only after UAT disposition and separate owner authorization. Actual rollback and runtime compatibility remain NOT RUN/NOT VERIFIED. No restore or data/migration changes permitted. |
| Cleanup of any Issue #99 fixture | Production database/data owner: **TBD** | Authorized Production operator or documented administrative operator: **TBD** | Separate written cleanup approval naming exact Event/Registration/Attendance/User/Session IDs, permitted deletion order, retention decision, recovery plan, execution window, authorizer and executor | Confirm run ownership, stop if identity is ambiguous, preserve evidence, execute only the approved administrative procedure, and capture post-cleanup confirmation. Participant cancellation is not cleanup because it preserves historical Registration data. |
| Evidence review and remaining release-gate disposition | PR #110 reviewer Ttime52 and release approver KwanchanokThungsuk (approval recorded 2026-12-09); follow-up reviewer: **TBD** | Project/release reviewer: **TBD** | Review closeout evidence against the remaining gates. Approval to merge does not authorize production mutations, recovery actions, or final UAT. | Review sanitized post-deployment evidence; wait for UAT-02 / FD-11 confirmation and signed acceptance/disposition before authenticated checks and rollback; keep #100 separate. |
| Backup/recovery readiness and any restore rehearsal | Cloud SQL/database owner: **TBD** | Authorized database operator: **TBD** | Confirm the reported backup ID, retention/restore point and safe target; separate written approval for any non-production restore rehearsal | Supply sanitized backup metadata and a documented restore rehearsal result in an isolated authorized target; production restore remains prohibited absent incident-level approval |
| Dependency/image security disposition and reassessment | Both students' 2026-11-27 temporary risk decision and PR #110 approval; remediation owner: **TBD** | Assigned security/remediation owner: **TBD** | Preserve the conditional decision through the 2026-12-13 reassessment, confirm grading availability, inspect image contents, and record remediation/risk follow-up. | Vulnerabilities remain; runtime image packages were not fully audited. Node.js 20 deprecation is tracked under #100. |
| Final deployment/change approval | PR #110 approvals by Ttime52 and KwanchanokThungsuk; deployed by authorized GitHub Actions workflow | GitHub Actions deployment workflow (run `48302335473`) | Completed for release SHA `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`. | Deployment, migration and public smoke recorded; selected-fixture persistence and database exports are now supplied. Authenticated HTTP/role smoke and application rollback/compatibility remain follow-ups. |

## Documentation-only PR boundary

The proposed evidence PR should target `sprint-3-staging`, remain Draft, and use `Refs #99` without closing language. Local workflow inspection shows `.github/workflows/ci-docker.yml` runs on `pull_request` targeting the staging branches, including `sprint-3-staging`; `.github/workflows/deploy.yml` is triggered by `push` to `main`. A documentation PR to staging therefore runs CI/Docker checks but does not trigger the Production deployment workflow. No PR was created and no file has been staged.

The available post-deployment persistence comparison is **PASS (scoped, owner-supplied)**, not full database verification. Supplied post-deployment ledger/index/duplicate exports also pass their limited checks; none were direct database queries by this audit. Authenticated HTTP status/role-specific smoke remains a recorded follow-up and is suspended during external Issue #95 UAT. The application rollback rehearsal is **PREPARED, SUSPENDED, and NOT EXECUTED**; runtime compatibility remains NOT VERIFIED. PITR is confirmed disabled. A fresh on-demand backup is recommended before rehearsal but requires separate approval because it is a Production/billable resource operation. Database restore remains NOT RUN and outside the reported rollback approval. Issue #99 remains **PARTIALLY COMPLETE — Independent Final UAT report received and reviewed; awaiting retest/acceptance disposition and an authorized rollback window**.
