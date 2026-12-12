# EventCheck

EventCheck is a university event-registration application. Organizers publish events and manage registrations; Participants discover published events, register, and retrieve their registrations. The server enforces roles, Event ownership, capacity, lifecycle, and duplicate-registration rules in PostgreSQL. Feature scope and acceptance status are maintained in the linked requirements and verification documents below.

## Requirements and stack

- **Runtime verification:** the repository does not declare a project-wide minimum in `package.json` and has no verified compatibility matrix. CI and the root `Dockerfile` use Node.js 24, which is the reference runtime for reproducibility checks. Do not treat Node.js 20.6 (the release that added the CLI `--env-file` option) as a verified full-suite minimum: the Playwright configuration also calls `process.loadEnvFile`, and 20.6 compatibility has not been demonstrated.
- **npm:** use a version compatible with the committed lockfile and `npm ci`. The repository does not pin an npm version; CI installs Node.js 24 and uses its runner-provided npm. The environment used to prepare this guide reported npm 11.9.0, which is an observation, not a project requirement. Record `node --version` and `npm --version` with any reproducibility result.
- Docker Desktop or Docker Engine with Compose
- React, TypeScript, and Vite frontend; Express, TypeScript, Prisma, and PostgreSQL backend
- Vitest, Supertest, and Playwright for automated verification

The frontend normally runs at `http://localhost:5173` and proxies `/api` to the backend at `http://localhost:3000`. The roles are `ORGANIZER` and `PARTICIPANT`. Session identity, permissions, capacity, and ownership are enforced by the backend.

## Install and configure

From the repository root:

