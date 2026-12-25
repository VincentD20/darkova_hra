import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(18000);
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto(
    (process.env.BASE_URL || "http://localhost:" + (process.env.PORT || 3000)) +
      "/pribeh",
  );
  await button("Spustit zkoušku").tap();
  await button("Přeskočit film").tap();
  await button("✧ Bára").tap();
  await button("Jít k cíli").tap();
  await button("Oslovit Báru").tap();
  await button("Tátovi do loděnice").tap();
  await button("Zpět k festivalu").tap();
  await page.reload();
  await button("Doručit vysílačku").tap();
  await button("Jít k cíli").tap();
  await button("Předat vysílačku").tap();
  await page.getByText("✓ Vysílačka · Loděnice").waitFor();
  await button("Zkouška +").tap();
  await button("Scéna 10").tap();
  await button("Zeptat se · Josef z loděnice").tap();
  await page.getByText("Josef z loděnice").waitFor();
  assert.deepEqual(errors, []);
  console.log("PASS Bára, doručení a zpráva v krizi");
} finally {
  await browser.close();
}
