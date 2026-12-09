# Issue #99 — Final Release GCP and Persistence Audit

**Audit date:** 2026-12-09 ICT
**Branch:** `feature/99-post-merge-verification`
**Source baseline audited:** `d89e18a57075abfc8570aac17a6c886e59908e92`
**Current Git HEAD before this documentation edit:** `8fa535efe5371797ce6332465b34e1d44cd9716e`
**Status:** PARTIALLY COMPLETE / BLOCKED

No dedicated Issue #99 audit document existed in the repository; this file is the focused destination for the audit material removed from the FD-05 UAT execution ledger. It does not redefine Issue #95 acceptance criteria. The FD-05 ledger remains limited to independent final-release UAT cases, observations and defect retests; see [FD-05 execution records](../../uat/final-delivery/execution-records.md).

## Evidence provenance

The prior deployment facts above remain **requestor-supplied historical evidence**. This 2026-12-09 refresh also uses requestor-reported read-only Cloud SQL observations and the two local CSV exports listed in the evidence inventory. The CSV contents and repository migrations were inspected locally; Cloud SQL was not queried by this audit, so physical state is supported by supplied evidence rather than independently refreshed database access. PR #110 metadata and its exact-head CI result below are owner-verified CLI results supplied for this update; they do not constitute release approval. No production command, database operation, migration, backup, restore, rollback, or secret access was performed for this update.

## Persistence verification plan — NOT RUN

