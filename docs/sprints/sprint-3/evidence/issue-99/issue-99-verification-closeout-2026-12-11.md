# Issue #99 production verification addendum

**Prepared:** 2026-12-11
**Purpose:** Supplemental evidence for the final production release. This addendum was initially prepared outside the repository while an Issue #100 merge was pending; it is now incorporated into the Issue #99 documentation review branch.

## Release identity and deployment

| Link in release chain | Verified value | Evidence scope |
|---|---|---|
| Source on `main` | `c6c86bb626ade6ae1e977e4903841b159d3a28bf` | Exact source SHA reported for the successful deployment workflow. |
| Deployment workflow | Run `48743298053` — SUCCESS | Workflow logs reported CI/build, migration/deploy, and smoke steps successful. |
| Cloud Run service | `eventcheck`, `asia-southeast1` | Production service. |
| Ready revision | `eventcheck-00019-tfk` | Read-only Cloud Run inspection reported Ready and 100% traffic. The revision-history observation was around 2026-12-11 15:21 +07:00. |
| OCI index | `sha256:b63e9530fdeb8089be2fc4956e922eb32b1fb8c91dc8f9c98e782989efdf7b7c` | Registry index tagged by the full source SHA. |
| Linux/amd64 platform image | `sha256:759ed030f724b36cf5e66e0b62a863297e60b301299889aa55996da37235d035` | Child platform manifest from the index; matches the digest configured on the Cloud Run revision. |

**Mapping:** source SHA → full-SHA image tag → OCI index digest → Linux/amd64 child digest → Cloud Run revision `eventcheck-00019-tfk`. Cloud Run runs the platform child digest; the OCI index is the multi-platform registry object. No rollout, traffic, or deployment action was performed during this verification.

### Deployment and public readiness

- The migration execution logged job `eventcheck-migrate-cp7g4` as completed successfully; logs reported seven migrations found and no pending migrations. No migration was run by this verification.
- The deployment workflow's public smoke reported PASS for `/health`, `/api/ready`, and `/`.
- Cloud Run read-only metadata reported the current revision Ready with 100% traffic.
- The current deployment smoke record does not provide separately captured HTTP status codes for each route. Do not carry over HTTP 200 results from observations of the earlier release as if they were captured on revision 19.

### Remaining release-metadata gaps

- The source/index/platform/revision mapping is verified as above. The provenance attestation's SLSA build level was not established.
- The current public smoke result is PASS, but this addendum has no revision-pinned per-route status/body transcript.
- The migration job result is from deployment logs. No live post-release migration-ledger SELECT was performed during this phase.

## Authenticated browser smoke

The browser UI smoke is one part of the required authenticated Product Team smoke gate. That gate remains **PARTIAL / OPEN** until authorized HTTP/role-specific outcomes and a protected-resource check after logout are recorded, or an authorized documented waiver is approved. Do not treat UI navigation alone as completion of the gate.

Both sessions used the designated synthetic accounts. No credentials, cookies, tokens, or unrelated account details were recorded.

| Role | Observed read-only result | Evidence boundary |
|---|---|---|
| Organizer | Login succeeded; UI identified role `ORGANIZER`. Organizer could open the existing synthetic UAT event and see its registration list and summary: capacity 2, active 1, cancelled 0, remaining 1, checked in 0, not checked in 1, attendance 0.0%. | UI evidence only; no organizer API response/status or direct backend authorization probe was captured. |
| Participant | Login succeeded; UI identified role `PARTICIPANT`. Participant saw Discover Events and My Registrations, and could view their own existing ACTIVE registration and its details. | UI evidence only; no direct request to an Organizer endpoint/API as Participant was made. |
| Role separation | The Participant UI did not expose Organizer tabs such as Create Event or My Events; the Organizer UI exposed its event/registration views. | Confirms visible role-based navigation/access only. It does not prove backend authorization or that direct endpoint access is denied. |
| Logout | Both logout actions returned the app to its signed-out UI. Reloading remained signed out. | This confirms signed-out browser presentation after logout. No protected API request was made after logout, so server-side session invalidation was not independently verified. |

