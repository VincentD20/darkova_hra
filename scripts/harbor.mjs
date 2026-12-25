import { playBoard } from "./solve-board.mjs";
import { chromium } from "playwright-core";
import { frames, restored } from "../app/harbor.js";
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
  await page.keyboard.press("i");
  await page.getByRole("dialog", { name: "Batoh" }).waitFor();
  await page.keyboard.press("Escape");
  await button("Batoh · 0/3").tap();
  for (const [i, { place }] of [frames[1], frames[2], frames[0]].entries()) {
    const start = Date.now();
    await button("Jít na místo · " + place).tap();
    if (i === 0) {
      await button("Zastavit").waitFor();
      await button("Trasa · 0/3").tap();
      await button("Pokračovat · Maják").tap();
      await button("Zastavit").waitFor();
    }
    await button("Vzít záběr").waitFor();
    console.log(place, (Date.now() - start) / 1000);
    if (process.env.CAPTURE)
      await page.screenshot({ path: "/tmp/shore" + i + ".png" });
    await button("Vzít záběr").tap();
    await page.getByText(new RegExp(i + 1 + " ze 3")).waitFor();
    if (i === 0) await page.reload();
  }
  await page.getByText(restored).waitFor();
  await button("Zpět k hlavnímu úkolu").tap();
  await button("Jít k cíli").tap();
  await button("Vzít lístek").tap();
  await page.getByText("Přihlas se do kvízu").waitFor();
  await button("Batoh · 3/3").tap();
  await page.getByText(restored).waitFor();
  await button("Zpět k hlavnímu úkolu").tap();
  await button("Zkouška +").tap();
  await button("Scéna 10").tap();
  for (const name of [
    "Vyrazit na pomoc",
    "Ochrana služeb",
    "Přeskočit cestu",
    "Prověřit",
    ...Array(3).fill("Přidat · Nemocnice"),
    ...Array(2).fill("Přidat · Spojení"),
    "Přidat · Rezerva",
    "Zapojit okruhy",
  ]) {
    await button(name).tap();
    if (name === "Prověřit") {
      await button("Použít lístek · +15 s").tap();
      await page.getByText(/Lístek použit/).waitFor();
      await playBoard(page);
    }
  }
  await page.getByText("Nabídnout Lině film z ostrova").tap();
  await page.getByText(/Chci slyšet, jak se směje/).waitFor();
  assert.deepEqual(errors, []);
  console.log("PASS film, reload, main quest and private screening");
} finally {
  await browser.close();
}
