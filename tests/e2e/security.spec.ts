import { expect, test } from "@playwright/test";

const WRITES: [string, string][] = [
  ["POST", "/api/applications"],
  ["POST", "/api/portal/clover"],
  ["POST", "/api/admin"],
  ["PUT", "/api/admin"],
  ["DELETE", "/api/admin"],
  // Endpoints from the previous prototype must stay gone / blocked.
  ["POST", "/api/subscribe"],
  ["POST", "/api/applications/upload"],
  ["POST", "/api/upload"],
  ["POST", "/api/seed"],
  ["PUT", "/api/singletons/siteSettings"],
];

test.describe("demo isolation @smoke", () => {
  test("every API write is rejected with 403", async ({ request }) => {
    for (const [method, url] of WRITES) {
      const res = await request.fetch(url, {
        method,
        data: { contactName: "Synthetic", contactEmail: "synthetic@example.com" },
      });
      expect(res.status(), `${method} ${url}`).toBe(403);
    }
  });

  test("private admin data is not exposed", async ({ request }) => {
    const res = await request.get("/api/admin");
    expect(res.status()).toBe(404);
    const portal = await request.get("/api/portal/clover?token=demo-portal-clover");
    expect(portal.status()).toBe(404);
  });

  test("health endpoint reports demo mode", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(await res.json()).toMatchObject({ ok: true, mode: "demo", writesEnabled: false });
  });

  test("security and noindex headers are set", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-robots-tag"]).toContain("noindex");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["x-powered-by"]).toBeUndefined();
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("Disallow: /");
  });

  test("submitting forms makes no network writes", async ({ page }) => {
    const writes: string[] = [];
    page.on("request", (r) => {
      if (!["GET", "HEAD"].includes(r.method())) writes.push(`${r.method()} ${r.url()}`);
    });
    await page.goto("/apply");
    await page.getByRole("button", { name: "Fill with sample data" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Submit application" }).click();
    await expect(page.getByText(/Application received for Maple/)).toBeVisible();
    await page.goto("/donate");
    await page.getByRole("button", { name: /Record simulated gift/ }).click();
    await expect(page.getByText("Thank you (in theory)")).toBeVisible();
    expect(writes).toEqual([]);
  });

  test("sample data is labelled and the demo never claims to be the official site", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("When treatment exists");
    await expect(page.getByRole("img", { name: /Wolf, a husky/ })).toBeVisible();
    await page.goto("/cases");
    await expect(page.getByText("Sample", { exact: true }).first()).toBeVisible();
    await page.goto("/cases/juniper");
    await expect(page.getByText("Sample case", { exact: true })).toBeVisible();
    await page.goto("/transparency");
    await expect(page.getByText("Sample figures")).toBeVisible();
    await page.goto("/apply");
    await expect(page.getByText(/This is a demonstration/)).toBeVisible();
    for (const route of ["/", "/about", "/cases", "/transparency", "/blog"]) {
      await page.goto(route);
      const html = (await page.content()).toLowerCase();
      expect(html.includes("tallgrass"), route).toBe(false);
      // Canonical/OG URLs must point at the demo deployment, not the official domain.
      expect(html.includes('content="https://yourdogcanstay.com'), route).toBe(false);
    }
  });
});
