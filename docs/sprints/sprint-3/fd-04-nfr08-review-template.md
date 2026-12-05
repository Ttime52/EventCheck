# FD-04 — NFR-08 Manual Review Preparation

**NFR-08: PASS — requestor-confirmed, 2026-12-05.** Both student reviewers passed all seven Sprint 1 journey steps at both 1280px and 390px, including keyboard navigation, visible focus, accessible labels and errors, applicable states, no horizontal scrolling, and synthetic-account workflows without direct database edits. Reviewer identities, execution dates, browser versions, tested source, screenshots and individual observations were not supplied or independently inspected. Blank rows below are a reusable template, not the execution record.

### Author's individual reviewer record — reported PASS

**Reviewer:** KwanchanokThungsuk. **Execution date:** 2026-12-05, Asia/Bangkok, before the 11:15:25 ICT FD-04 commit; exact time not recorded. **Environment:** local development application at `http://localhost:5173`, macOS, Google Chrome. Chrome version observed after testing was `158.0.8127.37` (Official Build, arm64), with an update pending restart; the version during the walkthrough was not independently recorded.

**Source:** branch `feature/94-final-security-nfr-verification`; historical HEAD `b1368bf4002960953fba8fd58e9469a258e1ed97` inferred from reported timing and reflog. The pre-commit FD-04 working tree was reported dirty; its exact contents were not captured. The walkthrough is not attributed to clean commit `7c67572`.

The author reports PASS for every step at each viewport against the expected outcomes in the seven-step guide below. Individual observations were not supplied; the table does not imply additional observations.

| Step | Journey / expected outcome | 1280px actual | 390px actual |
| --- | --- | --- | --- |
| 1 | Organizer sign-in: complete the corresponding guide step and its expected outcome | PASS — author reported | PASS — author reported |
| 2 | Create and publish Event: complete the corresponding guide step and its expected outcome | PASS — author reported | PASS — author reported |
| 3 | Participant sign-in: complete the corresponding guide step and its expected outcome | PASS — author reported | PASS — author reported |
| 4 | Discover published Event: complete the corresponding guide step and its expected outcome | PASS — author reported | PASS — author reported |
| 5 | Register for Event: complete the corresponding guide step and its expected outcome | PASS — author reported | PASS — author reported |
| 6 | Retrieve own Registration: complete the corresponding guide step and its expected outcome | PASS — author reported | PASS — author reported |
| 7 | Organizer retrieves Event registrations: complete the corresponding guide step and its expected outcome | PASS — author reported | PASS — author reported |

The author reports passing keyboard navigation, visible focus, accessible labels, error communication and applicable workflow states; no horizontal page scrolling at either viewport; and use of synthetic accounts without direct database edits. Exact `scrollWidth` and `clientWidth` measurements were not supplied. No application screenshots were captured. These are author-reported results; underlying observations were not independently inspected. Supplemental F-05–F-08 checks are not marked PASS here. The teammate's individual record remains their responsibility.


This guide runs the local integrated application against a new, run-owned, disposable PostgreSQL container. It does not connect to the development `eventcheck` database, the shared `eventcheck_test` database, UAT, or Cloud Run. It uses the documented synthetic seed accounts. Do not use direct SQL to insert, update, or delete application rows. Create Events and Registrations through the UI; migrations and the documented seed utility are the only setup writes.

## 1. Create a disposable local environment

Use macOS zsh. First confirm ports 15434, 3000, and 5173 are unused. If occupied, stop here and arrange another isolated setup; do not terminate an unknown process or reuse the existing database. Node.js, npm dependencies, and Docker must already be installed.

