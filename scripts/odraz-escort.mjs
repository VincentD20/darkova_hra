import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" });
try {
  const p = await browser.newPage({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(20000);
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
  await p.getByRole("button", { name: "Zahrada voní po dešti." }).first().click();
  await p.reload();
  const lines = p.getByRole("button", { name: "Zahrada voní po dešti." });
  await lines.first().waitFor();
  assert.equal(await lines.first().getAttribute("aria-pressed"), "true");
  await lines.nth(1).click();
  await lines.nth(2).click();
  await click("Otevřít záznam");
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
  await click("Zavřít ×");
  const walk = async (verb = "Prozkoumat") => {
    const action = p.locator(".streetPad .interact");
    await action.waitFor();
    const previous = await p.locator(".streetGoal h1").innerText();
    if (await p.getByRole("button", { name: "Dojít ke značce" }).isVisible()) await click("Dojít ke značce");
    await click(verb);
    if (verb === "Projít") {
      await p.waitForFunction((before) => {
        const heading = document.querySelector(".streetGoal h1");
        return heading && heading.innerText !== before;
      }, previous);
    }
  };
  await walk();
  for (const name of [
    "Zavedení služby",
    "Úprava nabídky",
    "Změna chování",
    "Vyhodnocení",
    "Ověřit spojení",
    "Pokračovat",
  ])
    await click(name);
  await walk();
  await click("Odmítnout");
  await click("Pokračovat");
  await walk("Projít");
  await walk();
  for (const name of [
    "Odpoj napájení",
    "Odšroubuj kryt",
    "Uvolni cívku",
    "Uzavři cívku",
    "Ověřit spojení",
    "Pokračovat",
  ])
    await click(name);
  await walk("Projít");
  await walk("Projít");
  await p.getByText(/Vlož svou část/).waitFor();
  await click("Mapa");
  await p.locator("dialog svg polyline").waitFor();
  await click("Zavřít ×");
  await walk();
  const ref = await p.locator(".odReference .odSlate").innerText();
  if (ref.includes("Molo A")) await click("Molo vlevo");
  if (ref.includes("Molo C")) await click("Molo vpravo");
  for (const lamp of ref.match(/[1-4]/g)) await click("Lampa " + lamp);
  await click("Zkontrolovat záběr");
  await p.getByText(/Kamera přívozu/).waitFor();
  await click("Další záběr");
  await p.reload();
  await p.getByText(/Záznam města/).waitFor();
  await click("Další záběr");
  await click("Porovnat s páskou");
  await click("Přetočit pásku");
  await p.getByText(/Soukromá vzpomínka/).waitFor();
  await click("Pokračovat");
  await walk();
  await click("Zveřejnit kopie");
  await click("Potvrdit hlas");
  await click("Pokračovat");
  await walk("Projít");
  await p.getByText(/zastavily tramvaje/).waitFor();
  await walk();
  const tram = (await p.getByText(/Tvůj odečet/).innerText()).split("·")[1].trim().split(/\s+/);
  for (const x of tram) await click(x);
  await click("Ověřit spojení");
  await click("Pokračovat");
  await walk("Projít");
  await p.getByText(/západní přepážky/).waitFor();
  await click("Mapa");
  await p.locator("dialog svg polyline").waitFor();
  await click("Zavřít ×");
  await walk();
  const copy = await p.locator(".odBoard p").first().innerText();
  const names = await p.locator(".odProfile strong").allInnerTexts();
  assert.equal(names.length, 5);
  for (const name of names) if (!copy.includes(name)) await click(name);
  await click("Ověřit rozdíly");
  await p.getByText(/sedm jmen/).waitFor();
  await click("Rady čtvrtí");
  await click("Potvrdit hlas");
  await click("Pokračovat");
  await walk("Projít");
  await p.getByText(/Vyzvedněte je pro Miru/).waitFor();
  assert.deepEqual(errors, []);
  console.log("PASS solo escort, archive, projection, memory, votes, two streets, route to Mira");
} finally {
  await browser.close();
}
