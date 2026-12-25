import { playBoard } from "./solve-board.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(10000);
  await p.addInitScript(() => {
    window.tones = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.tones++;
      return start.apply(this, args);
    };
  });
  await p.goto(
    (process.env.BASE_URL || "http://localhost:" + (process.env.PORT || 3000)) +
      "/pribeh",
  );
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Spustit zkoušku");
  await click("Přeskočit film");
  const actor = p.locator(".actor.local .performer");
  await actor.waitFor();
  for (const [key, face] of [
    ["d", "right"],
    ["a", "left"],
    ["w", "back"],
    ["s", "front"],
  ]) {
    await p.keyboard.down(key);
    await p.locator('.local .walking[data-face="' + face + '"]').waitFor();
    await p.keyboard.up(key);
    await p.locator(".local .walking").waitFor({ state: "detached" });
  }
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await p
      .locator(".flight")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await p.emulateMedia({ reducedMotion: "no-preference" });
  if (process.env.CAPTURE) await p.screenshot({ path: "/tmp/plaza.png" });
  await click("Přeskočit cestu");
  await click("Vzít lístek");
  await click("Přeskočit cestu");
  const before = await p.evaluate(() => window.tones);
  await click("Spustit kvíz");
  await p.locator(".local [data-working]").waitFor();
  await p.waitForFunction((count) => window.tones >= count + 3, before);
  await playBoard(p);
  await click("Matrix");
  await p.locator(".paperBird").waitFor();
  await click("Přeskočit cestu");
  await p.waitForTimeout(1400);
  if (process.env.CAPTURE) await p.screenshot({ path: "/tmp/mira.png" });
  const muted = await p.evaluate(() => {
    localStorage.effects = "0";
    return window.tones;
  });
  await click("Oslovit Miru");
  await p.locator(".map .paperBird").waitFor({ state: "detached" });
  await p.locator(".footage").waitFor();
  assert.equal(await p.evaluate(() => window.tones), muted);
  assert.deepEqual(errors, []);
  console.log(
    "PASS direction, stop, reduced motion, terminal audio, Mira and mute",
  );
} finally {
  await browser.close();
}
