import { expect, test, type Page } from "@playwright/test";

/** Our alerts, excluding Next.js's built-in route announcer. */
const alert = (page: Page) => page.locator('[role="alert"]:not(#__next-route-announcer__)');

async function openAdminNav(page: Page, name: string) {
  await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: new RegExp(`^${name}`) }).click();
}

test.describe("end-to-end sandbox workflows", () => {
  test("apply → review → approve → family portal → admin sees update", async ({ page }) => {
    await page.goto("/apply");

    // Validation: empty step 1 is rejected with accessible errors.
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(alert(page)).toContainText("Your name is required");
    await expect(page.getByLabel(/Your name/)).toHaveAttribute("aria-invalid", "true");

    await page.getByLabel(/Your name/).fill("Synthetic Tester");
    await page.getByLabel(/^Email/).fill("not-an-email");
    await page.getByLabel(/Dog's name/).fill("Pebble");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(alert(page)).toContainText("valid email");
    await page.getByLabel(/^Email/).fill("synthetic.tester@example.com");
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 2: short description rejected.
    await page.getByLabel(/What's happening/).fill("Too short");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(alert(page)).toContainText("at least 40 characters");
    await page.getByLabel(/What's happening/).fill("Pebble swallowed a sock and the synthetic clinic recommends endoscopy today.");
    await page.getByLabel(/Treating clinic/).selectOption({ label: "Prairie Light 24-Hour Pet ER" });
    await page.getByLabel(/Estimate/).fill("2,750");
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 3: consent required.
    await page.getByRole("button", { name: "Submit application" }).click();
    await expect(alert(page)).toContainText("transparency terms");
    await page.getByLabel(/support is paid directly to the clinic/).check();
    await page.getByRole("button", { name: "Submit application" }).click();
    await expect(page.getByRole("heading", { name: "Application received for Pebble" })).toBeVisible();

    // Admin review.
    await page.getByRole("link", { name: "Review it in the demo admin" }).click();
    await page.getByRole("button", { name: /Pebble/ }).click();
    await expect(page.getByRole("heading", { name: "Pebble", level: 2 })).toBeVisible();
    await page.getByLabel(/Internal notes/).fill("Synthetic note: estimate verified.");
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.getByText(/Approved\. A draft case/)).toBeVisible();

    // The approval created a public case.
    await page.getByRole("link", { name: "Open family portal" }).click();
    await expect(page.getByRole("heading", { name: /Share an update about Pebble/ })).toBeVisible();
    await page.getByLabel(/^Update/).fill("Synthetic update: Pebble is resting comfortably.");
    await page.getByRole("button", { name: "Post update" }).click();
    await expect(page.getByText("Update posted to your demo sandbox.")).toBeVisible();
    await expect(page.getByText("Synthetic update: Pebble is resting comfortably.")).toBeVisible();

    await page.getByRole("link", { name: "View public case page" }).click();
    await expect(page.getByRole("heading", { name: "Pebble", level: 1 })).toBeVisible();

    // Persistence across reload.
    await page.goto("/admin/applications");
    await page.getByRole("button", { name: /^all \d/ }).click();
    await page.getByRole("button", { name: /Pebble/ }).click();
    await expect(page.getByText("Synthetic update: Pebble is resting comfortably.")).toBeVisible();

    // Reset returns to the seed.
    await page.getByRole("region", { name: "Demonstration notice" }).getByRole("button", { name: "Reset demo data" }).click();
    await page.getByRole("button", { name: /^all \d/ }).click();
    await expect(page.getByRole("button", { name: /Pebble/ })).toHaveCount(0);
  });

  test("invalid portal token is refused", async ({ page }) => {
    await page.goto("/portal/clover?token=wrong");
    await expect(page.getByText("This portal link isn't valid")).toBeVisible();
  });

  test("simulated gift updates case progress and dashboard", async ({ page }) => {
    await page.goto("/transparency");
    const before = await page.getByText(/^\d+ gifts$/).textContent();
    await page.goto("/cases/clover");
    await page.getByRole("link", { name: /Give to Clover/ }).click();
    await expect(page.getByLabel("Direct it to")).toHaveValue("clover");
    await page.getByLabel(/Custom amount/).fill("3");
    await page.getByRole("button", { name: /Record simulated gift/ }).click();
    await expect(alert(page)).toContainText("Minimum is $5");
    await page.getByLabel(/Custom amount/).fill("3440");
    await page.getByRole("button", { name: /Record simulated gift/ }).click();
    await expect(page.getByText("Thank you (in theory)")).toBeVisible();
    await page.getByRole("link", { name: /See Clover's case/ }).click();
    await expect(page.getByText("Funded", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("$4,300 of $4,300")).toBeVisible();
    await page.goto("/transparency");
    const after = await page.getByText(/^\d+ gifts$/).textContent();
    expect(Number.parseInt(after!)).toBe(Number.parseInt(before!) + 1);
  });

  test("admin edits a case and the public page reflects it", async ({ page }) => {
    await page.goto("/admin/cases/otis");
    await page.getByLabel(/^Summary/).fill("");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(alert(page)).toContainText("Summary is required");
    await page.getByLabel(/^Summary/).fill("Synthetic edit: Otis is now walking short distances.");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText(/^Saved\./)).toBeVisible();
    await page.goto("/cases/otis");
    await expect(page.getByText("Synthetic edit: Otis is now walking short distances.")).toBeVisible();
  });

  test("admin creates and deletes a journal post", async ({ page }) => {
    await page.goto("/admin/posts/new");
    await page.getByLabel(/^Title/).fill("Synthetic test post");
    await page.getByLabel(/^Excerpt/).fill("An excerpt for an automated test.");
    await page.getByLabel(/Body/).fill("## Hello\n\nThis post was written by an automated test.");
    await page.getByRole("button", { name: "Publish post" }).click();
    await expect(page).toHaveURL(/\/admin\/posts\/synthetic-test-post$/);
    await page.goto("/blog/synthetic-test-post");
    await expect(page.getByRole("heading", { name: "Synthetic test post", level: 1 })).toBeVisible();
    await page.goto("/admin/posts");
    await page.getByRole("button", { name: "Delete Synthetic test post" }).click();
    await page.getByRole("button", { name: "Delete post" }).click();
    await expect(page.getByText("Post deleted.")).toBeVisible();
  });

  test("cases with clinic payments cannot be deleted", async ({ page }) => {
    await page.goto("/admin/cases");
    await page.getByRole("button", { name: "Delete Biscuit" }).click();
    await page.getByRole("button", { name: "Delete case" }).click();
    await expect(alert(page)).toContainText("can't be deleted");
  });

  test("closing intake in settings pauses the application form", async ({ page }) => {
    await page.goto("/admin/settings");
    await page.getByLabel(/Accept new applications/).uncheck();
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByText("Settings saved.")).toBeVisible();
    await page.goto("/apply");
    await expect(page.getByText("Applications are paused")).toBeVisible();
  });

  test("allocation must total 100%", async ({ page }) => {
    await page.goto("/admin/settings");
    await page.getByLabel(/^Percent/).first().fill("50");
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(alert(page)).toContainText("add up to 100");
  });

  test("admin navigation", async ({ page }) => {
    await page.goto("/admin");
    await openAdminNav(page, "Journal");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Journal");
  });
});
