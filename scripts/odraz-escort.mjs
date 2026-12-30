import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" });
try {
  const p = await browser.newPage({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(12500);
  const click = async (text) => {
    await p.getByRole("button", { name: text }).first().click();
    await p.waitForTimeout(145);
  };
  await p.goto("http://127.0.0.1:" + (process.env.PORT || 3000) + "/solo");
  await click("Spustit zkoušku");
  await click("Nora");
  await click("Potvrdit postavu");
  for (let j = 0; j < 5; j++) await click("Další záběr");
  await click("Pokračovat");

  await click("Mapa");
  await p.locator("dialog svg polyline").waitFor();
  await click("Úkoly");
  await p.getByText("Cíl · Klinika").waitFor();
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await click("Zavřít ×");
  await click("Dojít ke značce");
  await click("Prozkoumat");
  await click("Pořídit vlastní");
  await click("Pokračovat");
  await click("Deník");
  await click("Zprávy");
  await p.getByText("Všem třem", { exact: false }).waitFor();
  await click("Zavřít ×");
  await click("Dojít ke značce");
  await click("Na slavnost");
  await click("Dojít ke značce");
  await click("Prozkoumat");
  const seq = (await p.getByText(/Tvůj odečet/).innerText()).split("·")[1].trim().split(/\s+/);
  for (const x of seq) await click(x);
  await click("Ověřit spojení");
  await click("Dovést Adu za mámou");
  await p.getByText(/Ada poznala/).waitFor();
  await p.reload();
  await p.getByText(/Ada poznala/).waitFor();
  await click("Dojít ke značce");
  await click("Dovést k Miře");
  await p.getByText(/Ada se na posledních/).waitFor();
  await click("Pokračovat");
  await click("Deník");
  await click("Kontakty");
  await p.getByText(/Mira vám svěřila/).waitFor();
  assert.deepEqual(errors, []);
  console.log("PASS solo escort, mobile map, relay, journal, reconnection and reunion");
} finally {
  await browser.close();
}