No screenshot of these newly performed manual smoke steps or HTTP transcript was saved. Existing screenshots listed below predate this release and must not be described as captures of revision 19 or as proof of login/logout execution. Normal login/logout may create or invalidate authentication Session rows; no Event, Registration, Attendance, or User business records were changed.

## Scoped persistence verification

**Result: PASS, scoped to the approved synthetic UAT fixture; 11/11 selected fields match.** The authorized query returned one row for the existing Event/Registration pair. This is not a whole-database or restore test.

The comparison result is **PASS for the selected fixture: 11/11 fields**. These ten fields matched directly: Event ID, Event title, Capacity, Start time, End time, Registration deadline, Registration ID, Registration status, Cancellation timestamp, and Attendance count. `registeredAt` was verified separately through the authorized timestamp/type follow-up query described below, using the original baseline extraction expression, PostgreSQL text representation, and actual column type. The timestamp representation difference is supported as client display/serialization, not a data mutation.

| Timestamp evidence | Exact preserved value |
|---|---|
| Original baseline CSV | `2026-11-28T11:23:57.348` |
| Direct value displayed by Cloud SQL Studio | `2026-11-28T11:23:57.348Z` |
| PostgreSQL `::text` value | `2026-11-28 11:23:57.348` |
| PostgreSQL column type | `timestamp without time zone` |

Date, time, and millisecond components match exactly. The database type has no timezone; the `Z` appears in Cloud SQL Studio's rendering of the direct timestamp value. The baseline's `T` and PostgreSQL text's space are also formatting differences. Do not silently normalize or rewrite any source value. Since the stored type has no timezone semantics, this does not establish a timezone-aware instant.

### Read-only transaction record

1. **11-field fixture comparison:** authorized `BEGIN TRANSACTION READ ONLY`; one SELECT restricted to the approved Event and Registration, including a correlated Attendance count; `ROLLBACK` was the final statement in the successful batch. One fixture row was returned.
2. **Timestamp/type verification:** separately authorized new Cloud SQL Studio connection to project `cpe334-th-008`, instance `eventcheck-pg`, database `eventcheck`; exact approved `BEGIN TRANSACTION READ ONLY`, SELECT of the original `r."registeredAt" AS registration_timestamp` expression plus `::text` and `pg_typeof`, restricted by the same event and registration IDs; `ROLLBACK` was the final statement in the successful batch. One row was returned.

Both revision-19 batches completed successfully in Cloud SQL Studio with no error shown; each was explicitly authorized, fixture-scoped, read-only, and ended with `ROLLBACK` in the submitted batch. The historical revision-18 audit inspected owner-supplied database exports and did not independently execute the historical SQL queries. This current documentation correction performed no additional Production SQL, deployment, GCP operation, or business-data mutation. Browser authentication can create or invalidate Session records; no Event, Registration, Attendance, or User business data was changed by the documented verification. No credential values were observed or saved.

### CSV and export limitations

- The repository's available before/after CSVs are owner-supplied and have the same 11-column row values and SHA-256 `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55` each.
- The original baseline extraction expression is recorded in `docs/sprints/sprint-3/evidence/issue-99/post-deployment-2026-12-09.md` as `r."registeredAt" AS registration_timestamp`.
- The repository does not document the exact CSV export procedure/client formatting. Expected files `studio_results_20261209_1926.csv` and `studio_results_20261209_2024.csv` are unavailable. The available baseline CSV is the preserved source for its suffix-free timestamp; export provenance and a timezone interpretation cannot be reconstructed from it.

## Existing evidence inventory and handling

These files already exist in the checkout; no files were copied, edited, staged, or regenerated for this addendum.

