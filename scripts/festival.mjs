import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(15000);
  p.on("pageerror", console.error);
  const button = (name) => p.getByRole("button", { name, exact: true });
  await p.goto("http://localhost:" + (process.env.PORT || 3000) + "/pribeh");
  await button("Spustit zkoušku").click();
  await p.locator(".map").waitFor();
  if (process.env.CAPTURE) {
    await p.waitForTimeout(4500);
    await p.screenshot({ path: "/tmp/festival.png" });
    await p.setViewportSize({ width: 1366, height: 768 });
    await p.locator(".drawer").click();
    await button("TV").click();
    await p.waitForTimeout(700);
    await p.screenshot({ path: "/tmp/festival-tv.png" });
    await p.locator(".drawer").click();
    await button("Alex").click();
    await p.setViewportSize({ width: 390, height: 844 });
  }
  for (const label of [
    "Potvrdit · E",
    "Zahájit test · E",
    "Oslovit Miru · E",
  ]) {
    await button("K cíli").click();
    await button(label).click();
    if (label.startsWith("Zahájit")) await button("32").click();
  }
  await p.getByText(/modrý odznak/).waitFor();
  await p.reload();
  await button("Pátrat samostatně").click();
  await p.getByText(/Cizinec otevřel/).waitFor();
  assert.equal(await p.locator("table").count(), 0);
  const station = async () => {
    await button("Jít k cíli").click();
    await button("Prověřit · E").click();
  };
  await station();
  await button("Nejméně jeden záznam byl změněn").click();
  await button("Free Ports").click();
  await button("Potvrdit · Free Ports").click();
  await station();
  for (const label of [
    "AUTHORITY-0",
    "HARMONY",
    "ADMIN",
    "LOCAL",
    "Ověřit pořadí",
  ])
    await button(label).click();
  await button("Jít k cíli").click();
  await button("Prověřit · E").click();
  for (const label of [
    "Dlouhé konflikty",
    "Propojený kolaps",
    "Obnova",
    "Ověřit pořadí",
    "Zveřejnit okamžitě",
  ])
    await button(label).click();
  await p.getByText(/Důkazy jsou venku/).waitFor();
  const choose = async (...labels) => {
    for (const text of labels) await button(text).click();
  };
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/sky.png" });
  await choose("Vyrazit na pomoc", "Ochrana služeb");
  await station();
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/grid.png" });
  await choose(
    "Přidat · Nemocnice",
    "Přidat · Nemocnice",
    "Přidat · Nemocnice",
    "Přidat · Spojení",
    "Přidat · Spojení",
    "Přidat · Rezerva",
    "Zapojit okruhy",
    "Anonymně potvrdit svědectví",
    "Nabídnout podporu",
    "Přenos",
  );
  await station();
  await choose(
    "Záznam kamery i analogového čidla",
    "Udržet nezávislé spojení",
    "Žádat vysvětlení",
    "Přejít k modulům",
  );
  await station();
  await choose(
    "Čerpadla · Zachovat",
    "Rozvod tepla · Zachovat",
    "Nemocnice · Zachovat",
    "Centrální donucení · Izolovat",
    "Potvrdit zapojení",
    "Nová dohoda",
  );
  await p.getByText("Dárek získává Alex").waitFor();
  await p.reload();
  await p.getByText("Dárek získává Alex").waitFor();
  await button("Hrát znovu").click();
  await p.locator(".map").click({ position: { x: 165, y: 360 } });
  await button("Potvrdit · E").waitFor();
  console.log("PASS Harmony Live");
} finally {
  await browser.close();
}
