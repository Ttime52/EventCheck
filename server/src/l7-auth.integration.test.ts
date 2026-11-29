import request from "supertest";
import { randomUUID, randomBytes } from "node:crypto";
import { beforeAll, afterAll, beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { Role, PublicationState } from "@prisma/client";
import { app } from "./app.js";
import { prisma, SESSION_COOKIE } from "./auth.js";
import { hashPassword } from "./security.js";
import { isIsolatedTestDatabase } from "./test-database.js";

const t0 = Date.parse("2099-11-29T03:00:00.000Z");
const minute = 60_000;
const absoluteLifetime = 8 * 60 * minute;
const origin = { Origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" };
const run = randomUUID();
const password = randomBytes(24).toString("hex");
const users: { id: string; loginIdentifier: string; role: Role }[] = [];
const events: string[] = [];
const at = (time: number) => vi.setSystemTime(new Date(time));
const cookie = (id: string) => `${SESSION_COOKIE}=${id}`;

async function session(user = users[0], time = t0) {
  return prisma.session.create({ data: { id: randomUUID(), userId: user.id,
    createdAt: new Date(time), lastActivityAt: new Date(time), absoluteExpiry: new Date(time + absoluteLifetime) } });
}
async function login(user: typeof users[number], time: number) {
  at(time);
  const result = await request(app).post("/api/v1/auth/login").set(origin).send({ loginIdentifier: user.loginIdentifier, password });
  expect(result.status).toBe(200);
  const headers = [result.headers["set-cookie"]].flat() as string[];
  const value = headers.find(value => value.startsWith(`${SESSION_COOKIE}=`));
  if (!value) throw new Error("Session cookie missing");
  const id = value.split(";")[0].slice(SESSION_COOKIE.length + 1);
  const row = await prisma.session.findUniqueOrThrow({ where: { id } });
  expect(row.absoluteExpiry.getTime()).toBe(time + absoluteLifetime);
  // PostgreSQL defaults use its own clock. Align fixture activity/creation, not expiry or production code.
  return prisma.session.update({ where: { id }, data: { createdAt: new Date(time), lastActivityAt: new Date(time) } });
}
async function scene(ongoing = false) {
  const event = await prisma.event.create({ data: { organizerId: users[1].id, title: `L7-03 ${run} ${randomUUID()}`,
    description: "Synthetic isolated auth regression", location: "Test Hall", capacity: 5,
    publicationState: PublicationState.PUBLISHED, startAt: new Date(t0 + (ongoing ? -60 : 60) * minute), endAt: new Date(t0 + 120 * minute) } });
  events.push(event.id);
  const registration = await prisma.registration.create({ data: { eventId: event.id, participantId: users[0].id, status: "ACTIVE" } });
  return { event, registration };
}
async function snapshot(eventId: string) {
  return {
    event: await prisma.event.findUniqueOrThrow({ where: { id: eventId } }),
    registrations: await prisma.registration.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
    attendance: await prisma.attendance.findMany({ where: { eventId }, orderBy: { id: "asc" } }),
  };
}
async function denied(result: request.Response, original: Awaited<ReturnType<typeof session>>, time: number) {
  expect(result.status).toBe(401); // First RED assertion: never derive the policy from production IDLE_MS.
  expect(result.body).toEqual({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
  expect([result.headers["set-cookie"]].flat().some(value => /^eventcheck_session=;.*Max-Age=0/.test(String(value)))).toBe(true);
  const stored = await prisma.session.findUniqueOrThrow({ where: { id: original.id } });
  expect(stored.invalidatedAt?.getTime()).toBe(time);
  expect(stored.lastActivityAt).toEqual(original.lastActivityAt);
  expect(stored.absoluteExpiry).toEqual(original.absoluteExpiry);
}

describe.skipIf(!isIsolatedTestDatabase())("Lab 7 approved prospective session policy — isolated PostgreSQL", () => {
  beforeAll(async () => {
    if (!isIsolatedTestDatabase()) throw new Error("Only 127.0.0.1:5433/eventcheck_test?schema=public is allowed");
    const [identity] = await prisma.$queryRaw<{ database: string; schema: string }[]>`SELECT current_database() AS database, current_schema() AS schema`;
    if (identity.database !== "eventcheck_test" || identity.schema !== "public") throw new Error("Database identity mismatch");
    const passwordHash = await hashPassword(password);
    for (const [label, role] of [["participant", Role.PARTICIPANT], ["owner", Role.ORGANIZER], ["other-owner", Role.ORGANIZER], ["eligible", Role.PARTICIPANT]] as const) {
      users.push(await prisma.user.create({ data: { loginIdentifier: `l7-${label}-${run}@example.test`, displayName: `L7 ${label}`, role, passwordHash } }));
    }
  });
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); at(t0); });
  afterEach(() => { vi.useRealTimers(); });
  afterAll(async () => {
    vi.useRealTimers();
    const errors: unknown[] = [];
    const clean = async (operation: () => Promise<unknown>) => { try { await operation(); } catch (error) { errors.push(error); } };
    try {
      if (events.length) {
        await clean(() => prisma.attendance.deleteMany({ where: { eventId: { in: events } } }));
        await clean(() => prisma.registration.deleteMany({ where: { eventId: { in: events } } }));
        await clean(() => prisma.event.deleteMany({ where: { id: { in: events } } }));
      }
      if (users.length) {
        await clean(() => prisma.session.deleteMany({ where: { userId: { in: users.map(user => user.id) } } }));
        await clean(() => prisma.user.deleteMany({ where: { id: { in: users.map(user => user.id) } } }));
      }
    } finally { await clean(() => prisma.$disconnect()); }
    if (errors.length) throw new Error(`L7 run-owned fixture cleanup failed (${errors.length} operations)`);
  });

  it("TEST-L7-01-01: both roles authenticate at 14m59.999s and refresh persisted activity", async () => {
    for (const user of users.slice(0, 2)) {
      const s = await session(user); at(t0 + 15 * minute - 1);
      expect((await request(app).get("/api/v1/me").set("Cookie", cookie(s.id))).status).toBe(200);
      const stored = await prisma.session.findUniqueOrThrow({ where: { id: s.id } });
      expect(stored.lastActivityAt.getTime()).toBe(t0 + 15 * minute - 1);
      expect(stored.absoluteExpiry.getTime()).toBe(t0 + absoluteLifetime);
    }
  });

  it.each([0, 1])("TEST-L7-01-02: exact literal 15-minute cutoff rejects role fixture %i", async index => {
    const s = await session(users[index]); const now = t0 + 15 * minute; at(now);
    await denied(await request(app).get("/api/v1/me").set("Cookie", cookie(s.id)), s, now);
  });

  it("TEST-L7-01-03: 15m00.001s rejects an otherwise eligible registration without writes", async () => {
    const { event } = await scene();
    // A second Participant with no ACTIVE registration is genuinely eligible.
    const participant = users[3];
    const s = await session(participant); const before = await snapshot(event.id); const now = t0 + 15 * minute + 1; at(now);
    const result = await request(app).post(`/api/v1/events/${event.id}/registrations`).set(origin).set("Cookie", cookie(s.id)).send({});
    await denied(result, s, now);
    expect(await snapshot(event.id)).toEqual(before);
  });

  it("TEST-L7-01-04: real login and activity at 14m/28m refresh only the idle timestamp", async () => {
    for (const user of users.slice(0, 2)) {
      const s = await login(user, t0);
      for (const elapsed of [14, 28]) {
        at(t0 + elapsed * minute);
        expect((await request(app).get("/api/v1/me").set("Cookie", cookie(s.id))).status).toBe(200);
        const stored = await prisma.session.findUniqueOrThrow({ where: { id: s.id } });
        expect(stored.lastActivityAt.getTime()).toBe(t0 + elapsed * minute);
        expect(stored.absoluteExpiry.getTime()).toBe(t0 + absoluteLifetime);
      }
    }
  });

  it("TEST-L7-01-05: exact 8-hour absolute expiry wins over recent activity; fresh login works", async () => {
    for (const user of users.slice(0, 2)) {
      const s = await login(user, t0);
      const recent = await prisma.session.update({ where: { id: s.id }, data: { lastActivityAt: new Date(t0 + absoluteLifetime - minute) } });
      const now = t0 + absoluteLifetime; at(now);
      await denied(await request(app).get("/api/v1/me").set("Cookie", cookie(s.id)), recent, now);
      const fresh = await login(user, now); expect(fresh.id).not.toBe(s.id);
      expect((await request(app).get("/api/v1/me").set("Cookie", cookie(fresh.id))).status).toBe(200);
    }
  });

  it("TEST-L7-01-06: public reads, both roles and owner restrictions preserve authorization", async () => {
    const { event } = await scene(); const before = await snapshot(event.id);
    const participant = await session(users[0]); const owner = await session(users[1]); const other = await session(users[2]); at(t0 + minute);
    expect((await request(app).get("/api/v1/events")).status).toBe(200);
    expect((await request(app).get(`/api/v1/events/${event.id}`).set("Cookie", cookie(participant.id))).status).toBe(200);
    expect((await prisma.session.findUniqueOrThrow({ where: { id: participant.id } })).lastActivityAt).toEqual(participant.lastActivityAt);
    const wrongRole = await request(app).post("/api/v1/events").set(origin).set("Cookie", cookie(participant.id)).send({});
    expect(wrongRole.status).toBe(403); expect(wrongRole.body.error.code).toBe("FORBIDDEN");
    const wrongParticipant = await request(app).get("/api/v1/me/registrations").set("Cookie", cookie(owner.id));
    expect(wrongParticipant.status).toBe(403); expect(wrongParticipant.body.error.code).toBe("FORBIDDEN");
    const concealed = await request(app).get(`/api/v1/organizer/events/${event.id}/registrations`).set("Cookie", cookie(other.id));
    expect(concealed.status).toBe(404); expect(concealed.body).not.toHaveProperty("data");
    expect((await request(app).get(`/api/v1/organizer/events/${event.id}/registrations`).set("Cookie", cookie(owner.id))).status).toBe(200);
    expect((await request(app).get("/api/v1/me/registrations").set("Cookie", cookie(participant.id))).status).toBe(200);
    expect(await snapshot(event.id)).toEqual(before);
  });

  it("TEST-L7-01-07: logout invalidates, clears cookie and rejects old-cookie replay", async () => {
    for (const user of users.slice(0, 2)) {
      const s = await login(user, t0); at(t0 + minute);
      const result = await request(app).post("/api/v1/auth/logout").set(origin).set("Cookie", cookie(s.id));
      expect(result.status).toBe(204);
      expect(String(result.headers["set-cookie"])).toMatch(/eventcheck_session=;.*Max-Age=0/);
      expect((await prisma.session.findUniqueOrThrow({ where: { id: s.id } })).invalidatedAt?.getTime()).toBe(t0 + minute);
      for (const route of ["/api/v1/me", user.role === Role.PARTICIPANT ? "/api/v1/me/registrations" : "/api/v1/organizer/events"]) {
        const replay = await request(app).get(route).set("Cookie", cookie(s.id));
        expect(replay.status).toBe(401); expect(replay.body.error.code).toBe("UNAUTHENTICATED"); expect(replay.body).not.toHaveProperty("data");
      }
    }
  });

  it.each(["registration", "cancellation", "attendance", "summary"] as const)("TEST-L7-01-08: exact cutoff protects %s with independent valid-route controls", async route => {
    async function invoke(time: number) {
      const fixture = await scene(route === "attendance");
      const user = route === "registration" ? users[3] : route === "cancellation" ? users[0] : users[1];
      // Each execution has separate scene/session: control requests cannot refresh or invalidate the RED fixture.
      if (!user) throw new Error("Eligible Participant fixture was not prepared");
      const s = await session(user); const before = await snapshot(fixture.event.id); at(time);
      let result: request.Response;
      if (route === "summary") result = await request(app).get(`/api/v1/organizer/events/${fixture.event.id}/summary`).set("Cookie", cookie(s.id));
      else if (route === "attendance") result = await request(app).post(`/api/v1/organizer/registrations/${fixture.registration.id}/attendance`).set(origin).set("Cookie", cookie(s.id)).send({ eventId: fixture.event.id });
      else if (route === "cancellation") result = await request(app).post(`/api/v1/me/registrations/${fixture.registration.id}/cancel`).set(origin).set("Cookie", cookie(s.id)).send({});
      else result = await request(app).post(`/api/v1/events/${fixture.event.id}/registrations`).set(origin).set("Cookie", cookie(s.id)).send({});
      return { result, s, before, eventId: fixture.event.id };
    }
    const control = await invoke(t0 + 15 * minute - 1);
    expect(control.result.status).toBe(route === "registration" || route === "attendance" ? 201 : 200);
    const now = t0 + 15 * minute; const expired = await invoke(now);
    await denied(expired.result, expired.s, now);
    expect(await snapshot(expired.eventId)).toEqual(expired.before);
  });
});