| Existing artifact | Current recorded handling | SHA-256 where locally verified |
|---|---|---|
| `persistence-before-deployment.csv` and `persistence-after-final-deployment.csv` | Existing 11-field synthetic fixture exports; keep in restricted evidence set. | Both `f574255a03e0fec0731ed2caa1d01c3d9c7ed4ff023e33ef28f4609d0badfe55` |
| `persistence-after-organizer-redacted.png` | Existing redacted Organizer registration view; use this instead of raw Organizer screenshot. | `634838c65a6eda4a85f11260c8ac9b28199ab710668a0191459955d10772d5a2` |
| `persistence-after-organizer-event.png` | Existing Organizer event/summary view. | `cd0d811a4907f831f208385b3fb74e9845e5a7d960f6f067e0512b47ee9d76a7` |
| `persistence-after-participant.png` | Existing Participant registration view. | `7778852f305e5ec14b47393acadbeee4e73056d2a631ef1d1330d8807e9eefb1` |
| `production-backup-verification-redacted.png` | Existing crop removes browser chrome/profile UI and retains backup/PITR evidence. | `c7b3a5b0f88727cd54df97e93e080167cb6e1da1a8295358dadf87709f03e6ef` |
| Existing post-migration, index, and duplicate aggregate CSV exports | Owner-supplied historical evidence; previously audited locally. They are not fresh revision-19 queries. | See existing Issue #99 evidence note. |

Do not include or stage the untracked raw `persistence-after-organizer.png` (existing audit notes an unrelated Participant UUID), `participant-session-me.png` (previously excluded and not inspected), raw `production-backup-verification.png` (browser chrome/profile UI), or `final-deployment-success.webp` (browser chrome/profile UI). No screenshot was fabricated. The newly performed authentication and timestamp result have no saved image/log artifact in this addendum; evidence is the directly observed browser/Studio result recorded above.

## Issue #99 status and acceptance blockers

**Current status (updated 2026-12-13):** **PARTIALLY COMPLETE — revision-19 deployment and scoped verification are recorded, and Team 47 has conditionally accepted that deployment; security, authorization, and recovery gates remain open.** The contemporaneous deployment observations below remain dated 2026-12-11. The current UAT decision is in the [Round 3 acceptance record](../../../../uat/final-delivery/round-3-acceptance-decision.md). Do not close Issue #99 on this evidence alone.

Current gate status and remaining evidence gaps:

1. **Issue #95 UAT disposition — conditional acceptance recorded:** the committed Round 3 decision records 15 cases, 11 PASS / 4 PARTIAL / 0 FAIL, 0 new confirmed defects this round, and **ACCEPT WITH CONDITIONS** for `c6c86bb` / `eventcheck-00019-tfk` at 2026-12-12 15:04 ICT. FD-09, FD-10, FD-12 and FD-13 remain PARTIAL in live UAT; the decision accepts their exact-time conditions using the cited automated evidence. It states no further Production UAT retest is required for this release and requires regression and retesting for a new deployment. The original tester message was forwarded; no direct source link was supplied, so this addendum does not claim independent authentication of that message. Issue #95 is CLOSED. Historical Round 1/2 tallies remain unchanged.
2. **Required authenticated HTTP/role-specific Product Team smoke:** gate remains **PARTIAL / OPEN**. The later authenticated smoke consolidation below records scoped API bodies, denial codes and two unauthenticated HTTP 401 statuses; authenticated numeric statuses, logout clearing headers and original-cookie replay remain unverified. A waiver requires an authorized documented decision.
3. **Recovery readiness:** the immediately preceding candidate is revision `eventcheck-00018-vmv`, source `5bf38cecb1af11fe3c9737bf1e158e4ce06c1129`, run `48302335473`, OCI index `sha256:5d4d4d67676ff10e13c9b30580264153f799722d5bf4f7493e8a33cba6dab4fa`, platform digest `sha256:70262db587005f6a5e186d9c344779a4d65518755839c961a6be21082c682fed`. Its present artifact availability and runtime compatibility with revision 19 remain **NOT VERIFIED**. No rollback/final-image return rehearsal or restore test occurred. Historical backup evidence does not establish current availability or restore integrity. RTO and RPO are **NOT MEASURED**. Recovery remains pending separate operational authorization and prerequisites; conditional UAT acceptance does not authorize it.
4. **Security disposition for revision 19:** Static security reassessment **COMPLETE** and exact revision-19 deployed-image inspection **COMPLETE**. All seven affected package records remain present; serving-path reachability was not demonstrated; Prisma migration CLI deepmerge/Effect reachability is **UNKNOWN**. Remediation **NOT DONE**; current team risk disposition **PENDING**. Review the migration CLI before its next execution, assign accountable owners, and record an authorized scoped risk decision with expiry/conditions or remediate. No prior temporary decision is extended.
5. **Release evidence packaging:** exact CSV export provenance and the named Studio exports are missing. No new manual-smoke screenshot or revision-pinned route-status transcript was saved. Build provenance/SLSA level remains unknown.

