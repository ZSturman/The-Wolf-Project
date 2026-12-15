// Usage: node scripts/capture-screenshots.mjs <baseUrl> <outDir> [route ...]
// Captures desktop (1440x900) and mobile (390x844) screenshots of each route.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const [baseUrl, outDir, ...routes] = process.argv.slice(2);
if (!baseUrl || !outDir) {
  console.error("Usage: node scripts/capture-screenshots.mjs <baseUrl> <outDir> [route ...]");
  process.exit(1);
}
const targets = routes.length ? routes : ["/"];
const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
for (const [label, viewport] of Object.entries(viewports)) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: label === "mobile" ? 2 : 1, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const route of targets) {
    await page.goto(new URL(route, baseUrl).toString(), { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const name = (route === "/" ? "home" : route.replace(/^\//, "").replace(/[/?=&]+/g, "-")) + `-${label}.png`;
    await page.screenshot({ path: join(outDir, name), fullPage: false });
    console.log("saved", join(outDir, name));
  }
  await context.close();
}
await browser.close();
