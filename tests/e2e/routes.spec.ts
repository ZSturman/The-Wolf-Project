import { expect, test } from "@playwright/test";

const ROUTES = [
  "/", "/cases", "/cases/juniper", "/cases/moss", "/how-it-works", "/transparency",
  "/blog", "/blog/five-signs-that-cannot-wait", "/about", "/apply", "/donate",
  "/portal/clover?token=demo-portal-clover",
  "/admin", "/admin/applications", "/admin/cases", "/admin/cases/juniper", "/admin/cases/new",
  "/admin/posts", "/admin/posts/new", "/admin/settings",
];

test.describe("every route renders @smoke", () => {
  for (const route of ROUTES) {
    test(route, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("region", { name: "Demonstration notice" })).toContainText("Unofficial software demonstration");
      await expect(page.locator("h1").first()).toBeVisible();
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }
});

test("pages do not overflow horizontally", async ({ page }) => {
  // Compare with the device width: on mobile, overflowing content widens the
  // layout viewport, so window.innerWidth alone can hide the problem.
  const deviceWidth = page.viewportSize()!.width;
  for (const route of ["/", "/cases", "/cases/juniper", "/transparency", "/how-it-works", "/blog", "/about", "/apply", "/donate", "/admin", "/admin/applications", "/admin/cases", "/admin/cases/juniper", "/admin/settings"]) {
    await page.goto(route);
    await page.locator("h1").first().waitFor();
    await page.waitForLoadState("networkidle");
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, route).toBeLessThanOrEqual(deviceWidth + 1);
  }
  await page.goto("/admin/cases");
  await page.getByRole("button", { name: "Delete Otis" }).click();
  const box = await page.locator("dialog").boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(deviceWidth);
});

test("unknown pages show a helpful 404", async ({ page }) => {
  const res = await page.goto("/definitely-not-a-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("unknown case slug shows an empty state", async ({ page }) => {
  await page.goto("/cases/not-a-real-dog");
  await expect(page.getByText("Case not found")).toBeVisible();
});

test("legacy prototype routes redirect", async ({ page }) => {
  for (const [from, to] of [["/our-story", "/about"], ["/impact", "/transparency"], ["/shop", "/"], ["/join-the-pack", "/donate"]]) {
    await page.goto(from);
    expect(new URL(page.url()).pathname, from).toBe(to);
  }
});

test("primary navigation works", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  const nav = page.getByRole("navigation", { name: isMobile ? "Mobile" : "Main" });
  await nav.getByRole("link", { name: "Transparency" }).click();
  await expect(page).toHaveURL(/\/transparency$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Open books, by default");
});

test("case filters and search", async ({ page }) => {
  await page.goto("/cases");
  await page.getByRole("button", { name: /^Recovered/ }).click();
  await expect(page.getByRole("heading", { name: "Biscuit" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Juniper" })).toHaveCount(0);
  await page.getByRole("button", { name: /^All/ }).click();
  await page.getByRole("searchbox", { name: "Search cases" }).fill("zzzz");
  await expect(page.getByText("No cases match")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("heading", { name: "Juniper" })).toBeVisible();
});

test("journal category filter and RSS feed", async ({ page, request }) => {
  await page.goto("/blog");
  await page.getByRole("button", { name: "Behind the build" }).click();
  await expect(page.getByRole("link", { name: /Behind the build: a demo that can't collect anything/ })).toBeVisible();
  const feed = await request.get("/feed.xml");
  expect(feed.status()).toBe(200);
  expect(await feed.text()).toContain("<rss");
});

test("chart offers an accessible table view", async ({ page }) => {
  await page.goto("/transparency");
  await page.getByRole("button", { name: "Table" }).first().click();
  await expect(page.getByRole("table").first()).toContainText("Month");
});
