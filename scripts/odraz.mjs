import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:" + (process.env.PORT || 3000);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" });
const roles = ["Alex", "Lea", "Adrian", "Nora", "Kai", "Elias", "Noel"];
const errors = [];
async function open(path, width = 1280) {
  const p = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: width < 600 });
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.url().includes("/api") && r.status() >= 400) errors.push(r.status());
  });
  await p.goto(url + path);
  return p;
}
const click = (p, name) => p.getByRole("button", { name }).first().click();
try {
  const host = await open("/");
  await click(host, /Odraz/);
  const code = await host.locator(".invite h2").innerText();
  const tv = await open(await host.getByText(/Otevřít TV/).getAttribute("href"));
  const phones = await Promise.all(
    roles.map(async (_, i) => {
      const p = await open("/?room=" + code, 320 + i * 25);
      await p.getByPlaceholder("Tvoje přezdívka").fill("Mobil " + (i + 1));
      await click(p, /Vstoupit do hry/);
      await p.locator(".invite").waitFor();
      return p;
    }),
  );
  const all = (fn) => Promise.all(phones.map(fn));
  await host.locator(".present").nth(6).waitFor();
  await click(host, /Začít příběh/);
  await all(async (p, i) => {
    await click(p, new RegExp(roles[i]));
    await click(p, "Potvrdit postavu");
  });
  await click(host, /Pokračovat společně/);
  await click(host, "Další záběr");
  await tv.getByText("Velký kolaps", { exact: true }).waitFor();
  await all(async (p) => {
    for (let j = 0; j < 11; j++) await click(p, "Další záběr");
    await click(p, "Mám přečteno");
  });
  await click(host, /Pokračovat společně/);
  await tv.locator(".streetParty span").nth(6).waitFor();
  await all(async (p, i) => {
    await p.locator(".streetGoal").waitFor();
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await click(p, "Dojít ke značce");
    await click(p, "Prozkoumat");
    await p.locator(".odDesk").waitFor();
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await p.getByRole("button", { name: "Otevřít záznam" }).isDisabled());
    if (i === 0) {
      const time = p.getByRole("slider");
      for (const name of ["Motor ·", "Tlačítko ·"]) {
        for (let j = 0; j < 3; j++) await time.press("ArrowRight");
        await click(p, name);
      }
    }
    if (i === 1) for (const dir of ["Doprava", "Doprava", "Nahoru"]) await click(p, dir);
    if (i === 2) for (const code of ["17 → B", "B → 4", "4 → 08.00"]) await click(p, code);
    if (i === 3)
      for (const line of await p.getByRole("button", { name: "Zahrada voní po dešti." }).all())
        await line.click();
    if (i === 4) for (const tile of [1, 1, 1, 2, 3, 3, 4, 4, 4]) await click(p, "Otočit obraz " + tile + ",");
    if (i === 5) for (const minute of [13, 16, 18]) await click(p, "08." + minute);
    if (i === 6) for (const tile of [2, 6, 10, 11, 15, 16]) await click(p, "Pole " + tile + " ");
    await click(p, "Otevřít záznam");
    await p.getByText(/Jen pro tebe/).waitFor();
    if (i === 2) {
      await p.reload();
      await p.getByText(/Jen pro tebe/).waitFor();
    }
    await click(p, "Pořídit vlastní kopii");
    await click(p, "Mám přečteno");
  });
  await tv.getByText("Každodennost").waitFor();
  assert.doesNotMatch(await tv.locator("body").innerText(), /Jen pro tebe|pacienti zrušili|vodoznak/);
  await click(host, /Pokračovat společně/);
  await all((p) => p.locator(".streetGoal h1").getByText("Den obnovy").waitFor());
  assert.deepEqual(errors, []);
  console.log(
    "PASS host, TV and seven phones, seven workplaces, prologue, concurrent movement, reload, private choices and advancement",
  );
} finally {
  await browser.close();
}
