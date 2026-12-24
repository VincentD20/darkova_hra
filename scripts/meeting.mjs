import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const url = "http://localhost:" + (process.env.PORT || 3000);
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
try {
  const api = async (data) => {
    const res = await fetch(url + "/api", {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await res.json();
    assert.ok(res.ok, result.error);
    return result;
  };
  const host = await api({ action: "create", story: true });
  const code = host.code;
  const players = await Promise.all(
    ["Ada", "Ben", "Cyril", "Dana"].map((name) =>
      api({ action: "join", code, name }),
    ),
  );
  await api({ action: "start", code, token: host.token });
  async function open(token, width, viewer = false) {
    const page = await b.newPage({ viewport: { width, height: 820 } });
    page.setDefaultTimeout(18000);
    if (!viewer)
      await page.addInitScript(
        (session) => sessionStorage.setItem("game", JSON.stringify(session)),
        { code, token, scene: 1 },
      );
    await page.goto(viewer ? url + "/tv#" + code + "-" + token : url);
    await page.locator(".map").waitFor();
    return page;
  }
  const [admin, mobile, tv] = await Promise.all([
    open(host.token, 1366),
    open(players[0].token, 390),
    open(host.tvKey, 1280, true),
  ]);
  const click = (p, name) =>
    p.getByRole("button", { name, exact: true }).click();
  await click(admin, "Svolat poradu");
  for (const page of [tv, mobile]) {
    await page.getByText("Společná porada").waitFor();
    assert.equal(await page.locator(".assembly strong").count(), 4);
    assert.equal(await page.locator(".directorTools").count(), 0);
  }
  await click(admin, "Ukončit poradu");
  await click(admin, "Pauza");
  await admin.locator(".crewProgress").first().waitFor();
  assert.equal(await admin.locator(".crewProgress").count(), 4);
  await click(admin, "Přidat 30 s všem");
  await admin.getByText("Čas prodloužen o 30 s").waitFor();
  for (const page of [tv, mobile]) {
    await page.locator(".identity").filter({ hasText: "+30 s" }).waitFor();
    assert.equal(await page.locator(".crewProgress").count(), 0);
  }
  await admin.getByText("Vyprostit").first().click();
  await admin.getByRole("button", { name: /^Potvrdit přesun · / }).click();
  await admin.getByText(/Hráč na bezpečném místě/).waitFor();
  await click(admin, "Pokračovat");
  for (let i = 0; i < 3; i++) {
    await click(admin, "Další scéna");
    await click(admin, "Potvrdit přeskočení");
    await admin
      .locator(".identity")
      .filter({ hasText: "S0" + (i + 2) })
      .waitFor();
  }
  await mobile.locator(".voteStats").waitFor();
  assert.equal(await mobile.locator(".voteOptions button").count(), 0);
  await tv.locator(".votePanel .assembly").waitFor();
  if (process.env.CAPTURE) await tv.screenshot({ path: "/tmp/meeting-tv.png" });
  await mobile
    .getByRole("button", { name: "Zdržet se" })
    .waitFor({ timeout: 35000 });
  await click(mobile, "Nahlásit AI");
  await click(mobile, "Zdržet se");
  await click(mobile, "Potvrdit hlas");
  await mobile.getByText(/Odpověď uložena/).waitFor();
  await tv.getByText("Odpovědi 1 / 4").waitFor();
  assert.equal(await tv.locator(".votePanel button").count(), 0);
  console.log(
    "PASS discussion, rescue, locked voting, confirmation, abstention and TV",
  );
} finally {
  await b.close();
}
