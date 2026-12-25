import { playBoard } from "./solve-board.mjs";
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
  await p.goto(
    (process.env.BASE_URL || "http://localhost:" + (process.env.PORT || 3000)) +
      "/pribeh" +
      (process.env.REVISION ? "?rev=" + process.env.REVISION : ""),
  );
  await button("Spustit zkoušku").click();
  await button("Přeskočit film").click();
  await p.getByText("Vypravěč", { exact: true }).waitFor();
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
  for (const label of ["Vzít lístek", "Spustit kvíz", "Oslovit Miru"]) {
    await button("Přeskočit cestu").click();
    await button(label).click();
    if (label === "Oslovit Miru")
      await p.getByText(/Čtyři jedna sedm/).waitFor();
    if (label === "Spustit kvíz") {
      await playBoard(p);
      await button("Matrix").click();
    }
  }
  await p.getByText(/modrý odznak/).waitFor();
  await p.reload();
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/footage.png" });
  await button("Pátrat samostatně").click();
  await button("Potvrdit hlas").click();
  await p.getByText(/Rowan posílá souřadnice/).waitFor();
  assert.equal(await p.locator("table").count(), 0);
  const station = async () => {
    await button("Jít k cíli").click();
    await button("Prověřit").click();
    await playBoard(p);
  };
  async function reconstruct(pairs) {
    const panel = p.locator(".caseFile");
    for (const [row, card] of pairs) {
      await panel.locator(".clueRow").filter({ hasText: row }).click();
      await panel
        .locator(".clueOptions button")
        .filter({ hasText: card })
        .click();
    }
    await button("Ověřit souvislosti").click();
    await panel.waitFor({ state: "detached" });
  }
  await station();
  await reconstruct([
    ["Kamera 12.08", "12.06"],
    ["Registr 12.04", "12.07"],
    ["Kamera 12.10", "12.08"],
  ]);
  await button("Nejméně jeden záznam byl změněn").click();
  await button("Free Ports").click();
  await button("Potvrdit · Free Ports").click();
  await station();
  await reconstruct([
    ["Podepsání", "31 →"],
    ["Převod", "84 →"],
    ["Předání", "52 →"],
  ]);
  for (const label of [
    "AUTHORITY-0",
    "HARMONY",
    "ADMIN",
    "LOCAL",
    "Ověřit pořadí",
  ])
    await button(label).click();
  if (process.env.VAULT) {
    for (const label of ["A", "B"]) {
      await button("Deska " + label).click();
      if (label === "A") {
        await p.locator(".archiveDrone").waitFor();
        await button("Skrýt se").click();
        await p.getByRole("button", { name: /^Skrytí/ }).waitFor();
      }
      await button("Jít k cíli").click();
      if (label === "A")
        await button("✓ Deska A").and(p.locator(":disabled")).waitFor();
      else await p.getByText(/Záznam 417 obnoven/).waitFor();
    }
  }
  await button("Jít k cíli").click();
  await button("Prověřit").click();
  await playBoard(p);
  await reconstruct([
    ["První střih", "připíná"],
    ["Druhý střih", "otevírá"],
    ["Třetí střih", "prochází"],
  ]);
  for (const label of [
    "Dlouhé konflikty",
    "Propojený kolaps",
    "Obnova",
    "Ověřit pořadí",
    "Zveřejnit okamžitě",
    "Potvrdit hlas",
  ]) {
    if (process.env.VAULT && label === "Zveřejnit okamžitě")
      await p.getByText(/Podpis žadatelky ověřen/).waitFor();
    await button(label).click();
  }
  await button("Zeptat se · Rowan").click();
  await p.getByText(/Důkazy jsou venku/).waitFor();
  const choose = async (...labels) => {
    for (const text of labels) await button(text).click();
  };
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/sky.png" });
  await choose("Vyrazit na pomoc");
  await button("Zeptat se · Free Ports").click();
  await p.getByText(/Slíbili jsme vám vlastní kanál/).waitFor();
  await choose("Ochrana služeb");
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
  );
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/lina.png" });
  await choose("Anonymně potvrdit svědectví", "Nabídnout podporu");
  await button("Zeptat se · Lina Sen").click();
  await p.getByText(/Díky za nabídku/).waitFor();
  await choose("Přenos");
  await station();
  await choose(
    "Záznam kamery i analogového čidla",
    "Udržet nezávislé spojení",
    "Potvrdit hlas",
    "Žádat vysvětlení",
    "Kdo byl první?",
  );
  await p.getByText(/A tys to zapsal/).waitFor();
  await choose("Přejít k modulům");
  await station();
  await choose(
    "Čerpadla · Zachovat",
    "Rozvod tepla · Zachovat",
    "Nemocnice · Zachovat",
    "Centrální donucení · Izolovat",
    "Potvrdit zapojení",
  );
  if (process.env.RESERVE) {
    await p.locator(".reserve summary").click();
    await button("Paměť").click();
    for (const tank of "ABBCCABCABBCCA") await button("Nádrž " + tank).click();
    await button("Zapojit zálohu").click();
    await p.getByText(/Záloha drží/).waitFor();
  }
  await choose("Nová dohoda", "Potvrdit hlas");
  await button("Zeptat se · Lina Sen").click();
  await p.getByText(/Kameru jsem zapnula sama/).waitFor();
  if (process.env.RESERVE) await p.getByText(/Záložní chlazení/).waitFor();
  if (process.env.VAULT) await p.getByText(/První odvolání/).waitFor();
  if (process.env.SHOTS) await p.screenshot({ path: "/tmp/epilog.png" });
  assert.equal(await p.locator(".ranking").count(), 0);
  await p.reload();
  await button("Přejít k výsledkům").click();
  await p.getByText("Dárek získává Alex").waitFor();
  await p.reload();
  await p.getByText("Dárek získává Alex").waitFor();
  await button("Hrát znovu").click();
  await p.locator(".map").click({ position: { x: 165, y: 360 } });
  await button("Vzít lístek").waitFor();
  console.log("PASS Harmony Live");
} finally {
  await browser.close();
}
