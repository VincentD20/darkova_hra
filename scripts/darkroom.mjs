import { overlay } from "../app/negative.js";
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
  const tap = async (name) => button(name).tap();
  await tap("Zkouška +");
  await tap("Scéna 5");
  await tap("Batoh · Stopy");
  await tap("Pátrat · Radnice");
  await tap("Prohledat");
  await tap("Koš");
  await page.getByText(/šedý prach/).waitFor();
  await tap("Razítko");
  await page.getByText(/Pod razítkem je karton/).waitFor();
  await page.reload();
  await tap("Batoh · Stopy");
  await tap("Pátrat · Studio 07");
  await tap("Prohledat");
  await tap("Promítačka");
  await page.locator(".negative").waitFor();
  const marks = await page
    .locator(".negative span")
    .evaluateAll((nodes) =>
      nodes.flatMap((n, i) => (n.textContent === "✦" ? [i] : [])),
    );
  let solution;
  for (let r = 0; r < 4; r++)
    for (let x = 0; x < 3; x++)
      for (let y = 0; y < 3; y++) {
        if (overlay([r, x, y]).join() === marks.join()) solution = [r, x, y];
      }
  assert.ok(solution);
  for (let i = 0; i < solution[0]; i++) await tap("Otočit o 90°");
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < solution[j + 1]; i++)
      await page.locator(".darkroom input").nth(j).press("ArrowRight");
  await tap("Vyvolat snímek");
  await tap("Předat kopii Rowanovi");
  await page.getByText(/Kopie je u Rowana/).waitFor();
  await tap("Odeslat pás A");
  await page.getByText(/Pás A nesouhlasí/).waitFor();
  for (const [index, lane] of ["A", "B"].entries()) {
    const target = (await page.locator(".pattern").nth(index).innerText())
      .trim()
      .split(/\s+/)
      .slice(-5);
    const buttons = page.locator(".symbols").first().locator("button");
    for (let i = 0; i < 5; i++) {
      const values = await buttons.allTextContents();
      const j = values.indexOf(target[i]);
      assert.ok(j >= 0);
      if (j !== i) {
        await buttons.nth(i).tap();
        await buttons.nth(j).tap();
      }
    }
    await tap("Odeslat pás " + lane);
    if (!index) {
      await page.getByText("✓ Pás A přenesen").waitFor();
      await page.reload();
      await page.getByRole("button", { name: /^Přenos ·/ }).tap();
    }
  }
  await page.getByText(/Přístav má kopii/).waitFor();
  await tap("Zpět k hlavnímu úkolu");
  await tap("Jít k cíli");
  await button("Prověřit").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS Radnice, reload, Studio 07, overlay, sharing and main route",
  );
} finally {
  await browser.close();
}