```zsh
cd /Users/dinoden/EventCheck
set -e
git branch --show-current
git rev-parse HEAD
git status --short --branch
if lsof -nP -iTCP:15434 -sTCP:LISTEN >/dev/null; then print -u2 'Port 15434 is occupied; stop and use an independently reviewed port plan.'; exit 1; fi
if lsof -nP -iTCP:3000 -sTCP:LISTEN >/dev/null; then print -u2 'Port 3000 is occupied; stop and resolve the conflict without terminating an unknown process.'; exit 1; fi
if lsof -nP -iTCP:5173 -sTCP:LISTEN >/dev/null; then print -u2 'Port 5173 is occupied; stop and resolve the conflict without terminating an unknown process.'; exit 1; fi

export FD04_RUN_ID="$(date -u +%Y%m%d%H%M%S)_$$"
export FD04_CONTAINER="eventcheck-fd04-manual-${FD04_RUN_ID}"
export FD04_DB_NAME="eventcheck_fd04_manual"
export FD04_DB_USER="fd04_${FD04_RUN_ID}"
export FD04_DB_PASSWORD="$(openssl rand -hex 24)"

printf 'Set an Organizer password for this disposable local database (not echoed): '
read -r -s SEED_ORGANIZER_PASSWORD
printf '\nSet a Participant password for this disposable local database (not echoed): '
read -r -s SEED_PARTICIPANT_PASSWORD
printf '\n'
if (( ${#SEED_ORGANIZER_PASSWORD} < 16 || ${#SEED_PARTICIPANT_PASSWORD} < 16 )); then
  print -u2 'Use two different passwords of at least 16 characters.'
  exit 1
fi
if [[ "$SEED_ORGANIZER_PASSWORD" == "$SEED_PARTICIPANT_PASSWORD" ]]; then
  print -u2 'Use two different passwords.'
  exit 1
fi
export SEED_ORGANIZER_PASSWORD SEED_PARTICIPANT_PASSWORD

export FD04_TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/eventcheck-fd04.XXXXXX")"
chmod 700 "$FD04_TMP_DIR"
umask 077
printf 'POSTGRES_DB=%s\nPOSTGRES_USER=%s\nPOSTGRES_PASSWORD=%s\n' \
  "$FD04_DB_NAME" "$FD04_DB_USER" "$FD04_DB_PASSWORD" > "$FD04_TMP_DIR/postgres.env"
chmod 600 "$FD04_TMP_DIR/postgres.env"

docker run --detach \
  --name "$FD04_CONTAINER" \
  --label 'com.eventcheck.purpose=fd04-manual-review' \
  --publish 127.0.0.1:15434:5432 \
  --tmpfs /var/lib/postgresql/data:rw,nosuid,nodev,noexec,size=1g \
  --env-file "$FD04_TMP_DIR/postgres.env" \
  postgres@sha256:f377d590e5474681d4d7838635031a2b50647923b7abfa803ce9b5ff35d5c663

for attempt in {1..60}; do
  if docker exec "$FD04_CONTAINER" pg_isready -U "$FD04_DB_USER" -d "$FD04_DB_NAME" >/dev/null 2>&1; then
    break
  fi
  sleep 1
done
docker exec "$FD04_CONTAINER" pg_isready -U "$FD04_DB_USER" -d "$FD04_DB_NAME"

export FD04_MANUAL_DATABASE_URL="postgresql://${FD04_DB_USER}:${FD04_DB_PASSWORD}@127.0.0.1:15434/${FD04_DB_NAME}?schema=public"
printf 'FD04_CONTAINER=%s\nFD04_DB_NAME=%s\nFD04_DB_USER=%s\nFD04_MANUAL_DATABASE_URL=%s\nFD04_TMP_DIR=%s\n' \
  "$FD04_CONTAINER" "$FD04_DB_NAME" "$FD04_DB_USER" "$FD04_MANUAL_DATABASE_URL" "$FD04_TMP_DIR" \
  > "$FD04_TMP_DIR/app.env"
chmod 600 "$FD04_TMP_DIR/app.env"
rm "$FD04_TMP_DIR/postgres.env"
printf 'Private environment file for the other terminals: %s/app.env\n' "$FD04_TMP_DIR"

DATABASE_URL="$FD04_MANUAL_DATABASE_URL" node node_modules/prisma/build/index.js migrate deploy --schema server/prisma/schema.prisma
DATABASE_URL="$FD04_MANUAL_DATABASE_URL" NODE_ENV=development \
  SEED_ORGANIZER_PASSWORD="$SEED_ORGANIZER_PASSWORD" \
  SEED_PARTICIPANT_PASSWORD="$SEED_PARTICIPANT_PASSWORD" \
  node node_modules/tsx/dist/cli.mjs server/prisma/seed.ts

docker exec "$FD04_CONTAINER" psql -U "$FD04_DB_USER" -d "$FD04_DB_NAME" -Atc \
  'SELECT current_database(), current_schema(), current_setting('\''server_version'\'');'
docker exec "$FD04_CONTAINER" psql -U "$FD04_DB_USER" -d "$FD04_DB_NAME" -Atc \
  'SELECT "loginIdentifier", "role" FROM public."User" WHERE "loginIdentifier" IN ('\''organizer@example.test'\'', '\''participant@example.test'\'') ORDER BY "loginIdentifier";'

unset SEED_ORGANIZER_PASSWORD SEED_PARTICIPANT_PASSWORD FD04_DB_PASSWORD
```