The plan is not executable until fixture creation, revision change, and cleanup are explicitly approved and available.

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
| Source/deployment traceability | PARTIAL | Supplied evidence identifies deployed source, image/index, revision and run. PR #110's exact-head workflow check is owner-verified PASS; reviewer approval and merge remain blocked. No current live cloud query was made here. |
| Public health/readiness smoke | PASS (supplied) | `/health`, `/api/ready`, `/` passed; authenticated login was skipped. |
| Cloud Run latest revision / traffic | PASS (supplied) | Read-only `gcloud run services describe` evidence reports `eventcheck-00017-nbs` latest ready with 100% traffic; this does not prove cross-revision persistence. |
| Migration execution and ledger | PARTIAL (supplied) | Requestor reports a read-only `_prisma_migrations` check of 7/7 applied, none unfinished/rolled back; the local screenshot visibly lists seven APPLIED rows. Audit did not connect to Cloud SQL. |
| Physical index/data verification | PARTIAL (supplied artifact) | CSV contains 21 valid/ready index definitions matching the versioned migration definitions; requestor reports zero duplicate lower-case login groups and zero duplicate ACTIVE participant/Event groups. No live query was run by this audit; the CSV is a supplied point-in-time export. |
| Persistence across revision change | PARTIAL | Existing UAT-07 Registration read-only business-data verification PASS; full final-release persistence workflow remains NOT RUN / blocked pending approved revision change, verified target and cleanup procedure. |
| Participant session and own-registration retrieval | PASS (supplied, scoped) | Requestor-supplied `GET /api/v1/me` evidence identifies the Demo Participant A role, and the supplied registration retrieval identifies the expected Event/Registration and `ACTIVE` state; logout was confirmed. This is not a full revision-change persistence test. |
| Automated Cloud SQL backup availability | PARTIAL (supplied) | Five successful backups reported; latest ID `1796785200000`. No backup verification screenshot is present locally and no restore was performed. |
| Previous image availability | PARTIAL (supplied) | `eventcheck-00017-nbs` is the nominated primary rollback image/revision; Artifact Registry availability is reported and a local screenshot records the digest lookup. That screenshot requires redaction before commit. Runtime compatibility is unproven. |
| Rollback execution | NOT RUN | Procedure reviewed; no production rollback performed. |
| Database restore | NOT RUN | Backups are not restore evidence; no restore/rehearsal was performed. |
| Security disposition for release | BLOCKED / team disposition required | Existing dependency/image-hardening debt is documented; no evidence here establishes a final release approval or a renewed risk decision. |
| PR #110 exact-head CI | PASS (owner-verified) | `test-and-docker` / `CI & Docker Build` SUCCESS for head `8fa535efe5371797ce6332465b34e1d44cd9716e`, completed `2026-12-09T11:13:52Z`. Review approval remains required and merge state is BLOCKED. |
| Independent final UAT (#95) | NOT RUN | Separate FD-05 gate and acceptance record. |
| Final DoD/security (#100) | NOT RUN | Separate gate. |

Issue #99 remains **PARTIALLY COMPLETE / BLOCKED**. PR #110 is OPEN and non-draft, with `REVIEW_REQUIRED` and merge state `BLOCKED`; its CI passed for the exact supplied head. Human approval is required before creating any production fixture, changing revisions, running migration/rollback operations, or modifying production data.

### PR #110 reviewer requests

| Reviewer request | Status | Evidence / limitation |
|---|---|---|
| Team release approval and security-risk disposition | PENDING | No final release approval or current release-level dependency/image risk decision is evidenced. Existing development risk discussion is not treated as release approval. |
| Pre-deployment persistence baseline | CAPTURED (limitations documented) | Baseline CSV and supplied API observations are inventoried below. They are pre-deployment evidence; the CSV is a supplied point-in-time export, and this audit did not query Cloud SQL. They do not demonstrate persistence across a revision change. |
| Recovery and rollback plan | DOCUMENTED; authorized confirmation pending | Backup and image availability are reported/supplied, but backup contents and previous-image compatibility are not verified. Actual database restore and rollback were **NOT RUN**. |
| PR #110 CI | PASS for exact head only | Owner-verified `CI & Docker Build` / `test-and-docker` SUCCESS for `8fa535efe5371797ce6332465b34e1d44cd9716e`; run/job and timestamp are in the separate GitHub status table below. |
| Deployment and post-deployment procedure | DOCUMENTED; execution pending | Procedure is recorded below. No deployment or final post-deployment verification was performed for this update. |

### PR #110 GitHub status — owner-verified metadata

| Field | Reported value |
|---|---|
| PR state / draft | OPEN / not draft |
| Base SHA | `5d42ac33cbea4061b87779102bdfc91f54a75082` |
| Head SHA | `8fa535efe5371797ce6332465b34e1d44cd9716e` |
| Review decision / merge state | `REVIEW_REQUIRED` / `BLOCKED` |
| Workflow / check | `CI & Docker Build` / `test-and-docker` |
| Conclusion / completed | SUCCESS / `2026-12-09T11:13:52Z` |
| Evidence | [GitHub Actions run/job](https://github.com/Ttime52/EventCheck/actions/runs/48288717554/job/148250193675) |

These metadata were verified by the requestor through GitHub CLI and supplied for this update; this audit did not make GitHub calls. CI success does not imply reviewer approval, release approval, or merge readiness.

## Persistence Verification — Existing UAT-07 Fixture

**Result: PARTIAL — Existing Registration persistence check PASS (read-only business-data verification).**

On 9 December 2026 (Asia/Bangkok), the requestor supplied authenticated API observations from a read-only business-data verification of the existing Sec01-Team047 UAT-07 fixture against the production EventCheck service. This documentation update performed no additional Production calls. The supplied evidence identifies:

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
- Participant identity and own-registration retrieval were supplied from the serving application; no before/after comparison across a revision change was performed.
- No direct database query or database restore test was performed.
- Rollback readiness and previous-image/database compatibility were not tested.
- This is a scoped persistence result only and does not complete the Issue #99 release gates.

The evidence files are inventoried below. The Cloud Run and rollback-readiness screenshots require redaction because their terminal prompts expose the local username and host. The API screenshots require redaction; the two specifically excluded screenshots remain excluded.

The Persistence gate remains **PARTIAL**: the existing UAT-07 read-only business-data check is PASS, while the full final-release persistence workflow remains NOT RUN / blocked. PR #110's exact-head CI status is updated separately in the gate table; no production or final-release gate is implied as complete.

## Untracked file audit: `12.2.3`

Read-only inspection found a regular empty file (`0` bytes), created and modified `2026-12-09 15:51:36 +07`, with the extended attribute `com.apple.provenance`. Repository search found no reference in Git-tracked files, scripts, logs or documentation. Its origin is **ORIGIN UNKNOWN**. It was not modified, renamed, deleted, staged or added to the documentation change.

## Participant session and own-registration verification — PASS (supplied, scoped)

The Participant routes are scoped by the authenticated session's Participant ID: `GET /api/v1/me`, `GET /api/v1/me/registrations`, and `GET /api/v1/me/registrations/:registrationId`. This documentation update performed no additional Production calls. The requestor supplied the authenticated `/api/v1/me` and own-registration observations and confirmed logout. Login creates a Session record, so the supplied verification was not a zero-write database operation; it was read-only with respect to Event/Registration business data.

Manual procedure for an authorized operator (using an existing synthetic Participant credential, without sharing it in chat):

1. Confirm the credential is valid and that the operator is authorized to inspect the Sec01-Team047 fixture. Do not reset or recover the password.
2. In a private browser context, open the production URL and sign in as the existing Participant.
3. Capture sanitized Network/Console evidence showing only HTTP status, route path, Registration ID, Event ID, status and timestamp; redact cookies, authorization headers, passwords and unrelated personal fields.
4. Confirm `GET /api/v1/me` returns the intended Participant identity, `GET /api/v1/me/registrations` contains Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4` for Event `12b34fe4-96d0-4851-b460-2f67de295000`, and the detail route returns the same IDs and `ACTIVE` state.
5. Sign out and record only the HTTP outcome. Do not paste cookies or credentials.

The requestor reports that `GET /api/v1/me` identified Production Demo Participant A with role `PARTICIPANT`, and that the user logged out after evidence capture. The supplied registration retrieval reports Registration `55a08be7-b01b-42b1-83db-d5ebb14622f4`, Event `12b34fe4-96d0-4851-b460-2f67de295000`, the expected UAT-07 title, `ACTIVE`, and `registeredAt` `2026-11-28T11:23:57.348Z`. This is **PASS (supplied, scoped)** for Participant identity and own-registration retrieval only; it does not establish full revision-change persistence or direct database durability.

## Screenshot and evidence inventory

The following inventory reflects local files found on 2026-12-09. Images were only viewed read-only; no evidence file was edited. A locally available artifact is not the same as an independently repeated cloud/database operation.

| Local evidence file | Classification and content review |
|---|---|
| `persistence-before-deployment.csv` | **SAFE TO COMMIT.** Inspected locally: one owner-attested synthetic UAT Event/Registration baseline; no participant identity field or credentials. It is pre-deployment only. |
| `production-index-verification.csv` | **SAFE TO COMMIT.** Inspected locally: schema/index definitions and validity/readiness flags; no row-level participant data or credentials. |
| `cloud-run-revision-terminal.png` | **REDACTION REQUIRED; already tracked/committed.** Read-only inspection found the local terminal username and host in the prompt; no password, token, cookie, authorization header, database credential, or secret value is visible. This image was already tracked and merged through PR #109. Do not delete it or rewrite history. For any new evidence package, make a separate derivative that crops the prompt and unrelated editor contents while retaining only the revision/traffic output, inspect it, and link the derivative; the original remains unchanged. |
| `production-migration-ledger.png` | **SAFE TO COMMIT.** Viewed locally: seven migration rows marked APPLIED; no credentials or business-row values visible. Supplied output, not independently queried here. |
| `production-indexes.png` | **SAFE TO COMMIT.** Viewed locally: Cloud SQL Studio query and index definitions; no business-row values are visible. CSV is the fuller 21-row inventory. |
| `production-duplicate-login.png` | **SAFE TO COMMIT.** Viewed locally: aggregate result only, zero duplicate lower-case login groups/excess rows; no login identifiers shown. |
| `production-duplicate-registration.png` | **SAFE TO COMMIT.** Viewed locally: aggregate result only, zero duplicate ACTIVE participant/Event groups/excess rows; no participant/registration IDs shown. |
| `production-rollback-readiness.png` | **REDACTION REQUIRED.** Shows Artifact Registry digest lookup and SLSA unknown, but terminal prompt exposes local username/host; redact prompt and unrelated output, retaining digest/SLSA status. Original unchanged. |
| `persistence-before-organizer.png`, `persistence-before-organizer-event.png` | **SAFE TO COMMIT.** Viewed locally: synthetic demo account/Event, summary and event fields; no credentials or UUIDs visible. Before-deployment evidence only. |
| `persistence-before-organizer-api.png` | **REDACTION REQUIRED.** Response exposes participant identifiers; redact participant ID/name and unrelated response details, retaining only minimum approved target Event/Registration fields. |
| `persistence-before-participant.png` | **SAFE TO COMMIT.** Viewed locally: synthetic Participant and target Event/registration state; no credentials or UUIDs visible. Does not establish post-revision persistence. |
| `persistence-before-participant-api.png` | **REDACTION REQUIRED.** Response contains multiple other Registration/Event identifiers and participant identity fields; redact all unrelated records and identifiers and retain only minimum approved target fields. |
| `participant-session-me.png` | **EXCLUDED.** Explicitly excluded by requestor; previous review found a user UUID and browser/network context. Do not stage or link as included evidence. |
| `persistence-registration-console.png` | **EXCLUDED.** Explicitly excluded by requestor; previous review found unrelated Registration/Event identifiers. Do not stage or link as included evidence. |
| `production-backup-verification.png` | **MISSING.** No local file; backup count/latest ID remains requestor-reported. |
| `production-migration-ledger-full.png` | **MISSING.** Exact filename absent; available `production-migration-ledger.png` is separately classified above. |
| `.DS_Store` at repository root, `docs/`, `docs/sprints/`, `docs/sprints/sprint-3/`, `docs/sprints/sprint-3/evidence/`, and `docs/sprints/sprint-3/evidence/issue-99/` | **EXCLUDED.** Finder metadata; do not stage. |
| `12.2.3` | **EXCLUDED.** Origin unknown; do not stage, rename, modify or delete. |

No redacted derivatives were created. For untracked **REDACTION REQUIRED** items, create a separate cropped/redacted copy, preserve the original unchanged, inspect the derivative at full resolution, and update this inventory and document references before staging. The Cloud Run screenshot is the exception: it is already tracked/committed through PR #109 and cannot be represented as newly included or safely republished; retain the historical file and use only a reviewed derivative in a future evidence package. No credentials or secrets were observed in that screenshot.

### Evidence provenance summary

- **Already committed:** `cloud-run-revision-terminal.png` is tracked in the repository from PR #109; it contains local username/host information only and remains flagged for redaction before future reuse. The audit document is currently a working-tree modification, not yet committed.
- **Proposed for this documentation commit:** only the ten paths in the explicit safe staging allowlist returned with this update. The nine evidence artifacts in that list are locally inspected safe files; no untracked or excluded file is implicitly included.
- **Excluded:** all `.DS_Store` files, `12.2.3`, `participant-session-me.png`, and `persistence-registration-console.png` remain excluded and are not part of the allowlist.
- **Missing:** `production-backup-verification.png` and `production-migration-ledger-full.png` are absent. The missing backup artifact is not replaced by a claim that backups prove restore success.
- **User-reported rather than locally refreshed:** PR #110 CLI metadata, backup history, deployment observations, and supplied Cloud SQL results retain their stated provenance. Backup availability does not establish restore integrity or usability.

The Participant and registration claims above are based on requestor-supplied observations, not on unredacted screenshots being accepted as final evidence. The Persistence gate remains PARTIAL.

## Migration and release traceability review

- **Migration execution path:** `.github/workflows/deploy.yml` calls `bash deploy/release.sh` only after CI/build. In normal mode, `deploy/release.sh` resolves the commit-tagged Artifact Registry image to an immutable digest, updates `eventcheck-migrate`, runs `gcloud run jobs execute ... --wait`, and only then updates the service and routes traffic to `--to-latest`. The migration command configured by `deploy/deploy.sh` is `npx prisma migrate deploy`. Rollback mode skips migration.
- **Versioned database changes:** seven migration directories exist under `server/prisma/migrations`. They create User/Session, Event, Registration and Attendance structures; add date/capacity/deadline/status constraints and restrictive relationship behavior; create the lower-case unique login index; and create attendance/registration compound uniqueness and lookup indexes. No migration was run for this audit.
- **Historical migration evidence:** the supplied production migration screenshot lists all seven migrations as APPLIED. The requestor also reports the read-only ledger check returned 7/7 applied with no unfinished or rolled-back rows. This is supplied observation; this audit did not connect to Cloud SQL. The historical `eventcheck-migrate-kcxpk` Job result is execution evidence, not by itself proof of the current physical ledger.
- **Physical indexes:** the local `production-index-verification.csv` contains 21 index rows, all marked valid and ready. Comparing each row's name, uniqueness, ordered key expression and partial predicate with the versioned migrations and Prisma schema found **no discrepancy in the 21 definitions**. The partial ACTIVE-registration predicate matches the migration semantically. This local source-to-export comparison is not an independent catalog query; it does not validate every table column, FK/check constraint, collation/operator class, or migration-ledger state beyond what the supplied artifacts show.
- **Data constraints:** the requestor reports duplicate/case-insensitive login groups = 0 and duplicate ACTIVE participant/Event groups = 0. The duplicate-login screenshot shows zero groups/excess rows; the supplied index-verification export and related screenshots are artifacts, not a query executed by this audit. These checks are point-in-time and do not replace application or database constraint testing.
- **Traceability chain:** supplied deployment evidence links source commit `5d42ac33cbea4061b87779102bdfc91f54a75082` to Actions run `46238857123`, OCI index `sha256:4a380cadeb6b71caa98b936580850c4779031e1135f51d79230288adae3186f7`, platform manifest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`, and Cloud Run revision `eventcheck-00017-nbs`. The supplied Cloud Run screenshot visibly reports revision `eventcheck-00017-nbs` receiving 100% traffic; the rollback-readiness screenshot records the image digest lookup. Both screenshots require redaction and are **not included in the proposed commit**. They are not live-refreshed cloud queries and do not show that current branch HEAD is deployed. SLSA/build provenance remains unknown.

## Rollback-readiness distinctions

| Area | Status | Finding |
|---|---|---|
| Application revision rollback procedure | PARTIAL | Script semantics are inspected; no rollback executed. Rollback deploys the selected immutable image as a new Cloud Run revision, then `gcloud run services update-traffic ... --to-latest` routes 100% traffic to that newly created latest revision; it does not route to an existing revision object. |
| Previous image availability and revision metadata | PARTIAL (supplied) | The requestor reports rollback image availability in Artifact Registry; `production-rollback-readiness.png` shows the digest lookup output but requires redaction before commit. Primary rollback target is `eventcheck-00017-nbs` (`sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`). No image was deployed by this audit. |
| Database restore readiness | PARTIAL (supplied) | Five successful automated Cloud SQL backups are reported; latest backup ID `1796785200000`, completed `2026-12-09T04:42:28.447Z`. Backup verification screenshot is absent locally. Restore was NOT RUN. |
| Previous-image/schema compatibility | NOT VERIFIED | Requestor-reported source diff between the recorded main and staging commits found no changes to Prisma schema, migrations, or `deploy/release.sh`. This narrows source-level compatibility risk but does not prove runtime compatibility with the current physical schema, data, or configuration. |
| Actual rollback and traffic restoration | NOT RUN | Explicitly prohibited for this audit. |

## 2026-12-09 persistence baseline and physical-index comparison

The locally available `persistence-before-deployment.csv` records one **pre-deployment** synthetic fixture: capacity `2`; one ACTIVE Registration; registered at `2026-11-28T11:23:57.348Z`; `cancelledAt` blank; Attendance count `0`. The Event window is `2026-12-10T02:00:00Z` through `2026-12-10T04:00:00Z` (09:00–11:00 Asia/Bangkok); the optional registration deadline is blank. The Organizer screenshot reports Active `1`, Cancelled `0`, Checked In `0`, Not Checked In `1`, Remaining Seats `1`, total records `1`. This establishes a baseline snapshot only, not persistence across a revision change. The file contains IDs; keep it in the restricted evidence set and omit unnecessary identifiers from public reporting.

### Comparison of 21 observed indexes with versioned migrations

The export contains 21 distinct indexes across User (3), Session (3), Event (4), Registration (6), and Attendance (5). The migration-source comparison found **no differences** in index name, unique/non-unique status, ordered key expression, or the ACTIVE-only predicate. In particular, the `Registration_active_participant_event_key` predicate in the export (`status = 'ACTIVE'::"RegistrationStatus"`) is semantically the same as the migration predicate (`"status" = 'ACTIVE'`). The export marks every index `is_valid=true` and `is_ready=true`.

| Table | Indexes represented in CSV | Migration source |
|---|---|---|
| User | `User_pkey`; `User_loginIdentifier_key`; `User_loginIdentifier_lower_key` | F-01 authentication migration; case-insensitive login migration |
| Session | `Session_pkey`; `Session_userId_idx`; `Session_absoluteExpiry_idx` | F-01 authentication migration |
| Event | `Event_pkey`; `Event_organizerId_idx`; `Event_publicationState_startAt_idx`; `Event_id_organizerId_key` | F-02 event migration; F-06 cancellation/attendance guard migration |
| Registration | `Registration_pkey`; `Registration_eventId_status_idx`; `Registration_participantId_status_idx`; `Registration_participantId_registeredAt_idx`; `Registration_active_participant_event_key`; `Registration_id_eventId_participantId_key` | F-03 registration foundation; F-06 cancellation/attendance guard migration |
| Attendance | `Attendance_pkey`; `Attendance_registrationId_key`; `Attendance_registrationId_eventId_participantId_key`; `Attendance_eventId_checkedInAt_idx`; `Attendance_participantId_checkedInAt_idx` | F-06 cancellation/attendance guard migration |

This is a local comparison of the supplied catalog export against versioned SQL, not an independent connection to the production database. The index CSV does not itself establish all table definitions, foreign keys, check constraints, collation/operator classes, or the migration ledger. The separate supplied migration-ledger screenshot shows seven APPLIED entries; the requestor reports the read-only ledger query found 7/7 completed, zero unfinished/rolled-back. No SQL in this audit was executed against Production.

## Recovery evidence and rollback plan

The requestor reports five successful automated Cloud SQL backups; latest backup ID `1796785200000`, completed at `2026-12-09T04:42:28.447Z`. There is no backup-verification screenshot/export in the local evidence directory, so this remains **requestor-reported** and backup contents/restore usability have not been independently established. Database restore and rollback were **NOT RUN**.

Primary rollback target reported by the requestor: existing image/revision `eventcheck-00017-nbs`, runtime digest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`. Artifact Registry availability is supported by the local `production-rollback-readiness.png` capture; availability is not schema compatibility. The rollback procedure in `deploy/release.sh` accepts a commit-SHA image tag, resolves it to a digest, skips migration when `ROLLBACK=true`, updates the service with that image (thereby creating a new revision), and uses `--to-latest` to send 100% traffic to the new revision. It does not route traffic back to an old revision object. Do not run rollback or restore until authorized, with a reviewed release window and recovery decision.

The requestor-reported comparison between main `5d42ac33cbea4061b87779102bdfc91f54a75082` and staging/Issue #99 baseline `8fa535efe5371797ce6332465b34e1d44cd9716e` was independently checked against the local Git objects: `server/prisma/schema.prisma`, `server/prisma/migrations/`, and `deploy/release.sh` have no diff between those commits. This is only a source-level compatibility signal. Whether the selected previous image works against the current physical schema/data/configuration remains **NOT VERIFIED**; no rollback or compatibility rehearsal was done.

### Deployment and post-deployment verification sequence

The checked-in workflow `.github/workflows/deploy.yml` runs CI, builds/pushes an immutable image tagged by `github.sha`, invokes `deploy/release.sh`, then runs `deploy/smoke_test.py`. For an authorized final release, use this sequence; it is a plan, not an execution record:

1. **Preflight and approvals:** confirm exact reviewed main commit, successful required CI, PR/release approval, project/region/service/database identity, operator authority, migration plan, latest usable backup, incident contact, rollback decision and change window. Resolve the dependency/image security disposition and ensure no approval is inferred from this document.
2. **Capture baseline:** record Cloud Run latest ready revision, traffic and image digest; migration ledger and index/data checks from an authorized read-only database owner; health/readiness results; and the approved synthetic fixture state. Do not use unrelated UAT records or create a fixture until the separate creation and cleanup blockers are approved.
3. **Deploy through the approved workflow:** the main-branch deployment workflow builds/pushes the commit-SHA image. `release.sh` resolves its immutable digest, updates and waits for the migration Job in normal mode, then updates Cloud Run and routes 100% to `--to-latest`. Capture workflow/run identity, migration execution result and revision/image identity. Stop if migration fails; the script's `set -e` prevents service update after a failed migration.
4. **Post-deploy service checks:** capture latest-created/latest-ready/serving revision and traffic; verify revision readiness; run `/health`, `/api/ready`, `/` and the workflow's `deploy/smoke_test.py` with protected credentials. Record status/body without cookies or credentials. Check logs for startup/migration errors.
5. **Post-deploy data and application checks:** authorized owner performs a read-only migration-ledger, index-validity and duplicate-invariant check. For persistence, compare fresh authenticated Organizer and Participant reads with the approved before snapshot after an actual revision change; preserve IDs/associations/status/timestamps, without exposing unrelated records. This remains blocked until fixture creation and cleanup are approved.
6. **Recovery:** if checks fail, stop further rollout and follow the authorized incident decision. A rollback via the existing script creates a new revision from the selected immutable image and then routes traffic to it; it does not reverse migrations. Restore only through a separately approved recovery plan and tested procedure. Record exact before/after revision, digest, traffic, migration and database state. Neither operation is authorized or executed by this audit.

## Security risks and required team disposition

The existing [FD-04 security evidence](fd-04-security-business-rules-nfr-evidence.md) records the latest audit counts as **2 critical, 4 high, 1 moderate** across seven package records; the production-filtered audit records **4 high**. It identifies Vitest/test tooling and Prisma configuration dependencies among the affected packages. The same evidence notes that the Dockerfile copies the builder's full `node_modules` into the runtime image, so the production-filtered audit is not proof of the deployed image's contents. No exploitability through an EventCheck endpoint was demonstrated, but the vulnerable packages remain in the assessed dependency tree and image recipe.

The existing [F-01 risk assessment](../../security/f-01-dependency-risk-assessment.md) records a conditional teammate risk decision for continued development and lists controls, ownership and verification conditions. It does **not** establish that the current deployment's production exposure checks are complete or grant this audit approval to deploy. Before final release, the team/release owner must confirm the applicable risk disposition, remediation owner/deadline, image dependency composition, restricted tooling exposure, reassessment date, and any instructor/grading availability condition. Keep these open until recorded evidence and authorized decision exist. Do not describe the vulnerabilities as fixed or the system as vulnerability-free.

| Advisory / finding | Affected dependency or component | Severity | Existing mitigation | Remaining risk | Source document and lines | Required release decision |
|---|---|---:|---|---|---|---|
| GHSA-82fw-gwwq-j7x9; GHSA-qxg6-89mg-rqv8 (Vitest package record) | `vitest` 3.2.7; server test tooling | Critical package record | No Vitest mocker/test server is intended as an application endpoint; existing F-01 decision is limited to continued development. | Vulnerable tooling is copied by the current Docker runtime's full `node_modules` copy; candidate image contents not inspected here. | [FD-04 lines 198, 206](fd-04-security-business-rules-nfr-evidence.md#L198); [F-01 lines 57–74](../../security/f-01-dependency-risk-assessment.md#L57) | Verify actual runtime image contents/exposure and remediate or document explicit release-level residual-risk approval with owner, scope, controls and expiry. |
| GHSA-5gmw-xhrv-c9v3; GHSA-85c8-ppgw-ccpr | `tinypool` 1.1.1 via Vitest | Critical | Test tooling; no EventCheck request-handler use demonstrated. | Present in runtime image recipe; worker-loading risk remains for affected tooling scenarios. | [FD-04 lines 198–200](fd-04-security-business-rules-nfr-evidence.md#L200) | Verify candidate image and remediate or explicitly disposition production exposure before deployment. |
| GHSA-82fw-gwwq-j7x9; GHSA-qxg6-89mg-rqv8 | `@vitest/mocker` 3.2.7 | Moderate | Development/test tooling; no exposed mocker endpoint demonstrated. | Runtime recipe includes full builder dependencies; candidate image not inspected. | [FD-04 lines 199, 206](fd-04-security-business-rules-nfr-evidence.md#L199) | Verify image exposure and remediate or explicitly accept residual production risk; non-reachability is not remediation. |
| Prisma package audit record; individual advisory ID not enumerated in FD-04 | `prisma` 6.19.3 | High | Prisma CLI/tooling; no exposed CLI endpoint demonstrated. | Full runtime dependency copy may include tooling; audit suggests a major upgrade requiring migration/build/integration verification. | [FD-04 lines 201, 206](fd-04-security-business-rules-nfr-evidence.md#L201) | Verify candidate image; remediate or record explicit release decision; compatibility checks required for major upgrade. |
| Inherited `deepmerge-ts` and `effect` audit findings; no separate ID assigned to this aggregate record | `@prisma/config` 6.19.3 | High | Configuration/CLI dependency; no application request-handler import identified. | Transitive tooling is included by the runtime image recipe; source inspection alone does not establish image absence. | [FD-04 lines 202, 206](fd-04-security-business-rules-nfr-evidence.md#L202) | Verify image contents and remediate or explicitly disposition the production risk. |
| GHSA-ggr8-5vv4-36mx / CVE-2026-40345 | `deepmerge-ts` 7.1.5 via Prisma config | High | Known call site merges developer-controlled Prisma configuration; not an application request path. | Stack-exhaustion advisory remains in the dependency tree/runtime image recipe. | [FD-04 line 203](fd-04-security-business-rules-nfr-evidence.md#L203); [F-01 line 22](../../security/f-01-dependency-risk-assessment.md#L22) | Upgrade/override only with compatibility testing, or record explicit time-bounded release risk acceptance. |
| GHSA-7589-6fvf-x4pw | `effect` 3.21.0 via Prisma config | High | Tooling dependency; no application import identified by FD-04. | ReDoS advisory remains in tree/runtime image recipe. | [FD-04 line 204](fd-04-security-business-rules-nfr-evidence.md#L204) | Verify candidate image and record remediation or explicit release disposition plus Prisma regression verification. |
| SEC-03: runtime image copies full builder `/app/node_modules` and backend source | Dockerfile/runtime image | N/A | No public tooling endpoint or reachable EventCheck exploit demonstrated. | Production-filtered audit does not enumerate actual image contents; development/configuration tooling may be present in production. | [FD-04 lines 188, 206](fd-04-security-business-rules-nfr-evidence.md#L188) | Inspect the actual candidate image; harden or obtain explicit residual-risk disposition before deployment. |

The older F-01 assessment also lists `GHSA-38f7-945m-qr2g` for `effect` (F-01 lines 23–25). Reconcile it with the later FD-04 `GHSA-7589-6fvf-x4pw` finding during a fresh registry-backed audit; they are not silently merged here. The recorded totals remain 2 critical, 4 high, 1 moderate package records in the full audit and 4 high records in the production-filtered audit. The existing conditional decision is not production release approval.

## Current Issue #99 conclusion

Issue #99 remains **PARTIALLY COMPLETE / BLOCKED**. The supplied pre-deployment snapshot and API observations document the existing fixture, and the index export aligns with all 21 migration-defined indexes. However, no before/after revision-change comparison, independent physical database query by this audit, runtime rollback compatibility, actual rollback, or database restore has been established. PR #110 CI is PASS for the exact supplied head, but reviewer approval is still required and merge is blocked. Issue #95 and Issue #100 remain separate gates; no issue, PR or release was closed or accepted.

## Direct evidence and source links

The following links point to the exact repository source or historical deployment record discussed in this audit:

- [Deployment workflow](../../../.github/workflows/deploy.yml)
- [Deployment Actions run #46238857123](https://github.com/Ttime52/EventCheck/actions/runs/46238857123)
- [Deployed source commit `5d42ac33cbea4061b87779102bdfc91f54a75082`](https://github.com/Ttime52/EventCheck/commit/5d42ac33cbea4061b87779102bdfc91f54a75082)
- [Migration source](../../../server/prisma/migrations/20261122173000_user_login_identifier_case_insensitive_unique/migration.sql)
- Migration Job evidence: project `cpe334-th-008`, region `asia-southeast1`, Job `eventcheck-migrate`, execution `eventcheck-migrate-kcxpk` (last supplied successful execution 2026-11-29 07:42 UTC). No verified direct Cloud Console URL for this execution is present in repository evidence, so none is invented.
- `docs/sprints/sprint-3/evidence/issue-99/cloud-run-revision-terminal.png` — supplied read-only screenshot, redaction required, excluded from the proposed commit until a safe derivative is reviewed.

The deployed source commit is from `main`; it is distinct from this documentation branch and its current HEAD. The source-to-index-to-platform-manifest relationship is recorded as supplied evidence, not as independently verified SLSA provenance.

## Ownership and approval requirements for blocked work

No approval for Production writes or cleanup is recorded. Read-only permission for the Sec01-Team047 fixture does not authorize creating, changing, cancelling, deleting or otherwise mutating Production records.

| Work item | Accountable owner | Authorized executor | Required approval/evidence | Preconditions and expected evidence |
|---|---|---|---|---|
| Persistence verification across an approved revision change | Production service/infrastructure owner: **TBD**; Production database/data owner: **TBD** | Authorized Production operator: **TBD** | Written approval naming the target project/service/database, exact revision change, synthetic fixture IDs or creation scope, execution window, backup/recovery plan, allowed reads/writes, cleanup boundary, rollback boundary, authorizer and executor | Synthetic-only accounts; unique run manifest; verified revision/digest/database target; fresh-session before/after API captures; post-check comparison of IDs, associations, status and timestamps; no direct SQL unless separately approved |
| Cleanup of any Issue #99 fixture | Production database/data owner: **TBD** | Authorized Production operator or documented administrative operator: **TBD** | Separate written cleanup approval naming exact Event/Registration/Attendance/User/Session IDs, permitted deletion order, retention decision, recovery plan, execution window, authorizer and executor | Confirm run ownership, stop if identity is ambiguous, preserve evidence, execute only the approved administrative procedure, and capture post-cleanup confirmation. Participant cancellation is not cleanup because it preserves historical Registration data. |
| Evidence review and release-gate disposition | Project/release reviewer: **TBD** | Project/release reviewer: **TBD** | Written review disposition tied to the evidence revision and remaining gates; this role does not authorize Production writes unless that authority is explicitly documented | Review supplied and independently inspected evidence, confirm status labels and limitations, and record approval or requested changes without expanding operational authority |
| Backup/recovery readiness and any restore rehearsal | Cloud SQL/database owner: **TBD** | Authorized database operator: **TBD** | Confirm the reported backup ID, retention/restore point and safe target; separate written approval for any non-production restore rehearsal | Supply sanitized backup metadata and a documented restore rehearsal result in an isolated authorized target; production restore remains prohibited absent incident-level approval |
| Dependency/image security disposition for final release | Project team and release owner: **TBD** | Assigned remediation/security owner: **TBD** | Record explicit current decision, scope, owner, expiry/reassessment date and required controls; no existing development-only risk decision is treated as production release approval | Inspect the actual candidate image's dependency composition and tooling exposure, reconcile audit findings, and record remediation or approved residual risk before release |
| Final deployment/change approval | Project/release approver: **TBD** | Authorized Cloud Run release operator: **TBD** | Approval for exact main SHA, workflow/run, migration, service, change window and rollback plan | Required CI, independent UAT/release gates and security disposition complete; capture deployment, migration, smoke and post-deployment evidence |

Until these roles and approvals are documented, fixture creation and cleanup remain **BLOCKED**. No person or team is inferred as having approved the work.
