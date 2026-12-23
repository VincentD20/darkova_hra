import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(9000);
  p.on("pageerror", console.error);
  async function click(name) {
    if (["↗ Archiv", "Alex", "↗ Vysílač", "↗ Laboratoř", "TV"].includes(name))
      await p.locator(".drawer").click();
    await p.getByRole("button", { name, exact: true }).click();
  }
  await p.goto("http://localhost:" + (process.env.PORT || 3000) + "/zkouska");
  await p.waitForTimeout(600);
  await click("Spustit zkoušku");
  await p.locator(".map").waitFor();
  for (const [width, height] of [
    [1280, 720],
    [844, 390],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    assert.deepEqual(await p.locator(".map").boundingBox(), {
      x: 0,
      y: 0,
      width,
      height,
    });
  }
  if (await p.evaluate(() => document.fullscreenEnabled)) {
    await click("Celá obrazovka");
    await click("Ukončit celou obrazovku");
  }
  await click("↗ Archiv");
  await click("Obnovit záznam");
  await click("Ano");
  await click("Pokračovat ve studiu");
  await click("Alex");
  await click("↗ Vysílač");
  const puzzle = p.locator(".puzzle");
  const n =
    Number((await puzzle.locator("p").innerText()).match(/\d+/)[0]) - 10;
  for (let i = 0; i < n; i++) await click("+1");
  await click("Vyslat");
  await p.getByText("✓ Vysílač dokončeno").waitFor();
  await click("↗ Laboratoř");
  const seq = (await puzzle.locator("strong").innerText())
    .split(/\s+/)
    .reverse();
  for (const icon of seq) await click(icon);
  await p.getByText("✓ Laboratoř dokončeno").waitFor();
  await click("TV");
  await click("Uzavřít kapitolu");
  await p.locator("table").waitFor();
  assert.equal(await p.locator("tbody tr").count(), 4);
  await click("Od začátku");
  await p.locator(".stick").waitFor();
  console.log("PASS /zkouska");
} finally {
  await browser.close();
}
