# L7-02 — F-01 idle session timeout change impact and contract review

**Revision:** 2026-11-29; L7-02 accepted after teammate review. **Policy agreement:** [L7-01 Issue #71](https://github.com/Ttime52/EventCheck/issues/71), with explicit comments from Ttime52 and KwanchanokThungsuk on 2026-11-29 Asia/Bangkok (2026-11-28 UTC). **L7-02 tracking:** [Issue #72](https://github.com/Ttime52/EventCheck/issues/72). **Editor:** documentation prepared on `lab7/behavior-change`; individual authorship is recorded by the documentation commit. **Peer reviewer:** KwanchanokThungsuk requested focused changes on [PR #85](https://github.com/Ttime52/EventCheck/pull/85) at `90cf2da`; the updated revision `52d908ca4947a231b0f9989eaa835f31754e98e6` was approved and PR #85 merged at `56ec6b885b1c13f1f423c2d22972817c28d5749f`. Later implementation, GREEN, and regression evidence is recorded in the linked L7-03 through L7-05 documents. This document preserves the accepted Sprint 1 30-minute baseline and the prospective Lab 7 change history; it does not claim that the main release or deployment has occurred. The branch also contains the independent F-02 Playwright locator correction described below.

## Version and decision record

| Version | Commit | Meaning |
| --- | --- | --- |
| Accepted Sprint 1 candidate | `da3fa630be862955c973cc9e0c8cddcc5e1dcd6e` (PR #20; no tag) | Correct original 30-minute idle and 8-hour absolute policy, AC-F01-06/07 and TEST-F01-06/07. |
| Lab 6 accepted Sprint 1 scope release | `12f30b725ce290839a4321b67a04a56a89111f71` (PR #79) | Later independently accepted Sprint 1 scope release; still 30 minutes. |
| Intervening Sprint 2 | `12f036b8e597a46dbedcb5abcb6338d4f026f392` (F-05, PR #58); `03ad43193a91d3cdeec2dc60faa623e8c92e9f48` (F-06, PR #59); `7da4fd8b9ff97b702ece4a93d4c47d07b8dd1a5c` and `d3c52a24e6f4e0dda728577b246141d0a979d95b` (F-07, PR #60) | Added protected capacity/deadline, cancellation/re-registration, and attendance routes without changing F-01 idle policy. |
| Later Sprint 3 | `25664f864a5b70a2d6fc1675c0c663a61a0d80bd` (PR #64) | Added protected owner summary API; no F-01 idle change. |
| Actual pre-change main | `19a4a0921985ff4378e08fbeca245fd274dd3798` (PR #83 merge) | `server/src/auth.ts` still has `IDLE_MS = 30 * 60 * 1000`; this is the implementation the future RED test must exercise. |
| Lab 7 contract amendment | PR #85 head `52d908ca4947a231b0f9989eaa835f31754e98e6`, merged as `56ec6b885b1c13f1f423c2d22972817c28d5749f` | The team-agreed prospective 15-minute idle policy was approved for implementation. The accepted Sprint 1 30-minute evidence remains historical. |

The agreed change is adaptive maintenance: reduce the idle cutoff to 15 minutes to limit exposure from unattended sessions, especially on shared devices. The old 30-minute behavior met Sprint 1 Q-09; it is not a defect. `git diff 12f30b7..19a4a09 -- server/src/auth.ts` has no change. Sprint 2 introduced more routes guarded by the same middleware but no 15-minute behavior.

## Impact analysis and traceability

| Requirement ID | Feature | Affected specification | Acceptance criteria | STS test IDs | Code modules | Impact |
| --- | --- | --- | --- | --- | --- | --- |
| Q-09; FR-04; BR-04; NFR-03 | F-01 Authentication | [SRS](../../srs.md), [F-01 SDS §F](../../sprints/sprint-1/f-01-authentication.md#f-lab-7-l7-02-contract-amendment), [System SDS §6](../../system-sds.md#6-authentication-authorization-and-security) | AC-L7-01-01 | TEST-L7-01-01; historical TEST-F01-06 | `server/src/auth.ts`, `server/src/auth.integration.test.ts` | Change the valid-before-cutoff expectation to 14:59.999 and preserve last-activity refresh for both roles. |
| Q-09; FR-04; BR-04; NFR-03 | F-01 Authentication | Same | AC-L7-01-02 | TEST-L7-01-02; TEST-L7-01-08; historical TEST-F01-06 | `server/src/auth.ts`, `server/src/auth.integration.test.ts`, `server/src/app.ts` | Inclusive 15:00.000 rejection, 401, row invalidation, cookie clear, no refresh. TEST-L7-01-08 checks representative protected routes with independent fixtures and valid Origin for mutations. Test oracle must use literal 15 minutes; future RED case. |
| Q-09; FR-04; BR-04; NFR-03 | F-01 Authentication; protected F-03/F-05/F-06/F-07/F-08 | Same | AC-L7-01-03 | TEST-L7-01-03 | `server/src/auth.ts`, `server/src/app.ts`, relevant integration tests | Reject after cutoff before protected handlers; prevent mutation/disclosure. |
| Q-09; FR-04; BR-04; NFR-03 | F-01 Authentication | Same | AC-L7-01-04 | TEST-L7-01-04; historical TEST-F01-06/07 | `server/src/auth.ts`, `server/src/auth.integration.test.ts` | Protected requests at `t0 + 14m` and `t0 + 28m` prove the second request uses refreshed `lastActivityAt`, while absolute expiry stays fixed at `t0 + 8h`. |
| Q-09; FR-04; BR-04; NFR-03 | F-01 Authentication | Same | AC-L7-01-05 | TEST-L7-01-05; historical TEST-F01-07 | `server/src/auth.ts`, `server/src/app.ts`, `server/src/auth.integration.test.ts` | Preserve inclusive 8-hour absolute cutoff and fresh-login behavior. |
| FR-05; BR-04; NFR-03 | F-01/F-02/F-03/F-05/F-06/F-07/F-08 authorization | [F-01 SDS §F](../../sprints/sprint-1/f-01-authentication.md#f-lab-7-l7-02-contract-amendment), [System SDS §6](../../system-sds.md#6-authentication-authorization-and-security) | AC-L7-01-06 | TEST-L7-01-06; historical TEST-F01-08 | `server/src/auth.ts` (`requireRole`), `server/src/app.ts`, relevant integration tests | Preserve role/owner checks and anonymous public discovery. Expired-session 401 ordering is covered under AC-L7-01-02 by TEST-L7-01-08. |
| FR-03; BR-04; NFR-03 | F-01 Authentication | Same | AC-L7-01-07 | TEST-L7-01-07; historical TEST-F01-04 | `server/src/auth.ts`, `server/src/app.ts`, `server/src/auth.integration.test.ts` | Preserve server-side logout invalidation, cookie clear and replay rejection. |

Every AC-L7-01-01 through AC-L7-01-07 maps to a planned test and verification method in F-01 SDS §F.3. The original TEST-F01-06's 29:59/30:00 expectation must be revised in L7-03; TEST-F01-07 continues to verify the fixed absolute bound. No F-01 timeout test has been changed in L7-02.

## Component and route assessment

| Area | Actual pre-change behavior | Contract impact |
| --- | --- | --- |
| Session middleware | `server/src/auth.ts` checks `invalidatedAt`, `absoluteExpiry <= now`, and `lastActivityAt + IDLE_MS <= now`; a guarded `updateMany` refreshes `lastActivityAt` only for a still-valid session. | Future code change must use 15 minutes in both the initial comparison and guarded update. Initial expiry rejection invalidates an existing row and clears the cookie; a failed guarded update returns 401 without that cleanup in the current implementation. See System SDS §6. The server clock is authoritative. |
| Login and session creation | `POST /api/v1/auth/login` creates a server-side session with an absolute expiry 8 hours from authentication. | No endpoint or credential-policy change. New idle window applies to the resulting session. |
| Current identity and logout | `GET /api/v1/me` and `POST /api/v1/auth/logout` use `requireAuth`; logout invalidates the row. | Both use the revised boundary through middleware. Valid logout/replay semantics stay unchanged. |
| Participant routes | Registration POST; cancellation POST; own registration list/detail and attendance GET use `requireAuth` then Participant role. | A newly expired session fails at authentication before role or domain work. Preserve F-03/F-06 rules and ownership. |
| Organizer routes | Event publication POST, event list/detail/registrations/attendance/summary GET, attendance POST, event PATCH use `requireAuth` then Organizer role. | Same new auth cutoff; preserve publication, F-05, F-07 and F-08 logic and owner checks. |
| Anonymous routes | Public event list and detail GET have no `requireAuth`. | Stay public; do not count these requests as session activity. |
| Frontend | `client/src/App.tsx` clears the authenticated user and shows “Session expired; sign in again” on protected 401 responses. | Earlier expiry reaches existing sign-in handling. No UI code or new message is required by this change. |
| Persistence | `server/prisma/schema.prisma` already has `Session.lastActivityAt`, `absoluteExpiry`, and `invalidatedAt`; idle expiry is computed, not stored. | No schema, new field, migration, backfill, or data conversion. Existing session rows will be evaluated by the new policy when implementation is deployed; no deployment in L7-02. |

## Unaffected behavior and regression protection

| Behavior to preserve | Planned regression verification |
| --- | --- |
| 8-hour absolute lifetime, inclusive cutoff | TEST-L7-01-05 and TEST-F01-07 use controlled time, recent activity, and a fresh login. |
| Login and safe current identity | TEST-F01-01/02/03 and TEST-L7-01-05 check credentials, safe response, and new session identity. |
| Logout, server-side invalidation, cookie clearing, replay denial | TEST-L7-01-07 and TEST-F01-04/05 inspect persisted invalidation and replay 401. |
| Cookie `HttpOnly`, `SameSite=Lax`, production `Secure` and Origin/CSRF guard | TEST-F01-10/11 retain header and Origin checks; no cookie or CSRF change is proposed. |
| Role-based Participant/Organizer access and ownership | TEST-L7-01-06 with TEST-F01-08 and feature integration tests check wrong-role 403, non-owner denial, authorized success, and no unauthorized mutation. |
| Protected API response ordering | TEST-L7-01-03/08 check expired sessions get 401 before protected work across representative Sprint 1–3 routes. Mutation requests send a valid Origin matching `CLIENT_ORIGIN`, so the earlier CSRF guard cannot mask the expected authentication response. |
| Valid protected activity tracking | TEST-L7-01-01/04 inspect `lastActivityAt` and fixed `absoluteExpiry`; public reads do not refresh activity. |
| Frontend expired-session behavior | TEST-F01-12 and relevant UI checks verify protected 401 clears user and returns to sign-in state. |

## F-02 Playwright locator correction in the review branch

Commit `90cf2da95ab90cff0dca8f70a85d1fe81596dfed` also changes one assertion in `e2e/f02-event-publishing.spec.ts`. The expired Organizer test previously used an unscoped `getByRole("status")` that could match both the dashboard's “Signed in” status and the event form's status during the transition to Login. It now targets the login card's direct-child status while retaining the exact “Session expired; sign in again” assertion and the Login form/Organizer-absence checks. This is a test-locator correction for existing F-02 behavior, not a 15-minute timeout test or application behavior change. It is included here to make the mixed PR scope explicit; it provides no RED/GREEN evidence for the Lab 7 rule. The focused test and full E2E suite passed locally on the existing 30-minute implementation; CI run `46170623566` also passed for the existing implementation. None of these results verifies the proposed 15-minute behavior.

## Review and implementation gates

- [x] Both members explicitly agreed to the L7-01 policy in Issue #71.
- [x] L7-02 impact, SRS Q-09/NFR-03, Feature SDS/STS, System SDS and traceability drafted.
- [x] KwanchanokThungsuk substantively reviewed the boundary, 8-hour preservation, authorization, regression plan, traceability and Sprint 1 history on PR #85; requested changes were resolved.
- [x] Final decision APPROVED at `52d908ca4947a231b0f9989eaa835f31754e98e6`; PR #85 merged as `56ec6b885b1c13f1f423c2d22972817c28d5749f`.
- [x] L7-03 RED, L7-04 GREEN and L7-05 regression/integration were subsequently completed and reviewed through PRs #86–#88; see their execution records. The accepted AC/STS definitions were not changed by this status update.

The release PR into `main` and deployment remain under L7-06 / Issue #76.