Expected database identity: `eventcheck_fd04_manual`, `public`, PostgreSQL 16.x, reached via `127.0.0.1:15434`. Expected synthetic roles: `organizer@example.test` → `ORGANIZER`; `participant@example.test` → `PARTICIPANT`. The printed private env-file path is not a credential. Never display or attach its contents.

The seed utility upserts these two demo identities only inside this new, initially empty container. It does not seed or update the existing databases. To share the run settings with the other two terminals, source the private file by its printed path; it contains the local database URL and must remain outside Git.

## 2. Start and verify the application

In **Terminal 2**, replace the placeholder with the exact private env-file path printed in Terminal 1, then start the backend:

```zsh
source "<exact path printed for app.env>"
cd /Users/dinoden/EventCheck
env -u PORT DATABASE_URL="$FD04_MANUAL_DATABASE_URL" NODE_ENV=development \
  SERVER_PORT=3000 CLIENT_ORIGIN=http://localhost:5173 \
  npm run dev --workspace server
```

In **Terminal 3**, source that same private env file and start the client:

```zsh
source "<exact path printed for app.env>"
cd /Users/dinoden/EventCheck
env -u PORT VITE_API_PROXY_TARGET=http://127.0.0.1:3000 \
  npm run dev --workspace client -- --host 127.0.0.1
```

Open `http://localhost:5173` (the configured `CLIENT_ORIGIN` must match). Verify the local processes and database before review:

```zsh
curl -i http://127.0.0.1:3000/health
curl -i http://127.0.0.1:3000/api/ready
curl -I http://localhost:5173
docker exec "$FD04_CONTAINER" psql -U "$FD04_DB_USER" -d "$FD04_DB_NAME" -Atc \
  'SELECT current_database(), current_schema(), current_setting('\''server_version'\'');'
git rev-parse HEAD
git status --short --branch
git diff --quiet -- server/src client/src ":(exclude)server/src/*.test.ts" ":(exclude)server/src/**/*.test.ts"
```

Expected: health and readiness HTTP 200, Vite served from port 5173, database identity as above, and no modified application source (`git diff --quiet -- server/src client/src ":(exclude)server/src/*.test.ts" ":(exclude)server/src/**/*.test.ts"` exits 0). Record HEAD and dirty status exactly; do not call a dirty tree the tested commit. The backend's startup command explicitly supplies `NODE_ENV=development`, `SERVER_PORT=3000`, and the loopback database URL. The client proxies `/api` to `127.0.0.1:3000`. Do not paste command output containing any environment value; none of the listed verification commands prints the database URL or password.

## 3. Seven-step journey at both widths

Each reviewer completes all seven steps at a 1280 CSS-pixel viewport and again at 390 CSS pixels, using browser zoom 100%. Use keyboard Tab/Shift+Tab and Enter/Space; do not call programmatic focus methods. Capture genuine screenshots only after observing the screen. At every screen verify a visible focus indicator, logical focus order, an accessible name/label for controls, understandable text for errors/status (not color alone), and no keyboard trap. At 390px also check `document.documentElement.scrollWidth <= document.documentElement.clientWidth` and record the measured widths.

