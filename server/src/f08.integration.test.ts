import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient, PublicationState, RegistrationStatus, Role } from "@prisma/client";
import { app, setNowProvider } from "./app.js";
import { prisma, SESSION_COOKIE } from "./auth.js";
import { hashPassword } from "./security.js";
import { isIsolatedTestDatabase } from "./test-database.js";

const run = crypto.randomUUID();
const password = "f08-isolated-password";
const origin = { Origin: "http://localhost:5173" };
const ownerLogin = `f08-owner-${run}@example.test`;
const otherOwnerLogin = `f08-other-owner-${run}@example.test`;
const participantOneLogin = `f08-participant-one-${run}@example.test`;
const participantTwoLogin = `f08-participant-two-${run}@example.test`;
const participantThreeLogin = `f08-participant-three-${run}@example.test`;
const loginIdentifiers = [ownerLogin, otherOwnerLogin, participantOneLogin, participantTwoLogin, participantThreeLogin];
const eventTitles = [`F08 summary ${run}`, `F08 empty ${run}`];
const isolated = isIsolatedTestDatabase();
const startAt = new Date("2099-11-26T09:00:00.000Z");
const beforeStart = new Date(startAt.getTime() - 60 * 60_000);
const testTriggerNames: Array<{ trigger: string; fn: string; gateTable?: string }> = [];

let ownerId = "";
let participantOneId = "";
let participantTwoId = "";
let participantThreeId = "";
let ownerCookie = "";
let otherOwnerCookie = "";
let secondOwnerCookie = "";
let thirdOwnerCookie = "";
let participantCookie = "";
let duplicateParticipantCookie = "";
let participantTwoCookie = "";
let participantThreeCookie = "";
let eventId = "";
let emptyEventId = "";
let expiredSessionId = "";
let revokedSessionId = "";
const eventIds: string[] = [];
const registrationIds: string[] = [];
const attendanceIds: string[] = [];
const userIds: string[] = [];
const sessionIds: string[] = [];

function trackCreated<T extends { id: string }>(creation: Promise<T>, ids: string[]) {
  return creation.then(record => {
    ids.push(record.id);
    return record;
  });
}

async function login(loginIdentifier: string) {
  const response = await request(app).post("/api/v1/auth/login").set(origin).send({ loginIdentifier, password });
  expect(response.status).toBe(200);
  const headers = Array.isArray(response.headers["set-cookie"]) ? response.headers["set-cookie"] : [response.headers["set-cookie"]];
  const cookie = headers.find(value => value?.startsWith(`${SESSION_COOKIE}=`));
  expect(cookie).toBeDefined();
  return cookie!.split(";")[0];
}

