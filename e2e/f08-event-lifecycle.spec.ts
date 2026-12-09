import { randomBytes, randomUUID, scrypt as nodeScrypt } from "node:crypto";
import { promisify } from "node:util";
import { PrismaClient, Role } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";

const organizerLogin = process.env.E2E_ORGANIZER_LOGIN!;
const organizerPassword = process.env.E2E_ORGANIZER_PASSWORD!;
const participantLogin = process.env.E2E_PARTICIPANT_LOGIN!;
const participantPassword = process.env.E2E_PARTICIPANT_PASSWORD!;
const scrypt = promisify(nodeScrypt);

function databaseUrl() {
  const value = process.env.E2E_DATABASE_URL;
  if (!value) throw new Error("Missing E2E_DATABASE_URL");
  const url = new URL(value);
  if (url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" || url.port !== "5433" || url.pathname !== "/eventcheck_test" || url.searchParams.get("schema") !== "public") {
    throw new Error("Refusing access outside isolated eventcheck_test/public");
  }
  return value;
}

async function login(page: Page, identifier: string, password: string) {
  await page.getByLabel("Login identifier").fill(identifier);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

async function openSummary(page: Page, title: string) {
  await page.getByRole("tab", { name: "My Events" }).click();
  await page.locator(".event-card").filter({ has: page.getByRole("heading", { name: title, exact: true }) }).getByRole("button", { name: "View details" }).click();
  await page.getByRole("button", { name: "View registrations" }).click();
  await expect(page.getByRole("region", { name: "Registration and attendance summary" })).toBeVisible();
}

async function verifySummary(page: Page, eventId: string, expected: { capacity: number; activeCount: number; cancelledCount: number; checkedInCount: number }) {
  const summary = page.getByRole("region", { name: "Registration and attendance summary" });
  const values = {
    capacity: expected.capacity,
    activeCount: expected.activeCount,
    cancelledCount: expected.cancelledCount,
    remainingSeats: expected.capacity - expected.activeCount,
    checkedInCount: expected.checkedInCount,
    notCheckedInCount: expected.activeCount - expected.checkedInCount,
    attendanceRate: expected.activeCount ? Math.round(expected.checkedInCount / expected.activeCount * 1000) / 10 : null,
  };
  const responsePromise = page.waitForResponse(response => new URL(response.url()).pathname === `/api/v1/organizer/events/${eventId}/summary` && response.status() === 200);
  await summary.getByRole("button", { name: "Refresh summary" }).click();
  const api = (await (await responsePromise).json()).data.summary;
  expect(api).toEqual({ eventId, ...values });
  const labels: Record<string, string> = { capacity: "Capacity", activeCount: "Active registrations", cancelledCount: "Cancelled registrations", remainingSeats: "Remaining seats", checkedInCount: "Checked in", notCheckedInCount: "Not checked in", attendanceRate: "Attendance rate" };
  for (const [key, label] of Object.entries(labels)) {
    const value = values[key as keyof typeof values];
    await expect(summary.getByText(label, { exact: true }).locator("..").locator("strong")).toHaveText(key === "attendanceRate" ? (value === null ? "N/A" : `${value.toFixed(1)}%`) : String(value));
  }
  const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
  try {
    const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    const rows = await prisma.registration.findMany({ where: { eventId }, include: { attendance: true } });
    expect(event.capacity).toBe(values.capacity);
    expect(rows.filter(row => row.status === "ACTIVE")).toHaveLength(values.activeCount);
    expect(rows.filter(row => row.status === "CANCELLED")).toHaveLength(values.cancelledCount);
    expect(rows.filter(row => row.status === "ACTIVE" && row.attendance !== null)).toHaveLength(values.checkedInCount);
  } finally { await prisma.$disconnect(); }
}

test("TEST-F08-07: browser lifecycle reconciles UI, API, and committed rows", async ({ page, browser }) => {
  test.setTimeout(90_000);
  const title = `F08 lifecycle ${randomUUID()}`;
  const date = new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10);
  let eventId: string | undefined;
  let otherOrganizerId: string | undefined;
  let finalOrganizerSessionId: string | undefined;
  let testFailure: unknown;
  try {
    await page.goto("/");
    await login(page, organizerLogin, organizerPassword);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Description", { exact: true }).fill("Lifecycle summary verification");
    await page.getByLabel("Location", { exact: true }).fill("Test Hall");
    await page.locator("#event-start").fill(`${date}T09:00`);
    await page.locator("#event-end").fill(`${date}T12:00`);
    await page.getByLabel("Capacity (positive integer)", { exact: true }).fill("2");
    const published = page.waitForResponse(response => new URL(response.url()).pathname === "/api/v1/events" && response.request().method() === "POST");
    await page.getByRole("button", { name: "Publish event" }).click();
    const publishResponse = await published;
    expect(publishResponse.status()).toBe(201);
    eventId = (await publishResponse.json()).data.event.id;
    await openSummary(page, title);
    await verifySummary(page, eventId!, { capacity: 2, activeCount: 0, cancelledCount: 0, checkedInCount: 0 });

    await page.getByRole("button", { name: "Log out" }).click();
    await login(page, participantLogin, participantPassword);
    await page.getByRole("tab", { name: "Discover Events" }).click();
    const card = page.locator(".event-card").filter({ hasText: title });
    await expect(card).toBeVisible();
    await card.getByRole("button", { name: "View details" }).click();
    await page.getByRole("region", { name: "Public event details" }).getByRole("button", { name: "Register" }).click();
    await expect(page.getByRole("region", { name: "Discover published events" }).getByRole("status")).toContainText("Registration confirmed");
    await page.getByRole("button", { name: "View My Registrations" }).click();
    const registrations = page.getByRole("region", { name: "My Registrations" });
    const activeCard = registrations.locator(".event-card").filter({ hasText: title });
    await expect(activeCard).toContainText("ACTIVE");
    await page.getByRole("button", { name: "Log out" }).click();
    await login(page, organizerLogin, organizerPassword);
    await openSummary(page, title);
    await verifySummary(page, eventId!, { capacity: 2, activeCount: 1, cancelledCount: 0, checkedInCount: 0 });
    await page.getByRole("button", { name: "Log out" }).click();
    await login(page, participantLogin, participantPassword);
    await page.getByRole("tab", { name: "My Registrations" }).click();
    page.once("dialog", dialog => { void dialog.accept(); });
    await activeCard.getByRole("button", { name: `Cancel registration for ${title}` }).click();
    await expect(activeCard).toContainText("CANCELLED");
    await page.getByRole("button", { name: "Log out" }).click();
    await login(page, organizerLogin, organizerPassword);
    await openSummary(page, title);
    await verifySummary(page, eventId!, { capacity: 2, activeCount: 0, cancelledCount: 1, checkedInCount: 0 });
    await page.getByRole("button", { name: "Log out" }).click();
    await login(page, participantLogin, participantPassword);
    await page.getByRole("tab", { name: "Discover Events" }).click();
    await card.getByRole("button", { name: "View details" }).click();
    await page.getByRole("region", { name: "Public event details" }).getByRole("button", { name: "Register again" }).click();
    await expect(page.getByRole("region", { name: "Discover published events" }).getByRole("status")).toContainText("Registration confirmed");

    await page.getByRole("button", { name: "Log out" }).click();
    await login(page, organizerLogin, organizerPassword);
    finalOrganizerSessionId = (await page.context().cookies()).find(cookie => cookie.name === "eventcheck_session")?.value;
    await openSummary(page, title);
    await verifySummary(page, eventId!, { capacity: 2, activeCount: 1, cancelledCount: 1, checkedInCount: 0 });
    const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
    try {
      await prisma.event.update({ where: { id: eventId! }, data: { startAt: new Date(Date.now() - 60_000), endAt: new Date(Date.now() + 3_600_000) } });
    } finally { await prisma.$disconnect(); }
    await page.reload();
    await openSummary(page, title);
    const eligible = page.getByRole("list", { name: "Active Registrations" });
    await expect(eligible.getByRole("button", { name: "Check in participant" })).toHaveCount(1);
    await eligible.getByRole("button", { name: "Check in participant" }).click();
    await expect(page.getByText("Attendance recorded.")).toBeVisible();
    await verifySummary(page, eventId!, { capacity: 2, activeCount: 1, cancelledCount: 1, checkedInCount: 1 });
    await page.reload();
    await openSummary(page, title);
    await verifySummary(page, eventId!, { capacity: 2, activeCount: 1, cancelledCount: 1, checkedInCount: 1 });
    const password = `f08-nonowner-${randomUUID()}`;
    const salt = randomBytes(16);
    const hash = await scrypt(password, salt, 64) as Buffer;
    const otherLogin = `f08-nonowner-${randomUUID()}@example.test`;
    const otherPrisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
    try {
      const user = await otherPrisma.user.create({ data: { loginIdentifier: otherLogin, displayName: "F08 Non-owner", role: Role.ORGANIZER, passwordHash: `scrypt$${salt.toString("hex")}$${hash.toString("hex")}` } });
      otherOrganizerId = user.id;
    } finally { await otherPrisma.$disconnect(); }
    const otherContext = await browser.newContext();
    try {
      const otherPage = await otherContext.newPage();
      await otherPage.goto("/");
      await login(otherPage, otherLogin, password);
      await otherPage.getByRole("tab", { name: "My Events" }).click();
      await expect(otherPage.locator(".event-card").filter({ hasText: title })).toHaveCount(0);
      const denial = await otherPage.request.get(`/api/v1/organizer/events/${eventId}/summary`);
      expect(denial.status()).toBe(404);
      expect(await denial.json()).toEqual({ error: { code: "EVENT_NOT_FOUND", message: expect.any(String) } });
      await otherPage.getByRole("button", { name: "Log out" }).click();
      await expect(otherPage.getByRole("form", { name: "Login" })).toBeVisible();
    } finally { await otherContext.close(); }
  } catch (error) {
    testFailure = error;
    throw error;
  } finally {
    const cleanupErrors: Error[] = [];
    const attempt = async (label: string, action: () => Promise<unknown>) => {
      try { await action(); }
      catch (error) { cleanupErrors.push(new Error(`${label}: ${String(error)}`, { cause: error })); }
    };
    const withPrisma = async (action: (prisma: PrismaClient) => Promise<unknown>) => {
      const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl() } } });
      try { await action(prisma); } finally { await prisma.$disconnect(); }
    };
    await attempt("browser logout", async () => {
      if (await page.getByRole("button", { name: "Log out" }).isVisible()) {
        await page.getByRole("button", { name: "Log out" }).click();
        await expect(page.getByRole("form", { name: "Login" })).toBeVisible();
      }
    });
    if (finalOrganizerSessionId) await attempt("final Organizer session invalidation", () => withPrisma(prisma => prisma.session.updateMany({ where: { id: finalOrganizerSessionId, invalidatedAt: null }, data: { invalidatedAt: new Date() } })));
    if (eventId) {
      await attempt("attendance cleanup", () => withPrisma(prisma => prisma.attendance.deleteMany({ where: { eventId } })));
      await attempt("registration cleanup", () => withPrisma(prisma => prisma.registration.deleteMany({ where: { eventId } })));
      await attempt("event cleanup", () => withPrisma(prisma => prisma.event.deleteMany({ where: { id: eventId } })));
    }
    if (otherOrganizerId) {
      await attempt("non-owner session cleanup", () => withPrisma(prisma => prisma.session.deleteMany({ where: { userId: otherOrganizerId } })));
      await attempt("non-owner account cleanup", () => withPrisma(prisma => prisma.user.delete({ where: { id: otherOrganizerId } })));
    }
    if (cleanupErrors.length && testFailure) console.error("Cleanup failures after test failure:", cleanupErrors);
    else if (cleanupErrors.length) throw new AggregateError(cleanupErrors, "F-08 fixture cleanup failed");
  }
});