| Step / screen | Exact action and keyboard operation | Expected result / focus and error checks | Screenshot suggestion (per reviewer and viewport) |
|---|---|---|---|
| 1. Organizer sign-in | Open local app; Tab to Login; enter the seeded Organizer credentials; submit with Enter. | Organizer identity and role are shown; focus moves to the page heading or first meaningful control; invalid login, if checked, gives generic readable feedback and does not reveal account existence. | `fd04-r1-step01-login-1280.png`; repeat suffix `390` and reviewer `r2`. |
| 2. Create and publish Event | Use the Organizer Create Event form. Create a uniquely titled synthetic event with capacity 2 and a valid future start/end. Tab through every field; submit with Enter. Also attempt an invalid capacity/time once, correct it, and observe validation recovery. | Valid event appears in Organizer/public listing and is owned by the signed-in Organizer. Invalid data is not published; messages identify fields, are not color-only, and stale errors clear when corrected. Focus remains visible and reaches the submit/result state. | `fd04-r1-step02-event-form-1280.png`; repeat for 390 and r2. |
| 3. Participant sign-in | Log out; sign in as the seeded Participant with the locally entered password. Use keyboard navigation to reach and activate the sign-in control. | Participant identity/role is shown, with no Organizer controls. Focus is visible and meaningful after navigation. | `fd04-r1-step03-participant-login-1280.png`; repeat for 390 and r2. |
| 4. Discover published Event | Open Discover; keyboard through the event list; locate the exact event title and open its details with Enter. | The newly published synthetic Event and correct schedule/location appear; public view does not expose Organizer-only registration details. Heading and buttons are labelled and focus remains apparent. | `fd04-r1-step04-discover-1280.png`; repeat for 390 and r2. |
| 5. Register | Activate Register with Enter. Observe the confirmation and remaining places. | One persisted registration is confirmed; with capacity 2, remaining places become 1. A duplicate attempt is rejected without a second row or false success. Error/success is explicit and accessible. | `fd04-r1-step05-registration-1280.png`; repeat for 390 and r2. |
| 6. Retrieve own Registration | Open My Registrations, select the exact registration, inspect details, then use the keyboard Back control. For F-06 coverage, cancel while permitted, confirm via the dialog keyboard action, then re-register and inspect history. | Participant sees only their own rows; registration and attendance statuses are distinct; cancel history remains visible and re-registration is a separate row. Details/Back keyboard flow restores focus appropriately. Confirmation and errors are understandable. | `fd04-r1-step06-my-registration-1280.png`; repeat for 390 and r2. |
| 7. Organizer registrations and summary | Sign out/in as Organizer; open the created Event's Registrations/Summary view; inspect the active list/history and summary; refresh and reload. | Only the owner can access the list. Counts derive from committed rows: initially one ACTIVE/no Attendance gives active 1, cancelled 0, checked-in 0, not-checked-in 1, remaining seats 1; after cancellation/re-registration the history and active counts update. Refresh/reload reflects persisted state; loading/empty/error/retry states are recorded if naturally observed. | `fd04-r1-step07-organizer-summary-1280.png`; repeat for 390 and r2. |

At each viewport measure page overflow in the browser console (read-only):

```js
({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth, noHorizontalOverflow: document.documentElement.scrollWidth <= document.documentElement.clientWidth })
```

Record the returned values; do not claim a pass if the result is false or was not measured. A 390px viewport failure is a review finding even if the desktop view works.

## 4. Supplemental F-05–F-08 accessibility checks

These checks supplement the seven-step baseline; they do not replace automated STS or constitute full feature acceptance.

| Feature | Action | Expected observation and accessibility checks | Screenshot suggestion |
|---|---|---|---|
| F-05 capacity/deadline | As Organizer, inspect the event's capacity/deadline controls where available. With an existing active registration, try an invalid reduction below the active count and a valid increase using the UI. | Invalid update is rejected with a readable field/action message and unchanged visible availability; valid update changes public availability after refresh. Keyboard reaches each labelled control and error/recovery state. If a control is unavailable in this integrated version, record NOT RUN and the observed blocker. | `fd04-r1-f05-capacity-1280.png` / `...-390.png`. |
| F-06 cancellation | As Participant, use keyboard to cancel an eligible registration, accept the native confirmation dialog using Enter, reload, and re-register. | Success feedback is clear; history remains CANCELLED with its timestamp; new ACTIVE row is distinct; focus is not lost. Record any time-window limitation rather than changing system time. | `fd04-r1-f06-history-1280.png` / `...-390.png`. |
| F-07 check-in | Prepare a separate synthetic Event starting a few minutes in the future, register the Participant before start, and inspect Organizer controls before start. When actual event time enters `[startAt,endAt)`, keyboard-tab to Check-in and activate it. | Before start it is disabled with an explanation; during the real server window it becomes available, records a Bangkok-local timestamp, and refresh/reload shows Checked In. Do not use browser clock overrides. If event timing prevents an eligible check-in during the review, mark that action NOT RUN. | `fd04-r1-f07-check-in-1280.png` / `...-390.png`. |
| F-08 summary | As Organizer, inspect the event summary after registration, cancellation/re-registration and (if completed) check-in; use keyboard Retry/Refresh and reload. | Summary is API/database-derived; counts and rate agree with the actual observed state, empty/loading/error/retry are explicit, and keyboard focus remains visible. Do not infer unobserved scenarios. | `fd04-r1-f08-summary-1280.png` / `...-390.png`. |

