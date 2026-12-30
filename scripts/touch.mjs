import { playBoard } from "./solve-board.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
  });
  p.setDefaultTimeout(7500);
  await p.goto("http://localhost:" + (process.env.PORT || 3000) + "/pribeh");
  const tap = (name) => p.getByRole("button", { name, exact: true }).tap();
  await tap("Spustit zkoušku");
  await tap("Přeskočit film");
  const pad = p.locator(".stick"),
    actor = p.locator(".actor.local");
  await pad.waitFor();
  const box = await pad.boundingBox();
  const read = () => actor.evaluate((el) => el.style.transform);
  const initial = await read();
  const touch = await p.context().newCDPSession(p);
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width - 22, y: box.y + box.height / 2 }],
  });
  await p.waitForTimeout(300);
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  assert.notEqual(await read(), initial);
  await p.waitForTimeout(100);
  const stopped = await read();
  await p.waitForTimeout(250);
  assert.equal(await read(), stopped);
  await p.locator(".map").tap({ position: { x: 177, y: 310 } });
  await tap("Vzít lístek");
  await tap("Přeskočit cestu");
  await tap("Spustit kvíz");
  await p.addInitScript(() => {
    const original = Date.now;
    Date.now = () => original() + 3600000;
  });
  await p.reload();
  await playBoard(p);
  await tap("Matrix");
  await tap("Přeskočit cestu");
  await tap("Oslovit Miru");
  await p.getByText(/Čtyři jedna sedm/).waitFor();
  await p.getByText(/modrý odznak/).waitFor({timeout:15000});
  await tap("Zkouška +");
  await tap("Pozastavit");
  await p.locator(".pausedCard").waitFor();
  await tap("Zkouška +");
  await tap("Pokračovat");
  await tap("Zkouška +");
  await tap("Scéna 15");
  await p.locator(".sequence").waitFor();
  if (process.env.CAPTURE) await p.screenshot({ path: "/tmp/seq.png" });
  await tap("Přijmout původ");
  await tap("Přejít k modulům");
  await tap("Přeskočit cestu");
  await tap("Prověřit");
  await playBoard(p);
  if (process.env.CAPTURE) await p.screenshot({ path: "/tmp/modules.png" });
  for (const name of [
    "Čerpadla · Zachovat",
    "Rozvod tepla · Zachovat",
    "Nemocnice · Zachovat",
    "Centrální donucení · Izolovat",
    "Potvrdit zapojení",
  ])
    await tap(name);
  await tap("Kontinuita");
  await tap("Potvrdit hlas");
  await tap("Zeptat se · Lina Sen");
  await p.getByText(/Kamera zůstala vypnutá/).waitFor();
  await tap("Přejít k výsledkům");
  await p.getByText("Dárek získává Alex").waitFor();
  console.log("PASS touch, stop, navigation and quiz after one-hour absence");
} finally {
  await browser.close();
}
