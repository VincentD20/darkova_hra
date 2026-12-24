import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage();
  const url = process.env.BASE_URL || "http://localhost:" + (process.env.PORT || 3000);
  await page.goto(url);
  await page.locator(".menu").waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 568], [360, 640], [390, 844], [851, 720], [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    const fits = await page.locator(".menu").evaluate((menu) => {
      const rect = menu.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= innerHeight &&
        document.documentElement.scrollWidth <= innerWidth &&
        [...menu.querySelectorAll("button, a")].every((el) =>
          el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().height >= 36
        );
    });
    assert.ok(fits, "Menu exceeds viewport or clips text at " + width);
  }
  await page.getByText(/Rodinná hra/).click();
  await page.locator("input[name=pack]").waitFor();
  console.log("PASS menu on five screen sizes");
} finally {
  await browser.close();
}
