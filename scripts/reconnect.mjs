import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const url = "http://127.0.0.1:" + Number(process.env.PORT || 3000) + "/";
const errors = [];
async function page(path = "", host = false) {
  const p = await browser.newPage({
    viewport: host ? { width: 1366, height: 768 } : { width: 390, height: 844 },
  });
  p.setDefaultTimeout(25000);
  p.on("pageerror", (e) => errors.push(e.name));
  await p.goto(url + path);
  return p;
}
async function recover(key, host = false) {
  const p = await page("", host);
  await p.getByRole("button", { name: /Připojit se/ }).click();
  await p.getByText("Vrátit se osobním kódem").click();
  await p.locator("[name=key]").fill(key);
  await p.getByText("Obnovit připojení").click();
  return p;
}
try {
  let host = await page("", true);
  await host.getByRole("button", { name: /Harmony Live/ }).click();
  const code = await host.locator(".invite h2").textContent();
  const hostKey = await host.locator(".returnKey code").textContent();
  const players = await Promise.all(
    [1, 2, 3, 4].map(async (i) => {
      const p = await page("?room=" + code);
      await p.getByPlaceholder("Tvoje přezdívka").fill("Test " + i);
      await p.getByText(/Vstoupit do hry/).click();
      await p.getByText("Jsem připraven").click();
      return p;
    }),
  );
  const key = await players[0].locator(".returnKey code").textContent();
  await host.getByText("Představit dárek").click();
  await host.getByText("Zahájit přenos").click();
  await host.getByText("Přeskočit film").click();
  await Promise.all(players.map((p) => p.locator(".actor.local").waitFor()));
  await host.getByText("Pauza", { exact: true }).click();
  await host.getByText("Pokračovat", { exact: true }).waitFor();
  await players[0].close();
  await host.close();
  host = await recover(hostKey, true);
  await host.getByText("Pokračovat", { exact: true }).click();
  players[0] = await recover(key);
  await Promise.all(players.map((p) => p.locator(".actor.local").waitFor()));
  const actor = players[0].locator(".actor.local");
  const start = await actor.evaluate((el) => el.style.transform);
  await players[0].keyboard.down("ArrowRight");
  await players[0].waitForTimeout(600);
  await players[0].keyboard.up("ArrowRight");
  assert.notEqual(await actor.evaluate((el) => el.style.transform), start);
  assert.deepEqual(errors, []);
  console.log(
    "PASS host and four players, pause, recovery on new devices and movement",
  );
} finally {
  await browser.close();
}
