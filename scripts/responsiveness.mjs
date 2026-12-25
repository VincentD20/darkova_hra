import { playBoard } from "./solve-board.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const url = "http://localhost:" + (process.env.PORT || 3000);
  p.setDefaultTimeout(10000);
  let requests = 0;
  await p.route("**/api", (r) => {
    requests++;
    return r.abort();
  });
  await p.goto(url + "/pribeh");
  await p.waitForTimeout(500);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Spustit zkoušku");
  await click("Přeskočit film");
  await p.locator(".actor.local").waitFor();
  const stats = await p.evaluate(async () => {
    const el = document.querySelector(".actor.local");
    let prev = el.style.transform;
    const start = performance.now();
    let first = 0,
      updates = 0;
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyD" }));
    while (performance.now() - start < 800) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      if (el.style.transform !== prev) {
        first ||= performance.now() - start;
        prev = el.style.transform;
        updates++;
      }
    }
    window.dispatchEvent(new KeyboardEvent("keyup", { code: "KeyD" }));
    return { first, updates, position: prev };
  });
  console.log(stats);
  assert.ok(stats.updates >= 5);
  await click("Jít k cíli");
  await click("Vzít lístek");
  await click("Jít k cíli");
  await click("Spustit kvíz");
  await playBoard(p);
  await click("Matrix");
  await click("Jít k cíli");
  await click("Oslovit Miru");
  await click("Pátrat samostatně");
  await click("Potvrdit hlas");
  await p.getByText(/Rowan posílá souřadnice/).waitFor();
  assert.equal(requests, 0);
  console.log("PASS local actions, routing and steering without API");
} finally {
  await browser.close();
}