## Recovery-readiness checklist — prepared only; do not execute

- [ ] Keep recovery unexecuted pending separate operational authorization and recovery prerequisites. Team 47's conditional acceptance applies to revision 19 and says no further Production UAT retest is required for it; coordinate any recovery window with the UAT team. Any new deployment requires regression and retesting before the acceptance applies.
- [ ] Record **RTO: NOT MEASURED**, **RPO: NOT MEASURED**, and **database restore capability/integrity: NOT VERIFIED** until supported by an authorized rehearsal.
- [ ] Assess only the immediate predecessor, revision 18, using its exact source/index/platform identities above. Revision 17 is older historical evidence and is not the revision-19 rollback candidate.
- [ ] `ROLLBACK=true` skips migration execution; it does not reverse database migrations. The release script updates the service image and may create a new revision, then routes to latest; it is not merely a traffic switch to an existing revision.
- [x] Record Issue #95 disposition: Team 47's conditional acceptance for revision 19 is documented in the linked decision record; no further Production UAT retest is required for that accepted deployment. The four live cases remain PARTIAL, and the forwarded-message provenance limitation is retained.
- [ ] Obtain separate written release-owner authorization for an exact application-only rollback window, operator, reviewer, abort criteria, and final-image return authority.
- [ ] Re-verify current Ready revision, 100% traffic, source SHA, OCI index, platform digest, and prior-image artifact availability with read-only metadata immediately before any approved change.
- [ ] Confirm whether the previous image can operate against the current schema/configuration; this is presently **NOT VERIFIED**.
- [ ] Resolve recovery protection: PITR was previously recorded Disabled; review backup freshness/retention and decide whether a fresh on-demand backup is required. Do not create one without separate approval; a backup listing is not restore validation.
- [ ] Keep database restore, migration reversal, and business-data changes out of any application rollback approval. Obtain separate incident-level authorization before considering a restore.
- [ ] If authorized, capture baseline health/readiness, traffic/image identity, approved role smoke, and the same fixture-only read-only persistence result; no new fixture.
- [ ] If an application rollback is separately approved, follow the reviewed runbook with explicit checkpoints, traffic confirmation, abort conditions, and immediate final-image restoration authority. No command is included here as authorization to execute.
- [ ] After any separately approved rehearsal, verify the final image is Ready and receives 100% traffic, repeat only authorized health/role/persistence reads, compare evidence, and document outcome. Do not execute from this checklist.

## Repository and merge safety

At original preparation time, the report was kept outside the repository to avoid an in-progress Issue #100 merge and staged Issue #99 evidence. For this continuation, the existing workspace was verified on branch `docs/99-final-release-verification-addendum` at HEAD `7b6830ea93cfb741d1eaa66e09130494ea6d8455`. The prepared addendum's SHA-256 matched the supplied original before its trailing whitespace was removed. This documentation update changes only this addendum and `docs/sprints/sprint-3/issue-99-release-gate-audit.md`; it does not stage or commit either file.

This documentation correction performed no additional Production SQL, deployment, GCP operation, or business-data mutation. The two earlier revision-19 fixture-scoped read-only SQL transactions are recorded above; no rollback, restore, backup creation, traffic change, or migration was performed as part of this documentation correction. The Round 3 conditional UAT acceptance does not itself authorize recovery or close Issue #99.


## Authenticated smoke evidence consolidation — 2026-12-13