```sh
npm ci
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Edit the ignored `.env` for your machine. Set `DATABASE_URL` and the `POSTGRES_*` values for the local container. To bind PostgreSQL only to loopback, set `POSTGRES_PORT=127.0.0.1:5433`; the Compose default publishes host port 5433 on the host's interfaces. Set `SEED_ORGANIZER_PASSWORD` and `SEED_PARTICIPANT_PASSWORD` to local synthetic passwords before seeding. The example file contains sample values only. Do not commit `.env` or put credentials in screenshots.

A local development URL has this form, with your own local values:

```text
DATABASE_URL="postgresql://<local-user>:<local-password>@127.0.0.1:5433/eventcheck?schema=public"
```

Keep the development URL above pointed at the separate `eventcheck` database. PostgreSQL integration and Playwright tests use only the isolated `eventcheck_test` database described below. Never copy a production, UAT, or shared database URL into `.env` for local testing.

## Docker Compose and production migrations

The full application stack in `docker-compose.yml` is for local development
only. Its `migrate` service applies migrations and runs the synthetic demo seed
for the local PostgreSQL volume. Do not use this migration-and-seed workflow in
production.

Production deployments use the root `Dockerfile` for the unified API and SPA
image. Run `prisma migrate deploy` as a separate, one-shot production migration
job with the production `DATABASE_URL` supplied securely. Do not run
`npm run db:seed` or `server/prisma/seed.ts` in production; the synthetic seed
is restricted to `NODE_ENV=development` or `test` under the Issue #24 policy.
Production account provisioning, if needed, must be a separate explicitly
approved process.

Local development and integration-test migrations may be run through the
repository guard against the isolated loopback `eventcheck_test/public`
database. That permission does not authorize the production Cloud Run migration
Job or any migration against a shared, UAT, or production database.

## PostgreSQL, migrations, and seed data

# POSIX shell; these commands target the separate local development database `eventcheck` from `.env`.
```sh
docker compose -f compose.db-only.yaml up -d postgres
docker compose -f compose.db-only.yaml ps
env -u DATABASE_URL node --env-file=.env node_modules/prisma/build/index.js migrate deploy --schema server/prisma/schema.prisma
node --env-file=.env node_modules/prisma/build/index.js generate --schema server/prisma/schema.prisma
env -u DATABASE_URL NODE_ENV=development node --env-file=.env node_modules/tsx/dist/cli.mjs server/prisma/seed.ts
```

In PowerShell, remove any inherited database URL before running the corresponding Node commands so `.env` selects the local development target:

```powershell
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
$env:NODE_ENV = "development"
docker compose -f compose.db-only.yaml up -d postgres
docker compose -f compose.db-only.yaml ps
node --env-file=.env node_modules/prisma/build/index.js migrate deploy --schema server/prisma/schema.prisma
node --env-file=.env node_modules/prisma/build/index.js generate --schema server/prisma/schema.prisma
node --env-file=.env node_modules/tsx/dist/cli.mjs server/prisma/seed.ts
Remove-Item Env:NODE_ENV
```

These first migration/seed examples are for the separate local **development** database `eventcheck`, configured in the ignored `.env`; do not use them for PostgreSQL integration or Playwright setup. `env -u DATABASE_URL` prevents an inherited shell value from overriding the local `.env` value. Wait for the PostgreSQL health check and verify the intended local target before migrating. The checked-in migrations create the F-01 User/Session, F-02 Event, and F-03 Registration schema and referential restrictions. F-04 reuses the same schema. Synthetic seeding is allowed only when `NODE_ENV` is exactly `development` or `test`; production, unknown, and unset values are rejected. It upserts `organizer@example.test` and `participant@example.test` using passwords supplied through the `SEED_*_PASSWORD` environment variables. Production demo-account provisioning must use a separate explicitly controlled process.

`docker compose -f compose.db-only.yaml stop postgres` preserves the named data volume. `docker compose -f compose.db-only.yaml down -v` deletes local data; use it only for an intentional development reset.

The above account seeder is the supported local synthetic-account setup. Set `NODE_ENV=development` (or `test`) and unique local-only passwords before running it. It upserts the two fixed demo identifiers, so do not point it at a shared UAT or production database. The separate `db:provision-production-accounts` script is an explicitly production-oriented utility and is **not** a local test-account command.

## Run the application

Start the backend in one terminal:

```sh
npm run build --workspace server
node --env-file=.env server/dist/index.js
```

Cloud Run supplies the `PORT` environment variable; the server prefers it and falls back to local `SERVER_PORT` (3000). The liveness endpoint is `GET /health`. The database readiness endpoint is `GET /api/ready`; it returns `200 {"status":"ready"}` only when PostgreSQL responds and `503 {"status":"unavailable"}` otherwise.

Start the frontend in another:

```sh
npm run dev --workspace client
```

For the full local Docker Compose stack, edit only the ignored local `.env` placeholders and run `docker compose up --build`. This starts the local PostgreSQL, migration/seed, API, and client services using the Compose defaults. It publishes PostgreSQL on host port 5433, API on 3000, and the client on 5173. Bind PostgreSQL to loopback with `POSTGRES_PORT=127.0.0.1:5433`; other Compose-published ports also should not be exposed on an untrusted or public network. The Compose project uses a persistent named volume; `docker compose down -v` deletes that project's local database and must not be used as routine cleanup. Compose is a local development setup, not a production deployment procedure.

Rebuild and restart the backend after editing its source. The root `npm run dev` starts both workspace development scripts if the required environment variables have already been exported into that shell.

## Checks and isolated database tests

```sh
npm run typecheck
npm run build
npm test
npm run prisma:validate
```

`npm test` runs the server and frontend test scripts. Database-backed server tests may skip when `DATABASE_URL` is unset; report skipped tests separately. The PostgreSQL integration runner accepts only the isolated `127.0.0.1:5433/eventcheck_test?schema=public` database and rejects other URLs. Create that separate local database once. For the example Compose user:

```sh
docker compose -f compose.db-only.yaml exec -T postgres psql -U eventcheck -d postgres -c 'CREATE DATABASE eventcheck_test;'
```

If it already exists, skip creation. Add a separate test URL to the ignored `.env`, replacing the placeholders with your local test credentials:

```text
E2E_DATABASE_URL="postgresql://<local-user>:<local-password>@127.0.0.1:5433/eventcheck_test?schema=public"
```

The root commands map to package scripts as follows:

| Purpose | Command | Notes |
|---|---|---|
| Backend unit suite without database configuration | `env -u DATABASE_URL npm test --workspace=server -- --run` | The CI form without a database URL. Report database-dependent suites as skipped; this is not PostgreSQL integration PASS. |
| Frontend unit/component suite | `npm test --workspace=client -- --run` | Uses the client Vitest script. |
| Guarded PostgreSQL integration | `node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace=server` | Requires a reachable isolated `eventcheck_test/public` at `127.0.0.1:5433`; the guard verifies both URL and connected identity before execution. |
| TypeScript checks | `npm run typecheck` | Runs server and client typechecks. |
| Production bundles | `npm run build` | Builds server and client; does not start or deploy them. |
| Prisma generation/validation | `npm run prisma:generate`; `npm run prisma:validate` | Run from the repository root. |
| Browser E2E | `npm run test:e2e` | Builds the server and invokes Playwright. Requires the guarded isolated database, Chromium, and free ports 3101 and 5178. |
| Local Docker image build | `docker build --tag eventcheck-local:dev .` | Builds from the root Dockerfile; this command is not a test and does not push or deploy an image. |

`npm run test:integration --workspace=server` invokes the guarded runner. It verifies `current_database()` and `current_schema()`, then runs the enumerated PostgreSQL suites and F-06 restart check. Do not invoke integration suites by bypassing this guard. The root `npm test` is convenient for local unit/component tests; record database-dependent skips separately and use the guarded integration command for those scenarios.

For `eventcheck_test`, store the isolated URL in the ignored `.env` as `E2E_DATABASE_URL` and use the repository guard for every database-changing setup command. The guard reads this variable, checks the parsed target and connected `current_database()`/`current_schema()`, then passes it to the child as `DATABASE_URL`. Do not point the commands below at the development database or a shared/UAT/production target. The loopback setting `POSTGRES_PORT=127.0.0.1:5433` matches the Compose mapping `${POSTGRES_PORT:-5433}:5432`, resulting in host binding `127.0.0.1:5433` to container port `5432`.

Clear inherited database URL overrides so the guard selects the ignored `.env` value. In PowerShell:

```powershell
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Remove-Item Env:E2E_DATABASE_URL -ErrorAction SilentlyContinue
$env:NODE_ENV = "test"
node server/scripts/guarded-db-command.mjs -- npm exec -- prisma migrate deploy --schema server/prisma/schema.prisma
node server/scripts/guarded-db-command.mjs -- npm run db:seed --workspace=server
node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace=server
Remove-Item Env:NODE_ENV
```

In a POSIX shell, with `E2E_DATABASE_URL` set in the ignored `.env` and shell overrides unset:

```sh
unset DATABASE_URL E2E_DATABASE_URL
NODE_ENV=test node server/scripts/guarded-db-command.mjs -- npm exec -- prisma migrate deploy --schema server/prisma/schema.prisma
NODE_ENV=test node server/scripts/guarded-db-command.mjs -- npm run db:seed --workspace=server
node server/scripts/guarded-db-command.mjs -- npm run test:integration --workspace=server
```

The integration package script also runs `server/scripts/integration-check.mjs`, which independently enforces the same exact `127.0.0.1:5433/eventcheck_test?schema=public` identity before compiling and executing the enumerated suites. The fixtures use synthetic records and clean up their own rows. Keep the development and test databases separate.

Playwright loads the ignored `.env` automatically through its config, which calls `process.loadEnvFile`; Node.js 20.6 is not demonstrated to support this full-suite setup. It uses `E2E_DATABASE_URL`, enforces the isolated `127.0.0.1:5433/eventcheck_test?schema=public` target, checks that API and Vite ports 3101 and 5178 are free, starts run-scoped synthetic fixtures/processes, and cleans up only its owned fixtures. Apply migrations through the database guard and seed the synthetic demo accounts with matching local passwords before running the full suite. Check browser availability with `npx playwright install --list`; if Chromium is missing, install it with `npx playwright install chromium`. Keep optional E2E account overrides synthetic and local. Do not use real user accounts or production provisioning for tests.

Before running Playwright, ensure shell overrides are unset or independently verified to match the isolated test URL so they cannot supersede `.env`:

```sh
unset DATABASE_URL E2E_DATABASE_URL
npm run test:e2e
```

The optional `E2E_ORGANIZER_LOGIN`, `E2E_PARTICIPANT_LOGIN`, `E2E_ORGANIZER_PASSWORD`, and `E2E_PARTICIPANT_PASSWORD` override the default seeded account identifiers and `SEED_*_PASSWORD` values. `E2E_CAPTURE_EVIDENCE=1` additionally captures synthetic UI, API, and database observations for the Sprint 1 journey.

## CI and deployment boundaries

- `.github/workflows/ci-docker.yml` runs on pull requests targeting `sprint-1-staging`, `sprint-2-staging`, `sprint-3-staging`, and `main`; it can also be invoked through `workflow_dispatch` or `workflow_call`. Its isolated PostgreSQL service, migration/seed, unit/integration, typecheck/build, Playwright, and root Docker build are CI checks. This workflow does not deploy to GCP.
- `.github/workflows/deploy.yml` runs on pushes to `main` or manual dispatch. The deploy job is guarded to `main`; it runs CI, builds/pushes an immutable image, invokes `deploy/release.sh`, then calls `deploy/smoke_test.py`.
- The smoke script checks public `GET /health`, `GET /api/ready`, and `/`. If both `SMOKE_EMAIL` and `SMOKE_PASSWORD` are configured, it additionally checks login, `/api/v1/me`, and logout; supplying only one is an error. Those checks do not establish Organizer/Participant ownership rules, Event workflows, or full authenticated UAT. Credentials are supplied through workflow configuration/secret storage and are never printed by the script.
- Do not run deployment workflows, production migration or provisioning commands as part of local setup or Phase 2B reproducibility.

## Requirements, contracts, and verification records

- [SRS](docs/srs.md), [Feature Inventory](docs/features.md), [System-Level SDS](docs/system-sds.md), and [Requirements Traceability](docs/traceability.md) are the top-level product baseline.
- Feature contracts and evidence are under [Sprint 1](docs/sprints/sprint-1/), [Sprint 2](docs/sprints/sprint-2/), and [Sprint 3](docs/sprints/sprint-3/). The [FD-08 assertion-level matrix](docs/sprints/sprint-3/fd-08-assertion-level-traceability.md) is the detailed requirement-to-assertion mapping; preserve its gap IDs and provenance.
- [Sprint 3 remaining work](docs/sprints/sprint-3/remaining-work.md), [FD-04 security and NFR evidence](docs/sprints/sprint-3/fd-04-security-business-rules-nfr-evidence.md), and [Issue #99 release audit](docs/sprints/sprint-3/issue-99-release-gate-audit.md) document distinct open work. Historical results in those records are not automatically evidence for a newer release candidate.
- The proposed [Final Product DoD](docs/sprints/sprint-3/product-definition-of-done.md), [technical-debt inventory](docs/sprints/sprint-3/final-technical-debt.md), and [Phase 2B reproducibility plan](docs/sprints/sprint-3/phase-2b-reproducibility-plan.md) are Issue #100 working documents, pending review; none is a release approval. The [Phase 2B evidence](docs/sprints/sprint-3/phase-2b-reproducibility-evidence.md) preserves the preliminary run on candidate `aae0d695b3d9cb914d6f9e252eb70d52095bebf0`, integrated-tree CI run `48728877368`, and the 2026-12-11 clean local reproducibility run on exact staging candidate `7b6830ea93cfb741d1eaa66e09130494ea6d8455` ([run report](docs/sprints/sprint-3/evidence/issue-100/phase-2b-integrated-clean-run-2026-12-11.md)). These scoped checks do not establish final-release verification or acceptance. Historical source excerpts remain in the [sanitized evidence package](docs/sprints/sprint-3/evidence/issue-100/phase-2b-sanitized-excerpts.md).

## Feature scope and release status

- F-01–F-04 establish authentication, Event publishing, Participant registration, and owner-scoped Organizer registration management in Sprint 1.
- F-05–F-07 add capacity/deadline changes, cancellation/history, and Organizer check-in/attendance in Sprint 2.
- F-08 adds Organizer registration/attendance summaries in Sprint 3. Its contract remains Draft; implementation progress and scoped test results do not establish whole-feature acceptance.

The [Feature Inventory](docs/features.md), feature contracts, and [Sprint 3 remaining-work record](docs/sprints/sprint-3/remaining-work.md) are authoritative for current scope and status. Team 47's independent UAT is conditionally accepted for source `c6c86bb` / revision `eventcheck-00019-tfk` (11 PASS, 4 PARTIAL, 0 FAIL); this does not resolve the separate Issue #99 recovery/security gates or the Issue #100 Final Product DoD. A new deployment requires regression and affected-journey retesting. This README does not declare the product release-ready.

## Troubleshooting

- **Express `404 Cannot GET` for a new API route:** stop the older process on port 3000, rebuild the server, and restart it. A registered protected route returns JSON 401 without a session.
- **Vite cannot start:** the dev server is pinned to port 5173 so its browser origin matches the default backend `CLIENT_ORIGIN`. Stop the process already using 5173, then restart the frontend; it will not silently switch to 5174.
- **Login or API requests fail:** check PostgreSQL health, the backend terminal, `DATABASE_URL`, `CLIENT_ORIGIN`, and matching seed passwords.
- **Prisma reports missing tables:** apply the checked-in migrations to the selected database and regenerate Prisma Client.
- **Integration/E2E rejects a URL:** confirm the exact `127.0.0.1:5433/eventcheck_test?schema=public` target; the guard rejects other databases.

## Repository layout

- `client/` — frontend and component tests
- `server/` — API, Prisma schema/migrations, unit and PostgreSQL integration tests
- `e2e/` — Playwright browser tests
- `docs/` — requirements, designs, contracts, traceability, and verification evidence