VoiceOver/screen-reader observations may be added as supplemental notes. D-12 requires the two-reviewer keyboard/visible-focus and viewport walkthrough; this guide does not claim screen-reader certification.

## 5. Reviewer result template

Duplicate one row per reviewer, viewport, step, and supplemental check. Default every unexecuted row to **NOT RUN**. Both reviewers should retain the exact source HEAD and worktree state, browser/version, observed actual result, screenshot reference, and notes. A reviewer marks PASS/FAIL only after doing the action.

| Reviewer identity | Date/time (ICT) | Source HEAD and clean/dirty status | Browser/version | Viewport (CSS px) | Test ID / step | Expected result | Actual result | Result (PASS/FAIL/NOT RUN) | Screenshot reference | Notes / overflow widths |
|---|---|---|---|---:|---|---|---|---|---|
|  |  |  |  | 1280 | NFR08-M01 / Step 1 |  |  | NOT RUN |  |  |
|  |  |  |  | 390 | NFR08-M01 / Step 1 |  |  | NOT RUN |  |  |
|  |  |  |  | 1280 | NFR08-M02 / Step 2 |  |  | NOT RUN |  |  |
|  |  |  |  | 390 | NFR08-M02 / Step 2 |  |  | NOT RUN |  |  |
|  |  |  |  | 1280 | NFR08-M03 / Step 3 |  |  | NOT RUN |  |  |
|  |  |  |  | 390 | NFR08-M03 / Step 3 |  |  | NOT RUN |  |  |
|  |  |  |  | 1280 | NFR08-M04 / Step 4 |  |  | NOT RUN |  |  |
|  |  |  |  | 390 | NFR08-M04 / Step 4 |  |  | NOT RUN |  |  |
|  |  |  |  | 1280 | NFR08-M05 / Step 5 |  |  | NOT RUN |  |  |
|  |  |  |  | 390 | NFR08-M05 / Step 5 |  |  | NOT RUN |  |  |
|  |  |  |  | 1280 | NFR08-M06 / Step 6 |  |  | NOT RUN |  |  |
|  |  |  |  | 390 | NFR08-M06 / Step 6 |  |  | NOT RUN |  |  |
|  |  |  |  | 1280 | NFR08-M07 / Step 7 |  |  | NOT RUN |  |  |
|  |  |  |  | 390 | NFR08-M07 / Step 7 |  |  | NOT RUN |  |  |
|  |  |  |  | 1280 / 390 | NFR08-M05 to M08 / F-05 to F-08 |  |  | NOT RUN |  |  |

## 6. Cleanup and evidence handling

After both reviewers have saved their notes and screenshots, stop the backend and Vite processes with Ctrl-C in their own terminals, then remove only the run-named disposable container and the private file created by this setup:

```zsh
source "<exact path printed for app.env>"
docker rm --force "$FD04_CONTAINER"
rm "$FD04_TMP_DIR/app.env"
rmdir "$FD04_TMP_DIR"
```

If setup stops after Docker creates the container, do not continue the walkthrough. In the original setup terminal, remove only that exact run-owned container with `docker rm --force "$FD04_CONTAINER"`, then remove the generated env files and temporary directory by their exact paths. If the setup terminal is gone and `app.env` exists, source it first and use the cleanup block above. Never use a wildcard or broad Docker cleanup. This container has no named volume; its database data is disposable tmpfs. Do not run `docker compose down -v`, `prisma migrate reset`, `db push`, `TRUNCATE`, or cleanup commands against another container/database. Store only genuine screenshots and sanitized results; never include passwords, the private env file, cookies, or database URLs in evidence. Retain the requestor-confirmed result and its evidence limitations.
