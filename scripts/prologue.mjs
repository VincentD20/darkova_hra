import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const url =
    (process.env.BASE_URL || "http://localhost:" + (process.env.PORT || 3000)) +
    "/pribeh";
  await p.goto(url);
  await p.getByText("Spustit zkoušku").click();
  const video = p.locator(".prologue video");
  await p.waitForFunction(
    () => document.querySelector(".prologue video")?.currentTime > 0.1,
  );
  assert.equal(await video.evaluate((v) => v.duration), 42);
  for (const title of [
    "Velká katastrofa",
    "Poslední spoj",
    "Sedm Vyvolených",
    "HARMONY",
    "Metropolis",
    "Rodinné album",
    "Festival obnovy",
  ]) {
    await p
      .locator(".filmText")
      .getByText(title, { exact: true })
      .waitFor({ timeout: 10000 });
    assert.ok(
      await p
        .locator(".filmText div")
        .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
    );
    assert.equal(await p.locator(".actor.local").count(), 0);
    console.log(title, await video.evaluate((v) => v.currentTime));
  }
  await p.locator(".actor.local").first().waitFor({ timeout: 15000 });
  console.log("PASS automatic transition");
} finally {
  await browser.close();
}
