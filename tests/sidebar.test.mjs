import assert from "node:assert/strict";
import test from "node:test";
import { chromium } from "playwright";

// With the app running, you can use node --test tests/sidebar.test.mjs.
test("the question and tag lists fit laptop and desktop screens", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL: process.env.BASE_URL || "http://localhost:3000" });

  for (const path of ["/", "/tags"]) {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200, path);
    const sidebar = page.locator("section").filter({ has: page.locator("h3", { hasText: "Top Questions" }) });
    await sidebar.getByText("Popular Tags", { exact: true }).waitFor({ state: "attached" });
    await page.evaluate(() => document.fonts.ready);

    for (const width of [390, 1023, 1024, 1218, 1279, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const expected = width < 1024 ? 0 : width < 1280 ? 280 : 350;
      assert.equal(await sidebar.evaluate((el) => el.offsetWidth), expected, `${path} at ${width}px`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `Overflow on ${path}`);
    }
  }
});
