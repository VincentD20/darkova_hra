// Local test only. Use a server without a remote database. Never log the document or credentials.
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:" + Number(process.env.PORT || 3000);
const edition = await readFile(process.env.FAMILY_DOCUMENT, "utf8");
async function api(action, data) {
  const response = await fetch(url + "/api", {
    method: "POST",
    body: JSON.stringify({ action, ...data }),
    redirect: "error",
  });
  assert.equal(response.status, 200, action);
  return response.json();
}
const { code, token, invite, tvKey } = await api("create", {
  story: true,
  edition,
  categories: "Test gift",
});
const { profiles } = await api("profiles", { code, invite });
const players = [];
for (const a of profiles.slice(0, 4)) {
  const joined = await api("join", { code, invite, familyProfileId: a.id });
  players.push({ code, token: joined.token });
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const heartbeat = setInterval(
  () => players.slice(1).forEach((p) => api("sync", p)),
  1200,
);
try {
  async function open(session, width, height, tv = false) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(10000);
    await page.addInitScript(
      ({ session, tv }) =>
        sessionStorage.setItem(tv ? "tv" : "game", JSON.stringify(session)),
      { session, tv },
    );
    await page.goto(url + (tv ? "/tv" : "/"));
    return page;
  }
  const [host, mobile, tv] = await Promise.all([
    open({ code, token }, 1366, 768),
    open(players[0], 320, 568),
    open({ code, token: tvKey }, 1920, 1080, true),
  ]);
  const classic=host.locator(".legacyStart");
  await classic.waitFor();
  assert.equal(await classic.evaluate(d=>d.open),false);
  await classic.locator("summary").click();
  await host.getByText("Představit dárek").click();
  for (const p of [host, mobile, tv]) {
    const dialog = p.locator("dialog.giftIntro[open]");
    await dialog.waitFor();
    assert.ok(
      await dialog.evaluate(
        (el) =>
          el.clientWidth >= el.scrollWidth &&
          !el.textContent.includes("Test gift"),
      ),
    );
    assert.equal(
      await dialog.getByText("Zahájit přenos").count(),
      Number(p === host),
    );
  }
  await mobile.getByText("Rozumím, počkám na start").click();
  assert.ok(await tv.locator("dialog[open]").isVisible());
  await host.getByText("Zpět do čekárny").click();
  await Promise.all(
    [tv, mobile].map((p) =>
      p.locator("dialog.giftIntro").waitFor({ state: "detached" }),
    ),
  );
  if(!await classic.evaluate(d=>d.open)) await classic.locator("summary").click();
  await host.getByText("Představit dárek").click();
  await mobile.locator("dialog[open]").waitFor();
  await host.getByText("Zahájit přenos").click();
  for (const p of [host, mobile, tv]) {
    await p.locator("dialog.prologue[open]").waitFor();
    assert.equal(
      await p.getByText("Přeskočit film").count(),
      Number(p === host),
    );
  }
  await mobile.waitForTimeout(2000);
  await mobile.reload();
  await mobile.waitForFunction(
    () => document.querySelector(".prologue video")?.currentTime > 1,
  );
  await host.getByText("Přeskočit film").click();
  for (const p of [host, mobile, tv])
    await p.locator("dialog.giftIntro").waitFor({ state: "detached" });
  await host.getByText("Pauza", { exact: true }).click();
  await host.getByText("Doplň hlášku").click();
  await host.getByText("Odhalit pokračování").click();
  await tv.locator('.intermission p[role="status"] strong').waitFor();
  console.log("PASS shared gift intro, synchronized start and family sayings");
} finally {
  clearInterval(heartbeat);
  await browser.close();
}