describe.skipIf(!isolated)("F-08 Organizer Event Summary against isolated PostgreSQL", () => {
  beforeAll(async () => {
    if (!isIsolatedTestDatabase()) throw new Error("F-08 integration tests require exactly eventcheck_test/public on 127.0.0.1:5433");
    const passwordHash = await hashPassword(password);
    const [owner, , participantOne, participantTwo, participantThree] = await Promise.all([
      trackCreated(prisma.user.create({ data: { loginIdentifier: ownerLogin, displayName: "F08 Owner", role: Role.ORGANIZER, passwordHash } }), userIds),
      trackCreated(prisma.user.create({ data: { loginIdentifier: otherOwnerLogin, displayName: "F08 Other Owner", role: Role.ORGANIZER, passwordHash } }), userIds),
      trackCreated(prisma.user.create({ data: { loginIdentifier: participantOneLogin, displayName: "F08 Participant One", role: Role.PARTICIPANT, passwordHash } }), userIds),
      trackCreated(prisma.user.create({ data: { loginIdentifier: participantTwoLogin, displayName: "F08 Participant Two", role: Role.PARTICIPANT, passwordHash } }), userIds),
      trackCreated(prisma.user.create({ data: { loginIdentifier: participantThreeLogin, displayName: "F08 Participant Three", role: Role.PARTICIPANT, passwordHash } }), userIds),
    ]);
    ownerId = owner.id;
    participantOneId = participantOne.id;
    participantTwoId = participantTwo.id;
    participantThreeId = participantThree.id;
    [ownerCookie, otherOwnerCookie, secondOwnerCookie, thirdOwnerCookie, participantCookie, duplicateParticipantCookie, participantTwoCookie, participantThreeCookie] = await Promise.all([
      login(ownerLogin), login(otherOwnerLogin), login(ownerLogin), login(ownerLogin),
      login(participantOneLogin), login(participantOneLogin), login(participantTwoLogin), login(participantThreeLogin),
    ]);

    const [event, emptyEvent] = await Promise.all([
      trackCreated(prisma.event.create({ data: { organizerId: ownerId, title: eventTitles[0], description: "F08 aggregate fixture", location: "Test Hall", startAt: new Date("2099-11-26T09:00:00.000Z"), endAt: new Date("2099-11-26T12:00:00.000Z"), capacity: 10, publicationState: PublicationState.PUBLISHED } }), eventIds),
      trackCreated(prisma.event.create({ data: { organizerId: ownerId, title: eventTitles[1], description: "F08 empty fixture", location: "Test Hall", startAt: new Date("2099-11-26T09:00:00.000Z"), endAt: new Date("2099-11-26T12:00:00.000Z"), capacity: 4, publicationState: PublicationState.PUBLISHED } }), eventIds),
    ]);
    eventId = event.id;
    emptyEventId = emptyEvent.id;

    const createRegistration = (participantId: string, status: RegistrationStatus) => prisma.registration.create({
      data: { eventId, participantId, status, cancelledAt: status === RegistrationStatus.CANCELLED ? new Date("2026-11-01T00:00:00.000Z") : null },
    });
    const [, , activeOne] = await Promise.all([
      trackCreated(createRegistration(participantOneId, RegistrationStatus.CANCELLED), registrationIds),
      trackCreated(createRegistration(participantOneId, RegistrationStatus.CANCELLED), registrationIds),
      trackCreated(createRegistration(participantOneId, RegistrationStatus.ACTIVE), registrationIds),
      trackCreated(createRegistration(participantTwoId, RegistrationStatus.ACTIVE), registrationIds),
      trackCreated(createRegistration(participantThreeId, RegistrationStatus.ACTIVE), registrationIds),
    ]);
    await trackCreated(prisma.attendance.create({ data: { registrationId: activeOne.id, eventId, participantId: participantOneId, recordedByOrganizerId: ownerId, checkedInAt: new Date("2099-11-26T09:30:00.000Z") } }), attendanceIds);

    expiredSessionId = crypto.randomUUID();
    revokedSessionId = crypto.randomUUID();
    sessionIds.push(expiredSessionId, revokedSessionId);
    await prisma.session.createMany({ data: [
      { id: expiredSessionId, userId: ownerId, absoluteExpiry: new Date(Date.now() - 1_000) },
      { id: revokedSessionId, userId: ownerId, absoluteExpiry: new Date(Date.now() + 3_600_000), invalidatedAt: new Date() },
    ] });
  });

  afterAll(async () => {
    setNowProvider(() => new Date());
    const cleanupErrors: string[] = [];
    const attemptCleanup = async (label: string, operation: () => Promise<unknown>) => {
      try {
        await operation();
      } catch (error) {
        cleanupErrors.push(`${label}: ${error instanceof Error ? error.message : String(error)}`);
      }
    };

    try {
      for (const { trigger, fn, gateTable } of testTriggerNames) {
        await attemptCleanup(`trigger ${trigger}`, () => prisma.$executeRawUnsafe(`DROP TRIGGER IF EXISTS "${trigger}" ON "Registration"`));
        await attemptCleanup(`function ${fn}`, () => prisma.$executeRawUnsafe(`DROP FUNCTION IF EXISTS "${fn}"()`));
        if (gateTable) await attemptCleanup(`gate table ${gateTable}`, () => prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "${gateTable}"`));
      }
      await attemptCleanup("Attendance", () => prisma.attendance.deleteMany({ where: { OR: [
        ...(eventIds.length ? [{ eventId: { in: eventIds } }] : []),
        ...(attendanceIds.length ? [{ id: { in: attendanceIds } }] : []),
      ] } }));
      await attemptCleanup("Registrations", () => prisma.registration.deleteMany({ where: { OR: [
        ...(eventIds.length ? [{ eventId: { in: eventIds } }] : []),
        ...(registrationIds.length ? [{ id: { in: registrationIds } }] : []),
      ] } }));
      await attemptCleanup("Events", () => prisma.event.deleteMany({ where: { OR: [
        ...(eventIds.length ? [{ id: { in: eventIds } }] : []),
        { title: { in: eventTitles } },
      ] } }));
      await attemptCleanup("Sessions", () => prisma.session.deleteMany({ where: { OR: [
        { id: { in: sessionIds } },
        ...(userIds.length ? [{ userId: { in: userIds } }] : []),
      ] } }));
      await attemptCleanup("Users", () => prisma.user.deleteMany({ where: { OR: [
        ...(userIds.length ? [{ id: { in: userIds } }] : []),
        { loginIdentifier: { in: loginIdentifiers } },
      ] } }));
    } finally {
      await attemptCleanup("Prisma disconnect", () => prisma.$disconnect());
    }

    if (cleanupErrors.length) {
      throw new Error(`F-08 fixture cleanup failed: ${cleanupErrors.join("; ")}`);
    }
  });

  it("TEST-F08-02: returns database-backed lifecycle and attendance counts without row-level data", async () => {
    const [eventBefore, registrationsBefore, attendanceBefore, activeCount, cancelledCount, checkedInCount] = await Promise.all([
      prisma.event.findUniqueOrThrow({ where: { id: eventId } }),
      prisma.registration.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
      prisma.attendance.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
      prisma.registration.count({ where: { eventId, status: RegistrationStatus.ACTIVE } }),
      prisma.registration.count({ where: { eventId, status: RegistrationStatus.CANCELLED } }),
      prisma.attendance.count({ where: { eventId, registration: { status: RegistrationStatus.ACTIVE } } }),
    ]);

    const response = await request(app).get(`/api/v1/organizer/events/${eventId}/summary`).set("Cookie", ownerCookie);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { summary: {
      eventId,
      capacity: eventBefore.capacity,
      activeCount,
      cancelledCount,
      remainingSeats: eventBefore.capacity - activeCount,
      checkedInCount,
      notCheckedInCount: activeCount - checkedInCount,
      attendanceRate: 33.3,
    } } });
    expect(Object.keys(response.body.data.summary).sort()).toEqual([
      "activeCount", "attendanceRate", "cancelledCount", "capacity", "checkedInCount", "eventId", "notCheckedInCount", "remainingSeats",
    ]);
    const serialized = JSON.stringify(response.body);
    for (const privateValue of [participantOneId, participantTwoId, participantThreeId, participantOneLogin, participantTwoLogin, participantThreeLogin, ...registrationIds]) {
      expect(serialized).not.toContain(privateValue);
    }
    expect(serialized).not.toContain("passwordHash");

    const [eventAfter, registrationsAfter, attendanceAfter] = await Promise.all([
      prisma.event.findUniqueOrThrow({ where: { id: eventId } }),
      prisma.registration.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
      prisma.attendance.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
    ]);
    expect(eventAfter).toEqual(eventBefore);
    expect(registrationsAfter).toEqual(registrationsBefore);
    expect(attendanceAfter).toEqual(attendanceBefore);
  });

  it("TEST-F08-01/04: returns zero counts and a null rate for an owned Event with no registrations", async () => {
    const response = await request(app).get(`/api/v1/organizer/events/${emptyEventId}/summary`).set("Cookie", ownerCookie);
    expect(response.status).toBe(200);
    expect(response.body.data.summary).toEqual({
      eventId: emptyEventId,
      capacity: 4,
      activeCount: 0,
      cancelledCount: 0,
      remainingSeats: 4,
      checkedInCount: 0,
      notCheckedInCount: 0,
      attendanceRate: null,
    });
  });

  it("TEST-F08-05: enforces session, role, Event ownership, concealed 404s, and read-only denials", async () => {
    const [eventBefore, registrationsBefore, attendanceBefore] = await Promise.all([
      prisma.event.findUniqueOrThrow({ where: { id: eventId } }),
      prisma.registration.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
      prisma.attendance.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
    ]);
    const denied = await Promise.all([
      request(app).get(`/api/v1/organizer/events/${eventId}/summary`),
      request(app).get(`/api/v1/organizer/events/${eventId}/summary`).set("Cookie", participantCookie),
      request(app).get(`/api/v1/organizer/events/${eventId}/summary`).set("Cookie", otherOwnerCookie),
      request(app).get(`/api/v1/organizer/events/not-a-uuid/summary`).set("Cookie", ownerCookie),
      request(app).get(`/api/v1/organizer/events/${crypto.randomUUID()}/summary`).set("Cookie", ownerCookie),
      request(app).get(`/api/v1/organizer/events/${eventId}/summary`).set("Cookie", `${SESSION_COOKIE}=${expiredSessionId}`),
      request(app).get(`/api/v1/organizer/events/${eventId}/summary`).set("Cookie", `${SESSION_COOKIE}=${revokedSessionId}`),
    ]);
    expect(denied.map(item => item.status)).toEqual([401, 403, 404, 404, 404, 401, 401]);
    expect(denied[2].body).toEqual(denied[3].body);
    expect(denied[3].body).toEqual(denied[4].body);
    for (const response of denied) {
      expect(Object.keys(response.body)).toEqual(["error"]);
      expect(response.body).not.toHaveProperty("data");
      expect(JSON.stringify(response.body)).not.toContain("capacity");
      expect(JSON.stringify(response.body)).not.toContain("summary");
      expect(JSON.stringify(response.body)).not.toContain(participantOneId);
    }
    expect(denied.map(item => item.body.error.code)).toEqual([
      "UNAUTHENTICATED", "FORBIDDEN", "EVENT_NOT_FOUND", "EVENT_NOT_FOUND", "EVENT_NOT_FOUND", "UNAUTHENTICATED", "UNAUTHENTICATED",
    ]);
    const [eventAfter, registrationsAfter, attendanceAfter] = await Promise.all([
      prisma.event.findUniqueOrThrow({ where: { id: eventId } }),
      prisma.registration.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
      prisma.attendance.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
    ]);
    expect(eventAfter).toEqual(eventBefore);
    expect(registrationsAfter).toEqual(registrationsBefore);
    expect(attendanceAfter).toEqual(attendanceBefore);
  });

  async function createConcurrencyEvent(label: string, capacity: number) {
    return trackCreated(prisma.event.create({ data: {
      organizerId: ownerId,
      title: `F08 concurrency ${run} ${label}`,
      description: "Run-scoped F-08 concurrency fixture",
      location: "Test Hall",
      startAt,
      endAt: new Date(startAt.getTime() + 3_600_000),
      capacity,
      publicationState: PublicationState.PUBLISHED,
    } }), eventIds);
  }

  async function createConcurrencyRegistration(targetEventId: string, participantId: string) {
    return trackCreated(prisma.registration.create({ data: {
      eventId: targetEventId,
      participantId,
      status: RegistrationStatus.ACTIVE,
    } }), registrationIds);
  }

  async function eventSummary(targetEventId: string) {
    const response = await request(app).get(`/api/v1/organizer/events/${targetEventId}/summary`).set("Cookie", ownerCookie);
    expect(response.status).toBe(200);
    return response.body.data.summary as {
      eventId: string; capacity: number; activeCount: number; cancelledCount: number; remainingSeats: number;
      checkedInCount: number; notCheckedInCount: number; attendanceRate: number | null;
    };
  }

  async function committedSummary(targetEventId: string) {
    const [event, registrations, attendances] = await Promise.all([
      prisma.event.findUniqueOrThrow({ where: { id: targetEventId } }),
      prisma.registration.findMany({ where: { eventId: targetEventId } }),
      prisma.attendance.findMany({ where: { eventId: targetEventId } }),
    ]);
    const active = registrations.filter(row => row.status === RegistrationStatus.ACTIVE);
    const cancelled = registrations.filter(row => row.status === RegistrationStatus.CANCELLED);
    const checkedIn = active.filter(registration => attendances.some(attendance =>
      attendance.registrationId === registration.id && attendance.eventId === registration.eventId && attendance.participantId === registration.participantId,
    ));
    return {
      eventId: targetEventId,
      capacity: event.capacity,
      activeCount: active.length,
      cancelledCount: cancelled.length,
      remainingSeats: event.capacity - active.length,
      checkedInCount: checkedIn.length,
      notCheckedInCount: active.length - checkedIn.length,
      attendanceRate: active.length === 0 ? null : Math.round(checkedIn.length / active.length * 1000) / 10,
    };
  }

  async function withEventLock<T>(targetEventId: string, requestFactories: Array<() => any>, expectedWaiters: number): Promise<any[]> {
    const lockClient = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL } } });
    let releaseGate!: () => void;
    const gate = new Promise<void>(resolve => { releaseGate = resolve; });
    let signalReady!: () => void;
    let rejectReady!: (error: unknown) => void;
    const ready = new Promise<void>((resolve, reject) => { signalReady = resolve; rejectReady = reject; });
    void ready.catch(() => undefined);
    let holderPid = 0;
    let released = false;
    const holder = lockClient.$transaction(async transaction => {
      await transaction.$queryRaw`SELECT "id" FROM "Event" WHERE "id" = ${targetEventId} FOR UPDATE`;
      const rows = await transaction.$queryRaw<Array<{ pid: number }>>`SELECT pg_backend_pid() AS pid`;
      holderPid = Number(rows[0]?.pid ?? 0);
      if (holderPid <= 0) throw new Error("F-08 lock holder did not expose a backend PID");
      signalReady();
      await gate;
    }, { timeout: 20000 });
    const holderCompletion = holder.then(
      () => ({ ok: true as const }),
      error => { rejectReady(error); return { ok: false as const, error }; },
    );
    const pending: Promise<any>[] = [];
    const completed: boolean[] = [];
    let result: any[] | undefined;
    let operationError: unknown;
    const cleanupErrors: unknown[] = [];
    const withTimeout = async <R>(promise: Promise<R>, milliseconds: number, message: string): Promise<R> => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        return await Promise.race([
          promise,
          new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error(message)), milliseconds); }),
        ]);
      } finally { if (timer) clearTimeout(timer); }
    };
    try {
      await withTimeout(ready, 5000, "F-08 test Event-row lock was not acquired within 5 seconds");
      for (const [index, factory] of requestFactories.entries()) {
        const operation = Promise.resolve(factory()).then(response => { completed[index] = true; return response; });
        completed[index] = false;
        void operation.catch(() => undefined);
        pending.push(operation);
      }

      let blocked: Array<{ pid: number; query: string; waitEventType: string | null; connectedToHolder: boolean }> = [];
      const deadline = Date.now() + 3000;
      while (blocked.length < expectedWaiters && Date.now() < deadline) {
        blocked = await prisma.$queryRaw<Array<{ pid: number; query: string; waitEventType: string | null; connectedToHolder: boolean }>>`
          WITH RECURSIVE activity AS (
            SELECT pid, query, state, wait_event_type, pg_blocking_pids(pid) AS blockers
            FROM pg_stat_activity
            WHERE datname = current_database()
          ),
          waiters AS (
            SELECT pid, query, wait_event_type, blockers
            FROM activity
            WHERE pid <> ${holderPid}
              AND state = 'active'
              AND wait_event_type = 'Lock'
              AND query ILIKE '%FOR UPDATE%'
              AND query ILIKE '%"Event"%'
          ),
          blocker_edges AS (
            SELECT pid AS waiting_pid, unnest(blockers) AS blocker_pid
            FROM activity
            WHERE cardinality(blockers) > 0
          ),
          blocker_chains(waiter_pid, blocker_pid, path) AS (
            SELECT waiters.pid, edges.blocker_pid, ARRAY[waiters.pid, edges.blocker_pid]::integer[]
            FROM waiters
            JOIN blocker_edges AS edges ON edges.waiting_pid = waiters.pid
            UNION ALL
            SELECT chains.waiter_pid, edges.blocker_pid, chains.path || edges.blocker_pid
            FROM blocker_chains AS chains
            JOIN blocker_edges AS edges ON edges.waiting_pid = chains.blocker_pid
            WHERE NOT edges.blocker_pid = ANY(chains.path)
          )
          SELECT waiters.pid, waiters.query, waiters.wait_event_type AS "waitEventType",
            EXISTS (
              SELECT 1 FROM blocker_chains
              WHERE blocker_chains.waiter_pid = waiters.pid AND blocker_chains.blocker_pid = ${holderPid}
            ) AS "connectedToHolder"
          FROM waiters
        `;
        if (blocked.length < expectedWaiters) await new Promise(resolve => setTimeout(resolve, 10));
      }
      expect(blocked.length, "each started F-08 API request must be observed waiting in the Event-row lock queue").toBeGreaterThanOrEqual(expectedWaiters);
      expect(blocked.every(row => row.query.includes("FOR UPDATE") && row.query.includes('"Event"'))).toBe(true);
      expect(blocked.every(row => row.connectedToHolder), "each observed Event-row waiter must reach the test-owned holder through its PostgreSQL blocker chain").toBe(true);
      expect(completed).toEqual(requestFactories.map(() => false));

      releaseGate();
      released = true;
      result = await withTimeout(Promise.all(pending), 10000, "F-08 API requests did not settle after releasing the Event lock");
      const holderResult = await withTimeout(holderCompletion, 5000, "F-08 test lock-holder transaction did not settle");
      if (!holderResult.ok) throw holderResult.error;
    } catch (error) {
      operationError = error;
    } finally {
      if (!released) { releaseGate(); released = true; }
      if (pending.length) {
        try { await withTimeout(Promise.allSettled(pending).then(() => undefined), 10000, "F-08 pending HTTP requests did not settle during cleanup"); }
        catch (error) { cleanupErrors.push(error); }
      }
      try {
        const holderResult = await withTimeout(holderCompletion, 5000, "F-08 lock-holder transaction did not settle during cleanup");
        if (!holderResult.ok && holderResult.error !== operationError) cleanupErrors.push(holderResult.error);
      } catch (error) { cleanupErrors.push(error); }
      try { await lockClient.$disconnect(); } catch (error) { cleanupErrors.push(error); }
    }
    if (operationError && cleanupErrors.length) throw new AggregateError([operationError, ...cleanupErrors], "F-08 lock test failed and cleanup also reported errors");
    if (operationError) throw operationError;
    if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "F-08 lock test cleanup failed");
    return result!;
  }

  it("Issue #92 Scenario A: serializes concurrent last-seat registrations and reconciles the summary", async () => {
    setNowProvider(() => beforeStart);
    const event = await createConcurrencyEvent("last seat", 1);
    const responses = await withEventLock(event.id, [
      () => request(app).post(`/api/v1/events/${event.id}/registrations`).set(origin).set("Cookie", participantCookie).send({}),
      () => request(app).post(`/api/v1/events/${event.id}/registrations`).set(origin).set("Cookie", participantTwoCookie).send({}),
    ], 2);

    expect(responses.map(response => response.status).sort()).toEqual([201, 409]);
    const rejected = responses.find(response => response.status === 409)!;
    expect(rejected.body.error.code).toBe("EVENT_FULL");
    const registration = responses.find(response => response.status === 201)!.body.data.registration;
    expect(registration).toMatchObject({ eventId: event.id, status: "ACTIVE" });
    expect([participantOneId, participantTwoId]).toContain(registration.participantId);
    const persisted = await prisma.registration.findMany({ where: { eventId: event.id } });
    expect(persisted).toHaveLength(1);
    expect(persisted[0]).toMatchObject({ id: registration.id, participantId: registration.participantId, status: RegistrationStatus.ACTIVE });
    expect(persisted.filter(row => row.status === RegistrationStatus.ACTIVE).length).toBeLessThanOrEqual(event.capacity);
    const publicEvent = await request(app).get(`/api/v1/events/${event.id}`);
    expect(publicEvent.status).toBe(200);
    expect(publicEvent.body.data.event).toMatchObject({ remainingPlaces: 0, registrationAvailable: false });
    expect(await eventSummary(event.id)).toEqual(await committedSummary(event.id));
    expect(await eventSummary(event.id)).toMatchObject({ capacity: 1, activeCount: 1, cancelledCount: 0, remainingSeats: 0, checkedInCount: 0, notCheckedInCount: 1, attendanceRate: 0 });
  }, 30000);

  it("Issue #92 Scenario B: concurrent and repeated cancellations preserve history and release capacity once", async () => {
    setNowProvider(() => beforeStart);
    const event = await createConcurrencyEvent("cancellation", 3);
    const [registrationOne, registrationTwo] = await Promise.all([
      createConcurrencyRegistration(event.id, participantOneId),
      createConcurrencyRegistration(event.id, participantTwoId),
    ]);
    const cancellationPath = (registrationId: string) => `/api/v1/me/registrations/${registrationId}/cancel`;
    const responses = await withEventLock(event.id, [
      () => request(app).post(cancellationPath(registrationOne.id)).set(origin).set("Cookie", duplicateParticipantCookie).send({}),
      () => request(app).post(cancellationPath(registrationOne.id)).set(origin).set("Cookie", participantCookie).send({}),
      () => request(app).post(cancellationPath(registrationTwo.id)).set(origin).set("Cookie", participantTwoCookie).send({}),
    ], 3);

    expect(responses.map(response => response.status)).toEqual([200, 200, 200]);
    for (const response of responses) expect(response.body.data.registration.status).toBe("CANCELLED");
    const firstCancellationTimes = responses.filter(response => response.body.data.registration.id === registrationOne.id).map(response => response.body.data.registration.cancelledAt);
    expect(firstCancellationTimes).toHaveLength(2);
    expect(firstCancellationTimes[0]).toBe(firstCancellationTimes[1]);
    const originalCancelledAt = firstCancellationTimes[0];
    const originalPersisted = await prisma.registration.findUniqueOrThrow({ where: { id: registrationOne.id } });
    expect(originalPersisted.cancelledAt?.toISOString()).toBe(originalCancelledAt);

    // Retry at a distinct authoritative time, still before Event.startAt. Idempotency must retain the first transition timestamp.
    setNowProvider(() => new Date(beforeStart.getTime() + 5 * 60_000));
    try {
      const repeated = await request(app).post(cancellationPath(registrationOne.id)).set(origin).set("Cookie", duplicateParticipantCookie).send({});
      expect(repeated.status).toBe(200);
      expect(repeated.body.data.registration).toMatchObject({ id: registrationOne.id, status: "CANCELLED", cancelledAt: originalCancelledAt });
      const afterRepeated = await prisma.registration.findUniqueOrThrow({ where: { id: registrationOne.id } });
      expect(afterRepeated).toEqual(originalPersisted);
      expect(afterRepeated).toMatchObject({ status: RegistrationStatus.CANCELLED, cancelledAt: originalPersisted.cancelledAt });
      expect(afterRepeated.cancelledAt?.toISOString()).toBe(originalCancelledAt);
      expect(await prisma.registration.count({ where: { eventId: event.id } })).toBe(2);
      expect(await prisma.registration.count({ where: { eventId: event.id, status: RegistrationStatus.ACTIVE } })).toBe(0);
      expect(await eventSummary(event.id)).toMatchObject({ capacity: 3, activeCount: 0, cancelledCount: 2, remainingSeats: 3, checkedInCount: 0, notCheckedInCount: 0, attendanceRate: null });
    } finally {
      setNowProvider(() => new Date());
    }
    const persisted = await prisma.registration.findMany({ where: { eventId: event.id }, orderBy: { id: "asc" } });
    expect(persisted).toHaveLength(2);
    expect(persisted.every(row => row.status === RegistrationStatus.CANCELLED && row.cancelledAt instanceof Date)).toBe(true);
    expect(await prisma.registration.count({ where: { eventId: event.id, status: RegistrationStatus.ACTIVE } })).toBe(0);
    expect(await eventSummary(event.id)).toEqual(await committedSummary(event.id));
    expect(await eventSummary(event.id)).toMatchObject({ capacity: 3, activeCount: 0, cancelledCount: 2, remainingSeats: 3, checkedInCount: 0, notCheckedInCount: 0, attendanceRate: null });
  }, 30000);

  it("Issue #92 Scenario C: concurrent check-ins serialize and duplicate requests produce one Attendance", async () => {
    const event = await createConcurrencyEvent("check-in", 2);
    const [registrationOne, registrationTwo] = await Promise.all([
      createConcurrencyRegistration(event.id, participantOneId),
      createConcurrencyRegistration(event.id, participantTwoId),
    ]);
    setNowProvider(() => new Date(startAt.getTime() + 1));
    const attendancePath = (registrationId: string) => `/api/v1/organizer/registrations/${registrationId}/attendance`;
    const responses = await withEventLock(event.id, [
      () => request(app).post(attendancePath(registrationOne.id)).set(origin).set("Cookie", ownerCookie).send({ eventId: event.id }),
      () => request(app).post(attendancePath(registrationOne.id)).set(origin).set("Cookie", secondOwnerCookie).send({ eventId: event.id }),
      () => request(app).post(attendancePath(registrationTwo.id)).set(origin).set("Cookie", thirdOwnerCookie).send({ eventId: event.id }),
    ], 3);

    expect(responses.map(response => response.status).sort()).toEqual([201, 201, 409]);
    expect(responses.find(response => response.status === 409)!.body.error.code).toBe("ATTENDANCE_ALREADY_EXISTS");
    const attendances = await prisma.attendance.findMany({ where: { eventId: event.id }, orderBy: [{ checkedInAt: "asc" }, { id: "asc" }] });
    expect(attendances).toHaveLength(2);
    expect(new Set(attendances.map(row => row.registrationId))).toEqual(new Set([registrationOne.id, registrationTwo.id]));
    for (const attendance of attendances) {
      const matching = await prisma.registration.findUniqueOrThrow({ where: { id: attendance.registrationId } });
      expect(attendance).toMatchObject({ eventId: event.id, participantId: matching.participantId, recordedByOrganizerId: ownerId });
      expect(matching.status).toBe(RegistrationStatus.ACTIVE);
    }
    expect(await eventSummary(event.id)).toEqual(await committedSummary(event.id));
    expect(await eventSummary(event.id)).toMatchObject({ capacity: 2, activeCount: 2, cancelledCount: 0, remainingSeats: 0, checkedInCount: 2, notCheckedInCount: 0, attendanceRate: 100 });
  }, 30000);

  it("TEST-F08-04: summary reads one committed snapshot while a Registration INSERT is uncommitted", async () => {
    setNowProvider(() => beforeStart);
    const event = await createConcurrencyEvent("snapshot", 2);
    const functionName = `f08_snapshot_gate_${run.replaceAll("-", "")}`;
    const triggerName = `${functionName}_trigger`;
    const gateTable = `${functionName}_table`;
    testTriggerNames.push({ trigger: triggerName, fn: functionName, gateTable });
    await prisma.$executeRawUnsafe(`CREATE TABLE "${gateTable}" ("id" integer PRIMARY KEY)`);
    await prisma.$executeRawUnsafe(`INSERT INTO "${gateTable}" ("id") VALUES (1)`);
    await prisma.$executeRawUnsafe(`
      CREATE FUNCTION "${functionName}"() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW."eventId" = '${event.id}' THEN
          PERFORM "id" FROM "${gateTable}" WHERE "id" = 1 FOR UPDATE;
        END IF;
        RETURN NEW;
      END;
      $$
    `);
    await prisma.$executeRawUnsafe(`CREATE TRIGGER "${triggerName}" AFTER INSERT ON "Registration" FOR EACH ROW EXECUTE FUNCTION "${functionName}"()`);

    const lockClient = new PrismaClient({ datasources: { db: { url: process.env.DATABASE_URL } } });
    let releaseGate!: () => void;
    const gate = new Promise<void>(resolve => { releaseGate = resolve; });
    let signalReady!: () => void;
    let rejectReady!: (error: unknown) => void;
    const ready = new Promise<void>((resolve, reject) => { signalReady = resolve; rejectReady = reject; });
    void ready.catch(() => undefined);
    let holderPid = 0;
    let released = false;
    const holder = lockClient.$transaction(async transaction => {
      await transaction.$queryRawUnsafe(`SELECT "id" FROM "${gateTable}" WHERE "id" = 1 FOR UPDATE`);
      const rows = await transaction.$queryRaw<Array<{ pid: number }>>`SELECT pg_backend_pid() AS pid`;
      holderPid = Number(rows[0]?.pid ?? 0);
      signalReady();
      await gate;
    }, { timeout: 20000 });
    const holderCompletion = holder.then(
      () => ({ ok: true as const }),
      error => { rejectReady(error); return { ok: false as const, error }; },
    );
    let writer: Promise<any> | undefined;
    let operationError: unknown;
    const cleanupErrors: unknown[] = [];
    const withTimeout = async <R>(promise: Promise<R>, milliseconds: number, message: string): Promise<R> => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        return await Promise.race([
          promise,
          new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error(message)), milliseconds); }),
        ]);
      } finally { if (timer) clearTimeout(timer); }
    };
    try {
      await withTimeout(ready, 5000, "F-08 gate-row lock holder was not ready");
      let writerCompleted = false;
      writer = request(app).post(`/api/v1/events/${event.id}/registrations`).set(origin).set("Cookie", participantThreeCookie).send({})
        .then(response => { writerCompleted = true; return response; });
      void writer.catch(() => undefined);
      let blocked: Array<{ pid: number; query: string; waitEventType: string | null }> = [];
      const deadline = Date.now() + 5000;
      while (!blocked.length && Date.now() < deadline) {
        blocked = await prisma.$queryRaw<Array<{ pid: number; query: string; waitEventType: string | null }>>`
          SELECT pid, query, wait_event_type AS "waitEventType"
          FROM pg_stat_activity
          WHERE datname = current_database()
            AND pid <> ${holderPid}
            AND ${holderPid} = ANY(pg_blocking_pids(pid))
            AND state = 'active'
            AND wait_event_type = 'Lock'
            AND query ILIKE '%INSERT INTO%'
            AND query ILIKE '%Registration%'
        `;
        if (!blocked.length) await new Promise(resolve => setTimeout(resolve, 15));
      }
      expect(blocked).toHaveLength(1);
      expect(blocked[0].query).toContain("Registration");
      expect(writerCompleted).toBe(false);

      const during = await eventSummary(event.id);
      expect(writerCompleted).toBe(false);
      expect(during).toEqual({
        eventId: event.id, capacity: 2, activeCount: 0, cancelledCount: 0, remainingSeats: 2,
        checkedInCount: 0, notCheckedInCount: 0, attendanceRate: null,
      });
      expect(during).toEqual(await committedSummary(event.id));

      releaseGate();
      released = true;
      const response = await withTimeout(writer, 10000, "F-08 registration API writer did not settle after releasing the gate-row lock");
      expect(response.status).toBe(201);
      const after = await eventSummary(event.id);
      expect(after).toEqual(await committedSummary(event.id));
      expect(after).toEqual({
        eventId: event.id, capacity: 2, activeCount: 1, cancelledCount: 0, remainingSeats: 1,
        checkedInCount: 0, notCheckedInCount: 1, attendanceRate: 0,
      });
    } catch (error) {
      operationError = error;
    } finally {
      if (!released) { releaseGate(); released = true; }
      if (writer) {
        try { await withTimeout(Promise.allSettled([writer]).then(() => undefined), 10000, "F-08 summary snapshot writer did not settle during cleanup"); }
        catch (error) { cleanupErrors.push(error); }
      }
      try {
        const holderResult = await withTimeout(holderCompletion, 5000, "F-08 gate-row lock holder did not settle during cleanup");
        if (!holderResult.ok && holderResult.error !== operationError) cleanupErrors.push(holderResult.error);
      } catch (error) { cleanupErrors.push(error); }
      try { await lockClient.$disconnect(); } catch (error) { cleanupErrors.push(error); }
      try { await prisma.$executeRawUnsafe(`DROP TRIGGER IF EXISTS "${triggerName}" ON "Registration"`); } catch (error) { cleanupErrors.push(error); }
      try { await prisma.$executeRawUnsafe(`DROP FUNCTION IF EXISTS "${functionName}"()`); } catch (error) { cleanupErrors.push(error); }
    }
    if (operationError && cleanupErrors.length) throw new AggregateError([operationError, ...cleanupErrors], "F-08 snapshot test failed and cleanup also reported errors");
    if (operationError) throw operationError;
    if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "F-08 snapshot test cleanup failed");
  }, 30000);
});
