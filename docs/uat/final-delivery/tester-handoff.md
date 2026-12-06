# Independent tester handoff: API negatives and time boundaries

Use this with the [FD-05 plan](README.md) and [execution ledger](execution-records.md). The environment owner must first confirm the final URL, SHA/revision, synthetic account IDs and roles, authority to create test Events/Registrations, and whether a disposable clock-controlled environment exists. Use separate browser profiles for Participant A/B and Organizer A/B. Keep credentials, cookies and response headers containing `Set-Cookie` out of shared evidence. Record browser/version, local time, IDs, status/error code and before/after state.

## Same-origin request procedure

Sign in through the UI as the stated role, open DevTools Console **on the confirmed EventCheck origin**, and use `fetch` with `credentials: 'include'`. Same-origin browser POST/PATCH supplies the browser's Origin header for the configured Origin-based CSRF guard; there is no separate CSRF token. GET requests do not require a CSRF token. Do not manually paste session cookies into scripts or send requests to another origin. An anonymous mutation with an allowed Origin should return 401; a missing/disallowed Origin on a mutation is rejected with 403 `CSRF_REJECTED` before route authorization. To exercise the latter, use only an environment-owner-approved API client against a disposable test environment; ordinary same-origin DevTools cannot reliably omit Origin. Never use a production credential in a third-party client.

Replace angle-bracket placeholders with IDs of synthetic records created for this run. This helper prints only status and response body; inspect and redact private fields before saving evidence:

```js
async function uatRequest(path, method = 'GET', body) {
  const response = await fetch(path, {
    method, credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
}
```

| Cases | Fixture and request from stated context | Contract outcome and state check |
|---|---|---|
| UAT-02 | Participant A creates one ACTIVE registration on A-owned capacity-2 Event. Repeat `POST /api/v1/events/<eventId>/registrations` with `{}` as A. | Duplicate conflict; same ACTIVE Registration ID and active count before/after. |
| UAT-03 | Participant A takes sole place. In Participant B context use `POST /api/v1/events/<eventId>/registrations` with `{}`. | Full conflict; no B row; capacity and A row unchanged. |
| UAT-04/05 | Organizer A creates Event and registration. In Organizer B context request `GET /api/v1/organizer/events/<eventId>/registrations`; in Participant context attempt `POST /api/v1/events` with valid synthetic event body only if authorized. | B receives safe 404/no registrant data; Participant denied create; A's state unchanged. Signed-out protected GET `/api/v1/me` returns 401. |
| UAT-06 / OBS-03 | As Organizer, fill otherwise valid Event fields with End Time equal to Start Time and submit to trigger the time error. Correct **End Time only** to later than Start Time; change capacity to `0`; attempt submission again. Inspect the time field, form error, capacity field, and My Events list. Separately, for server-side capacity validation, use `POST /api/v1/events` with valid synthetic fields except `capacity: 0` in the approved test environment. | The first attempt shows a time error and creates no Event. After the correction and second attempt, the stale time/form error and time field `aria-invalid` remain cleared, capacity remains invalid and blocks submission, and no invalid Event is created. The separate API request returns a capacity validation error and creates no Event. Record UI and API as separate observations; browser-native blocking alone does not prove server rejection. |
| UAT-FD-10 | On owner-created future Event, use `PATCH /api/v1/organizer/events/<eventId>` with `{ "capacity": 0 }` or a value below current ACTIVE count. Use Participant POST registration at/after effective deadline only with approved boundary fixture. | Invalid edit rejected without partial update; deadline rejection leaves registrations/summary unchanged. |
| UAT-FD-11/12 | Participant A owns an ACTIVE registration. Use `POST /api/v1/me/registrations/<registrationId>/cancel` with `{}`; repeat it. In Participant B context try the A-owned ID. | First cancellation 200; repeat 200 with same cancelled state/time; B gets privacy-preserving 404; no extra capacity change. Re-registration uses existing Event registration POST and creates a new ACTIVE ID. |
| UAT-FD-13 | Owner A has eligible ACTIVE Registration R on Event E. `POST /api/v1/organizer/registrations/<R>/attendance` with `{ "eventId": "<E>" }`; GET `/api/v1/organizer/events/<E>/attendance`; repeat POST. Try same POST as Organizer B and Participant in separate contexts; use a separate CANCELLED fixture. | First POST 201. Repeat POST 409 `ATTENDANCE_ALREADY_EXISTS`; GET retains original Attendance ID, actor and `checkedInAt`. B receives safe 404; Participant 403; CANCELLED gives 409 `REGISTRATION_NOT_ACTIVE`; denied requests add no Attendance. |
| UAT-FD-15 | Owner A summary: `GET /api/v1/organizer/events/<E>/summary`; repeat in B, Participant and signed-out contexts. | Owner sees aggregate; B safe 404, Participant 403, anonymous 401; no private data disclosed. |

Use the [accepted F-07 contract](../../sprints/sprint-2/f-07-organizer-check-in.md) for exact check-in codes, [F-06 contract](../../sprints/sprint-2/f-06-registration-cancellation.md) for cancellation, and Sprint 1 cases for complete Event fields and original direct-request steps. Check the response body against the applicable contract before classifying a result. The negative requests above must be performed only against the authorized synthetic UAT environment; never guess or enumerate real IDs.

## Time-boundary fixtures

The backend clock is authoritative. Playwright's `page.clock` affects browser time only and is **not** evidence for backend check-in, cancellation, deadline or session boundaries. A tester may use an environment-owner-approved isolated deployment with test-controlled **server** clock and synthetic database. Record facility name/configuration, fixed UTC instant, matching Event `startAt`/`endAt`/deadline, tested SHA, and who operated the clock. Do not change the clock of a shared or production service or directly edit its database.

| Case | Approved fixture/procedure | Expected boundary |
|---|---|---|
| UAT-FD-09 | Use owner-provided disposable session-clock fixture or controlled waiting with recorded last authenticated activity, no intervening protected calls; test fresh session just before and at 15-minute idle cutoff. Absolute 8-hour cutoff needs separate controlled fixture. | 15:00 idle and 8-hour absolute expiry reject protected action. A wait without verifiable session activity/clock metadata cannot prove exact cutoff. |
| UAT-FD-10 | Create separate synthetic Events before deadline, at deadline and after deadline under fixed server instants; deadline absent means event start. Use Participant registration POST with `{}`. | Strict-before succeeds if otherwise eligible; exact/after rejects without a new row. |
| UAT-FD-12 | Separate ACTIVE registrations; fixed server instant before and at Event start; checked-in fixture prepared through authorized owner check-in during event window. | Before-start eligible cancellation succeeds; at/after start 409 `CANCELLATION_CLOSED`; checked-in active row 409 `REGISTRATION_CHECKED_IN`. |
| UAT-FD-13 | Separate ACTIVE registrations with fixed server instants before start, exactly at start, just before end, and exactly at end. Use owner check-in POST with correct Event ID. | Check-in allowed in `[startAt,endAt)` only; outside returns 409 `CHECK_IN_WINDOW_CLOSED`. |

If no approved server-clock facility exists, the tester can perform ordinary live-window observations when safe and record their actual scope. For an attempted exact-boundary scenario that cannot be staged, record `BLOCKED`, reason `controlled server-clock/fixture unavailable`, affected substep and release identity in the execution ledger. Do not infer a boundary PASS from automated FD-02/03/04 evidence or from browser clock manipulation.
