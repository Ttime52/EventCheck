# Issue #116 focused independent UAT retest package

Use synthetic accounts and events only. Record tested URL, full commit SHA, Cloud Run revision, image digest, observation time, browser/OS, tester, and evidence links before execution. The product team supplies deployment metadata and successful automated boundary-test results separately. Do not change the server or operating system clock.

## User-facing cases to repeat

| Case | Preconditions and action | Expected response and persisted state | Screenshot |
|---|---|---|---|
| FD-09 idle | Sign in as Participant, record last successful protected request, leave tab idle >15 minutes, then open My Registrations and reload | Protected API 401 `UNAUTHENTICATED`, cleared session cookie; login screen shown. No registration mutation. | Login screen with time and recorded request/status evidence; never capture cookie value |
| FD-10 deadline | Organizer creates future event with capacity 2, sets an earlier deadline through Event Settings and reloads. Participant A registers before; Participant B attempts after | Setting persists; before POST 201 ACTIVE and remaining 1; after POST 409 `REGISTRATION_CLOSED`, no B row, remaining 1, public detail `registrationOpen:false` | Saved settings after reload, public detail after deadline, request status/body |
| FD-12 cancellation | On a future event with two ACTIVE registrations, attempt one cancellation after start; check in the other during window, then attempt cancellation | After-start 409 `CANCELLATION_CLOSED`; checked-in 409 `REGISTRATION_CHECKED_IN`; both stay ACTIVE with null `cancelledAt`, attendance kept, capacity unchanged | Registration/attendance state and request status/body |
| FD-13/14 check-in and summary | Organizer owns an event with two ACTIVE registrations; during `[startAt,endAt)` attempt Participant self-check-in, Organizer first check-in, then duplicate | Participant 403 `FORBIDDEN`; owner 201 with `checkedInAt`; duplicate 409 `ATTENDANCE_ALREADY_EXISTS`. Exactly one Attendance row; summary active 2, checked in 1, not checked in 1, rate 50.0%, same after duplicate | Owner registration page and summary; request status/body |

Exact 15-minute and eight-hour expiry, deadline instant, cancellation start instant, and check-in start/end instants are assigned to isolated automated tests with an injected clock. They need successful test execution and CI evidence; live testers need not reproduce exact instants. For rejected requests, engineering compares database rows and capacity before/after; the UAT tester may record UI/API observations without direct database access.

## Execution record template

| Field | Entry |
|---|---|
| Run token, tester, ICT date/time, browser/OS | |
| URL, full SHA, revision, digest, deployment evidence link | |
| Case ID, Event/Registration IDs (synthetic), roles | |
| Preconditions and server `Date` header | |
| Request path/method, HTTP status, error code | |
| Before/after public availability and owner summary | |
| Before/after Registration status, `cancelledAt`, Attendance count/`checkedInAt` (engineering DB check) | |
| Screenshot or redacted response reference | |
| PASS / FAIL / BLOCKED and reason | |
| Tester sign-off and independent decision | |

Never include passwords or raw session cookies in evidence. Preserve Round 1 and Round 2 records as historical results.
