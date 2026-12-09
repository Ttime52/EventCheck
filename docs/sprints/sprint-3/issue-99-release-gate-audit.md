# Issue #99 — Final Release GCP and Persistence Audit

**Audit date:** 2026-12-09 ICT
**Branch:** `feature/99-final-release-gcp-persistence`
**Audited HEAD:** `d89e18a57075abfc8570aac17a6c886e59908e92`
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
| Migration execution | PARTIAL (supplied) | Job reported seven migrations and no pending migrations; live `_prisma_migrations` ledger was not inspected. |
| Persistence across revision change | NOT RUN / BLOCKED | Requires approved revision change, verified target and approved cleanup procedure. |
| Rollback execution | NOT RUN | Procedure reviewed; no production rollback performed. |
| Independent final UAT (#95) | NOT RUN | Separate FD-05 gate and acceptance record. |
| Final DoD/security (#100) | NOT RUN | Separate gate. |

Issue #99 remains **PARTIALLY COMPLETE / BLOCKED**. Human approval is required before creating any production fixture, changing revisions, running migration/rollback operations, or modifying production data.

## Untracked file audit: `12.2.3`

Read-only inspection found a regular empty file (`0` bytes), created and modified `2026-12-09 15:51:36 +07`, with the extended attribute `com.apple.provenance`. Repository search found no reference in Git-tracked files, scripts, logs or documentation. Its origin is **ORIGIN UNKNOWN**. It was not modified, renamed, deleted, staged or added to the documentation change.
