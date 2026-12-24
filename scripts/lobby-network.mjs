// Exercise a delayed lobby response and a busy server without touching production.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:" + Number(process.env.PORT || 3000);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(18000);
  async function request(action, data = {}) {
    const res = await fetch(url + "/api", {
      method: "POST",
      body: JSON.stringify({ action, ...data }),
    });
    assert.equal(res.status, 200);
    return res.json();
  }
  const { code, token } = await request("create", { story: true });
  let count = 0,
    joins = 0;
  await p.route("**/api", async (route) => {
    if (route.request().postDataJSON().action === "join" && ++joins === 1) {
      // Drop the reply after the server has assigned the seat.
      const joined = await route.fetch();
      assert.equal(joined.status(), 200);
      return route.abort("connectionreset");
    }
    if (route.request().postDataJSON().action === "sync") {
      count++;
      if (count === 1) await new Promise((r) => setTimeout(r, 6400));
      if (count === 2)
        return route.fulfill({ status: 503, body: "Unavailable" });
      if (count === 3) return route.fulfill({ status: 429, body: "Busy" });
    }
    return route.continue();
  });
  await p.goto(url + "/?room=" + code);
  await p.getByPlaceholder("Tvoje přezdívka").fill("Test");
  await p.getByText(/Vstoupit do hry/).click();
  await p.getByText("Jsem připraven").waitFor();
  await p.waitForTimeout(7000);
  assert.ok((await request("sync", { code, token })).players[0].online);
  assert.equal(await p.locator('aside[role="alert"]').count(), 0);
  await p.getByText(/Server je dočasně nedostupný/).waitFor();
  await p.getByText(/Server je vytížený/).waitFor();
  await p.locator('aside[role="alert"]').waitFor({ state: "detached" });
  assert.ok(count >= 4);
  assert.equal(joins, 2);
  await p.getByText("Jsem připraven").click();
  await p.getByText(/Připraven · zrušit/).waitFor();
  const after = await request("sync", { code, token });
  assert.ok(
    after.players.length === 1 &&
      after.players[0].online &&
      after.players[0].ready,
  );
  console.log("PASS slow lobby, 503, 429, auto-reconnect and ready");
} finally {
  await browser.close();
}
