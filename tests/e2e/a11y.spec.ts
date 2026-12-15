import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/", "/cases", "/cases/juniper", "/transparency", "/how-it-works", "/blog", "/blog/five-signs-that-cannot-wait", "/about", "/apply", "/donate", "/portal/clover?token=demo-portal-clover", "/admin", "/admin/applications", "/admin/cases/juniper", "/admin/settings"];

test.describe("accessibility (axe, WCAG 2.1 AA)", () => {
  for (const route of PAGES) {
    test(route, async ({ page }) => {
      await page.goto(route);
      await page.locator("h1").first().waitFor();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    });
  }

  test("keyboard users can skip to content and open the mobile menu", async ({ page, isMobile }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    // The skip link is the first tab stop on every page, ahead of the mode banner.
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
    if (isMobile) {
      const btn = page.getByRole("button", { name: "Open menu" });
      await btn.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("navigation", { name: "Mobile" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("navigation", { name: "Mobile" })).toBeHidden();
    }
  });
});
