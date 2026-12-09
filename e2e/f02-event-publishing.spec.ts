import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { expect, test, type Page, type Route } from "@playwright/test";

const organizerLogin = process.env.E2E_ORGANIZER_LOGIN;
const organizerPassword = process.env.E2E_ORGANIZER_PASSWORD;
const participantLogin = process.env.E2E_PARTICIPANT_LOGIN;
const participantPassword = process.env.E2E_PARTICIPANT_PASSWORD;

test.beforeAll(() => {
  if (!organizerLogin || !organizerPassword || !participantLogin || !participantPassword) {
    throw new Error("Missing E2E organizer or participant credentials");
  }
});

async function login(page: Page, identifier: string, password: string) {
  await page.getByLabel("Login identifier").fill(identifier);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

async function withOwnedEvent(page: Page, prefix: string, run: (title: string) => Promise<void>, expectNoEvent = false) {
  const value = process.env.E2E_DATABASE_URL;
  if (!value) throw new Error("Missing E2E_DATABASE_URL");
  const url = new URL(value);
  if (url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" || url.port !== "5433" || url.pathname !== "/eventcheck_test" || url.searchParams.get("schema") !== "public") throw new Error("Refusing cleanup outside isolated eventcheck_test/public");
  const prisma = new PrismaClient({ datasources: { db: { url: value } } });
  const title = `${prefix} ${randomUUID()}`;
  let originalError: unknown;
  let ownerId: string | undefined;
  let observedId: string | undefined;
  const pendingRequests: Promise<void>[] = [];
  let requestFailure: unknown;
  const creationRoute = (route: Route) => {
    if (route.request().method() !== "POST") return route.continue();
    const task = (async () => {
      try {
        const response = await route.fetch({ timeout: 10_000 });
        if (response.status() === 201) {
          const body = await response.json();
          if (body?.data?.event?.title !== title || typeof body?.data?.event?.id !== "string") throw new Error("Unexpected Event creation response; fixture retained");
          observedId = body.data.event.id;
        }
        await route.fulfill({ response });
      } catch (error) {
        requestFailure = error;
        try { await route.abort(); } catch { /* Route may already be closed. */ }
      }
    })();
    pendingRequests.push(task);
    return task;
  };
  await page.route("**/api/v1/events", creationRoute);
  try {
    const identity = await prisma.$queryRaw<Array<{ db: string; schema: string }>>`SELECT current_database() AS db, current_schema() AS schema`;
    if (identity[0]?.db !== "eventcheck_test" || identity[0]?.schema !== "public") throw new Error("Unexpected cleanup database identity");
    const owners = await prisma.user.findMany({ where: { loginIdentifier: { equals: organizerLogin!, mode: "insensitive" }, role: "ORGANIZER" }, select: { id: true } });
    if (owners.length !== 1) throw new Error("Synthetic Organizer identity is not unique");
    ownerId = owners[0].id;
    await run(title);
  } catch (error) { originalError = error; throw error; }
  finally {
    try {
      await page.unroute("**/api/v1/events", creationRoute);
      await Promise.all(pendingRequests);
      if (requestFailure) throw new Error(`Event creation request completion is uncertain; fixture retained: ${String(requestFailure)}`);
      if (ownerId) {
        const events = await prisma.event.findMany({ where: { title, organizerId: ownerId }, select: { id: true, _count: { select: { registrations: true, attendances: true } } } });
        if (events.length > 1 || (observedId && (events.length !== 1 || events[0].id !== observedId))) throw new Error(`Ambiguous owned fixture ${title}; retained for investigation`);
        if (events.length === 1) {
          const event = events[0];
          if (event._count.registrations || event._count.attendances) throw new Error(`Fixture ${event.id} has associated records; retained for investigation`);
          const deleted = await prisma.event.deleteMany({ where: { id: event.id, title, organizerId: ownerId, registrations: { none: {} }, attendances: { none: {} } } });
          if (deleted.count !== 1 || await prisma.event.count({ where: { id: event.id } })) throw new Error(`Fixture ${event.id} cleanup could not be verified`);
          console.log(`F02 fixture removed: ${event.id}`);
          if (expectNoEvent) throw new Error(`Invalid submission unexpectedly persisted Event ${event.id}`);
        }
      }
    } catch (error) {
      if (originalError) console.error("F02 fixture cleanup also failed:", error);
      else throw error;
    } finally {
      try { await prisma.$disconnect(); }
      catch (error) { if (originalError) console.error("F02 database disconnect also failed:", error); else throw error; }
    }
  }
}

test("TEST-F02-01/02/14: Organizer publishes an event and sees it after reload", async ({ page }) => {
  await withOwnedEvent(page, "Playwright University Event", async (title) => {

  await page.goto("/");
  await login(page, organizerLogin!, organizerPassword!);
  await expect(page.getByText("Welcome, Demo Organizer")).toBeVisible();
  await expect(page.getByRole("form", { name: "Create and publish event" })).toBeVisible();

  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Description", { exact: true }).fill("A Playwright persistence check.");
  await page.getByLabel("Location", { exact: true }).fill("Engineering Building 1");
  await page.locator("#event-start").fill("2026-11-20T09:00");
  await page.locator("#event-end").fill("2026-11-20T12:00");
  await page.getByLabel("Capacity (positive integer)", { exact: true }).fill("25");
  await page.getByRole("button", { name: "Publish event" }).click();

  const formStatus = page.locator('form[aria-label="Create and publish event"] [role="status"]');
  await expect(formStatus).toHaveText(/Event published\. Event ID: .+/);
  await page.getByRole("tab", { name: "My Events" }).click();
  await expect(page.getByRole("heading", { name: title, level: 3 })).toBeVisible();

  const eventCard = page.locator(".event-card").filter({ hasText: title });
  await expect(eventCard).toHaveCount(1);
  await expect(eventCard.getByText("Published", { exact: true })).toBeVisible();
  await eventCard.getByRole("button", { name: "View details" }).click();
  const detail = page.getByRole("region", { name: "Event details" });
  await expect(detail).toBeVisible();
  const detailForm = detail.getByRole("form", { name: "Event details" });
  await expect(detailForm.getByLabel("Title", { exact: true })).toHaveValue(title);
  await expect(detailForm.locator("#detail-description")).toHaveValue("A Playwright persistence check.");
  await expect(detailForm.getByLabel("Location", { exact: true })).toHaveValue("Engineering Building 1");
  await expect(detailForm.getByLabel(/Start date and time/)).toHaveValue("20 Nov 2026, 09:00");
  await expect(detailForm.getByLabel(/End date and time/)).toHaveValue("20 Nov 2026, 12:00");
  await expect(detailForm.getByLabel("Capacity", { exact: true })).toHaveValue("25");
  await expect(detailForm.getByLabel("Publication state", { exact: true })).toHaveValue("PUBLISHED");
  await expect(detailForm.getByLabel("Event ID", { exact: true })).toHaveAttribute("readonly", "");
  await page.getByRole("button", { name: "Back to Your events" }).click();
  await expect(page.getByRole("heading", { name: "My Events" })).toBeVisible();
  await page.getByRole("tab", { name: "Create Event" }).click();
  await expect(page.getByRole("form", { name: "Create and publish event" })).toBeVisible();

  await page.reload();
  await page.getByRole("tab", { name: "My Events" }).click();
  await expect(page.getByRole("heading", { name: title, level: 3 })).toBeVisible();
  await expect(eventCard.getByText("Engineering Building 1", { exact: true })).toBeVisible();
  });
});

test("TEST-F02-03/05/14: required fields and invalid capacity show safe feedback", async ({ page }) => {
  await withOwnedEvent(page, "Playwright invalid event", async (title) => {
  await page.goto("/");
  await login(page, organizerLogin!, organizerPassword!);
  const form = page.getByRole("form", { name: "Create and publish event" });
  await expect(form).toBeVisible();

  const requiredFields = [
    page.getByLabel("Title", { exact: true }),
    page.getByLabel("Description", { exact: true }),
    page.getByLabel("Location", { exact: true }),
    page.locator("#event-start"),
    page.locator("#event-end"),
    page.getByLabel("Capacity (positive integer)", { exact: true }),
  ];
  for (const field of requiredFields) await expect(field).toHaveAttribute("required", "");

  await page.getByRole("button", { name: "Publish event" }).click();
  await expect(page.getByLabel("Title", { exact: true })).toBeFocused();
  expect(await page.getByLabel("Title", { exact: true }).evaluate((element) => !(element as HTMLInputElement).validity.valid)).toBe(true);

  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Description", { exact: true }).fill("Invalid capacity should not persist.");
  await page.getByLabel("Location", { exact: true }).fill("Engineering Building 1");
  await page.locator("#event-start").fill("2026-11-20T09:00");
  await page.locator("#event-end").fill("2026-11-20T12:00");
  await page.getByLabel("Capacity (positive integer)", { exact: true }).fill("0");
  await form.evaluate((element) => { (element as HTMLFormElement).noValidate = true; });
  await page.getByRole("button", { name: "Publish event" }).click();

  await expect(page.locator("#event-capacity-error")).toHaveText("capacity must be a positive integer");
  await expect(page.getByRole("heading", { name: title, level: 3 })).not.toBeVisible();
  }, true);
});

test("TEST-F02-01/14: Organizer event form follows keyboard focus order", async ({ page }) => {
  await page.goto("/");
  await login(page, organizerLogin!, organizerPassword!);

  const title = page.getByLabel("Title", { exact: true });
  const description = page.getByLabel("Description", { exact: true });
  const location = page.getByLabel("Location", { exact: true });
  const start = page.locator("#event-start");
  const end = page.locator("#event-end");
  const capacity = page.getByLabel("Capacity (positive integer)", { exact: true });
  const publish = page.getByRole("button", { name: "Publish event" });

  await title.focus();
  const controls = [
    ["title", title],
    ["description", description],
    ["location", location],
    ["start", start],
    ["end", end],
    ["capacity", capacity],
    ["publish", publish],
  ] as const;
  const reached = new Set<string>();

  for (let tab = 0; tab < 20 && reached.size < controls.length; tab += 1) {
    for (const [name, control] of controls) {
      if (await control.evaluate((element) => element === document.activeElement)) reached.add(name);
    }
    if (reached.size === controls.length) break;
    await page.keyboard.press("Tab");
  }

  expect([...reached].sort()).toEqual(controls.map(([name]) => name).sort());
  await expect(publish).toBeFocused();
  await expect(publish.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none");
});

test("TEST-F02-06/14: Participant does not receive Organizer event controls", async ({ page }) => {
  await page.goto("/");
  await login(page, participantLogin!, participantPassword!);

  await expect(page.getByText("Welcome, Demo Participant")).toBeVisible();
  await expect(page.getByText("PARTICIPANT", { exact: true })).toBeVisible();
  await expect(page.getByRole("form", { name: "Create and publish event" })).not.toBeVisible();
  await expect(page.getByRole("button", { name: "Publish event" })).not.toBeVisible();
  await expect(page.getByRole("region", { name: "Discover published events" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "My Registrations" })).toBeVisible();
});

test("TEST-F02-06/14: expired Organizer event session returns safely to login", async ({ page }) => {
  await page.goto("/");
  await login(page, organizerLogin!, organizerPassword!);
  await expect(page.getByText("Welcome, Demo Organizer")).toBeVisible();

  await page.route("**/api/v1/organizer/events", async (route) => {
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "SESSION_EXPIRED", message: "Session expired" } }),
    });
  });
  await page.reload();

  await expect(page.getByRole("form", { name: "Login" })).toBeVisible();
  await expect(page.getByText("Welcome, Demo Organizer")).not.toBeVisible();
  await expect(page.locator('.login-card > [role="status"]')).toHaveText("Session expired; sign in again");
});