**Overall: PARTIAL / OPEN.** This consolidates the authorized Organizer and Participant browser runs from the conversation; it is not a new execution. Accepted source: `c6c86bb626ade6ae1e977e4903841b159d3a28bf`; revision: `eventcheck-00019-tfk`; Linux/amd64 digest: `sha256:759ed030f724b36cf5e66e0b62a863297e60b301299889aa55996da37235d035`. Before the Organizer run, read-only Cloud Run metadata confirmed this revision Ready at 100% traffic and the expected image digest. The Participant run made no additional cloud identity inspection. Individual requests were not independently revision-pinned. Exact per-request execution timestamps were not retained; this heading dates the documentation consolidation.

| Check / sanitized method and route | Expected HTTP status (contract only) | Actual evidence | Scoped assessment |
|---|---|---|---|
| Organizer identity: GET `/api/v1/me` | 200 | Synthetic Organizer identity and ORGANIZER role response body | PASS for identity/body only; numeric status unavailable |
| Organizer-owned reads: GET `/api/v1/organizer/events/{ownedEventId}`, `/registrations`, `/summary` | 200 | Expected approved Event, Registration list and Summary bodies | PASS for scoped reads/body only; numeric statuses unavailable |
| Organizer wrong-role: GET `/api/v1/me/registrations/{approvedRegistrationId}` | 403 | `FORBIDDEN` body | Denial observed; numeric status unavailable |
| Cross-owner: GET `/api/v1/organizer/events/{approvedOtherOwnerEventId}` | 404 | `EVENT_NOT_FOUND` body | Denial observed; numeric status unavailable |
| Unauthenticated GET `/api/v1/me` and approved Organizer summary route | 401 | HTTP 401 captured for both requests by credential-free HTTP client | PASS for numeric statuses; error bodies not retained |
| Participant identity: GET `/api/v1/me` | 200 | Approved Participant A identity and PARTICIPANT role body | PASS for identity/body only; numeric status unavailable |
| Own Registration: GET `/api/v1/me/registrations/{ownedRegistrationId}` | 200 | ACTIVE status and expected approved Event association | PASS for scoped body; numeric status unavailable |
| Own Attendance: GET `/api/v1/me/registrations/{ownedRegistrationId}/attendance` | 200 | `data.attendance: null` | PASS for scoped body; numeric status unavailable |
| Participant wrong-role: GET `/api/v1/organizer/events/{approvedEventId}/summary` | 403 | `FORBIDDEN` body | Denial observed; numeric status unavailable |
| Cross-participant: GET `/api/v1/me/registrations/{approvedParticipantBRegistrationId}` | 404 | `REGISTRATION_NOT_FOUND` body; approved Participant B mapping confirmed from committed Round 3 fixture table | Denial observed; numeric status unavailable |
| Both roles: POST `/api/v1/auth/logout` through UI | 204 | Both accounts returned to signed-out UI | PASS for UI observation only; status and clearing headers unavailable |
| Participant post-logout GET `/api/v1/me` | 401 | `UNAUTHENTICATED` body | Denial observed; numeric status unavailable |
| Original pre-logout cookie replay | 401 | NOT EXECUTED; no supported safe in-memory replay method established | NOT VERIFIED |

Authenticated numeric HTTP statuses were not captured: do not infer 200, 403, 404 or 204 from bodies or UI. The Network panel's active request-type filtering hid the relevant API rows. Logout cookie-clearing headers were not captured. The post-logout denial does not independently establish server-side invalidation of the original Session. No new screenshot, raw log, request transcript or artifact file was retained for these runs; this sanitized narrative/table derives from the observed conversation results. Automated integration and independent UAT remain separate evidence.

Both accounts were signed out. No credentials, cookies, tokens or authorization headers were captured. No Event, Registration, Attendance or User business data was mutated and no Production SQL was executed. Normal authentication can create, refresh and invalidate Session records; this was not a zero-write database operation. Remaining work is numeric authenticated status/header evidence and original-cookie invalidation verification through a separately reviewed safe method, or an explicit authorized disposition of these evidence gaps. No further Production operation is authorized by this documentation update.
