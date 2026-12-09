# Issue #99 — Final Release GCP and Persistence Audit

**Audit date:** 2026-12-09 ICT
**Branch:** `feature/99-final-release-gcp-persistence`
**Source baseline audited:** `d89e18a57075abfc8570aac17a6c886e59908e92`
**Base commit for this documentation update:** `d68cdc3`
**Status:** PARTIALLY COMPLETE / BLOCKED

No dedicated Issue #99 audit document existed in the repository; this file is the focused destination for the audit material removed from the FD-05 UAT execution ledger. It does not redefine Issue #95 acceptance criteria. The FD-05 ledger remains limited to independent final-release UAT cases, observations and defect retests; see [FD-05 execution records](../../uat/final-delivery/execution-records.md).

## Evidence provenance

The following are **requestor-supplied terminal evidence**, not independently refreshed in this Codex environment: project `cpe334-th-008`, region `asia-southeast1`, service `eventcheck`, URL `https://eventcheck-4otxlp3nna-as.a.run.app`, revision `eventcheck-00017-nbs`, runtime manifest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`, deployment run `46238857123`, source commit `5d42ac33cbea4061b87779102bdfc91f54a75082`, OCI index `sha256:4a380cadeb6b71caa98b936580850c4779031e1135f51d79230288adae3186f7`, and migration execution `eventcheck-migrate-kcxpk` reporting seven migrations and no pending migrations. Supplied public smoke results were `/health`, `/api/ready` and `/` PASS with login SKIPPED.

Local source inspection is independently verified below. Live GCP, Artifact Registry and Cloud SQL inspection was **BLOCKED** because no usable authenticated `gcloud` configuration was available. No production command, database operation or secret access was performed.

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
| Source/deployment traceability | PARTIAL | Requestor-supplied workflow/index/manifest/revision chain; not independently refreshed here. |
| Public health/readiness smoke | PASS (supplied) | `/health`, `/api/ready`, `/` passed; authenticated login was skipped. |
| Cloud Run latest revision / traffic | PASS (supplied) | Read-only `gcloud run services describe` evidence reports `eventcheck-00017-nbs` latest ready with 100% traffic; this does not prove cross-revision persistence. |
| Migration execution | PARTIAL (supplied) | Job reported seven migrations and no pending migrations; live `_prisma_migrations` ledger was not inspected. |
| Persistence across revision change | PARTIAL | Existing UAT-07 Registration read-only business-data verification PASS; full final-release persistence workflow remains NOT RUN / blocked pending approved revision change, verified target and cleanup procedure. |
| Participant session and own-registration retrieval | PASS (supplied, scoped) | Requestor-supplied `GET /api/v1/me` evidence identifies the Demo Participant A role, and the supplied registration retrieval identifies the expected Event/Registration and `ACTIVE` state; logout was confirmed. This is not a full revision-change persistence test. |
| Rollback execution | NOT RUN | Procedure reviewed; no production rollback performed. |
| Independent final UAT (#95) | NOT RUN | Separate FD-05 gate and acceptance record. |
| Final DoD/security (#100) | NOT RUN | Separate gate. |

Issue #99 remains **PARTIALLY COMPLETE / BLOCKED**. Human approval is required before creating any production fixture, changing revisions, running migration/rollback operations, or modifying production data.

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

The evidence files are present in `docs/sprints/sprint-3/evidence/issue-99/`. The Cloud Run screenshot is usable and is referenced below; the Participant screenshot requires redaction and the Registration screenshot requires cropping/redaction, so neither unsafe image is cited as final evidence.

The Persistence gate is now **PARTIAL**: the existing UAT-07 read-only business-data check is PASS, while the full final-release persistence workflow remains NOT RUN / blocked. All other gate statuses above are unchanged.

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

## Screenshot and evidence index

The three supplied images were inspected read-only:

- `participant-session-me.png` shows the Participant role and `/me` response, but also exposes a user UUID and browser/network context. It should be replaced by a cropped/redacted copy before inclusion in a final evidence package. It is not referenced as a repository evidence image here.
- `persistence-registration-console.png` shows the target Registration/Event, but also exposes additional Registration IDs and Event data from other fixtures. It should be replaced by a cropped/redacted copy before inclusion in a final evidence package. It is not referenced as a repository evidence image here.
- `cloud-run-revision-terminal.png` shows `eventcheck-00017-nbs` and 100% traffic and contains no visible credential or secret value. It may be referenced as supporting supplied evidence:

![Cloud Run latest ready revision and traffic allocation](evidence/issue-99/cloud-run-revision-terminal.png)

The Participant and registration claims above are based on requestor-supplied observations, not on unredacted screenshots being accepted as final evidence. The Persistence gate remains PARTIAL.

## Migration and release traceability review

- **Migration source:** the deployed-source record includes `20261122173000_user_login_identifier_case_insensitive_unique/migration.sql`, which creates the lower-case unique index. This proves source content only.
- **Migration Job configuration:** `deploy/deploy.sh` configures `eventcheck-migrate` with the immutable image and `npx prisma migrate deploy`; normal release waits for completion before service update. Rollback mode skips migration.
- **Historical Job execution:** requestor-supplied `eventcheck-migrate-kcxpk` reported seven migrations found, no pending migrations and exit code 0. This is operational history, not a live `_prisma_migrations` query.
- **Physical database state:** current index/catalog state and duplicate/case-insensitive data checks are **NOT VERIFIED**; no production database query was executed.
- **Traceability chain:** requestor-supplied evidence links source commit `5d42ac33cbea4061b87779102bdfc91f54a75082` to Actions run `46238857123`, OCI index `sha256:4a380cadeb6b71caa98b936580850c4779031e1135f51d79230288adae3186f7`, platform manifest `sha256:6db10709a62b04583441f03e5393af66963b85eeb3bf1e85f2d2d10c3d0091ec`, and Cloud Run revision `eventcheck-00017-nbs`. These values were not live-refreshed in this environment and are not evidence that branch HEAD `d68cdc3` is deployed.

## Rollback-readiness distinctions

| Area | Status | Finding |
|---|---|---|
| Application revision rollback procedure | PARTIAL | Script semantics are inspected; no rollback executed. |
| Previous image availability and revision metadata | NOT VERIFIED | No authenticated live revision/image listing was available in this audit. |
| Database restore readiness | PARTIAL (supplied) | Backups were reportedly enabled and created; no restore test was performed. |
| Previous-image/schema compatibility | NOT VERIFIED | Migration source and historical job output do not prove compatibility of a previous app image with the current physical schema. |
| Actual rollback and traffic restoration | NOT RUN | Explicitly prohibited for this audit. |

## Current Issue #99 conclusion

Issue #99 remains **PARTIALLY COMPLETE / BLOCKED**. The scoped Organizer and Participant retrieval evidence is supplied, but no before/after revision-change comparison, physical migration/index verification, rollback compatibility or actual rollback/restore has been established. Issue #95 and Issue #100 remain separate gates; no issue, PR or release was closed or accepted.

## Direct evidence and source links

The following links point to the exact repository source or historical deployment record discussed in this audit:

- [Deployment workflow](../../../.github/workflows/deploy.yml)
- [Deployment Actions run #46238857123](https://github.com/Ttime52/EventCheck/actions/runs/46238857123)
- [Deployed source commit `5d42ac33cbea4061b87779102bdfc91f54a75082`](https://github.com/Ttime52/EventCheck/commit/5d42ac33cbea4061b87779102bdfc91f54a75082)
- [Migration source](../../../server/prisma/migrations/20261122173000_user_login_identifier_case_insensitive_unique/migration.sql)
- Migration Job evidence: project `cpe334-th-008`, region `asia-southeast1`, Job `eventcheck-migrate`, execution `eventcheck-migrate-kcxpk` (last supplied successful execution 2026-11-29 07:42 UTC). No verified direct Cloud Console URL for this execution is present in repository evidence, so none is invented.
- [Cloud Run revision and traffic screenshot](evidence/issue-99/cloud-run-revision-terminal.png) — supplied read-only evidence only.

The deployed source commit is from `main`; it is distinct from this documentation branch and its current HEAD. The source-to-index-to-platform-manifest relationship is recorded as supplied evidence, not as independently verified SLSA provenance.

## Ownership and approval requirements for blocked work

No approval for Production writes or cleanup is recorded. Read-only permission for the Sec01-Team047 fixture does not authorize creating, changing, cancelling, deleting or otherwise mutating Production records.

| Work item | Accountable owner | Authorized executor | Required approval/evidence | Preconditions and expected evidence |
|---|---|---|---|---|
| Persistence verification across an approved revision change | Production service/infrastructure owner: **TBD**; Production database/data owner: **TBD** | Authorized Production operator: **TBD** | Written approval naming the target project/service/database, exact revision change, synthetic fixture IDs or creation scope, execution window, backup/recovery plan, allowed reads/writes, cleanup boundary, rollback boundary, authorizer and executor | Synthetic-only accounts; unique run manifest; verified revision/digest/database target; fresh-session before/after API captures; post-check comparison of IDs, associations, status and timestamps; no direct SQL unless separately approved |
| Cleanup of any Issue #99 fixture | Production database/data owner: **TBD** | Authorized Production operator or documented administrative operator: **TBD** | Separate written cleanup approval naming exact Event/Registration/Attendance/User/Session IDs, permitted deletion order, retention decision, recovery plan, execution window, authorizer and executor | Confirm run ownership, stop if identity is ambiguous, preserve evidence, execute only the approved administrative procedure, and capture post-cleanup confirmation. Participant cancellation is not cleanup because it preserves historical Registration data. |
| Evidence review and release-gate disposition | Project/release reviewer: **TBD** | Project/release reviewer: **TBD** | Written review disposition tied to the evidence revision and remaining gates; this role does not authorize Production writes unless that authority is explicitly documented | Review supplied and independently inspected evidence, confirm status labels and limitations, and record approval or requested changes without expanding operational authority |

Until these roles and approvals are documented, fixture creation and cleanup remain **BLOCKED**. No person or team is inferred as having approved the work.
