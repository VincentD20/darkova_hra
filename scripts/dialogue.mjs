import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:" + Number(process.env.PORT || 3000);
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
try {
  async function post(action, x = {}) {
    const res = await fetch(url + "/api", {
      method: "POST",
      body: JSON.stringify({ action, ...x }),
    });
    assert.equal(res.status, 200);
    return res.json();
  }
  const { code, token, tvKey } = await post("create", { story: true });
  const players = await Promise.all(
    [1, 2, 3, 4].map((i) => post("join", { code, name: "Test " + i })),
  );
  await post("start", { code, token });
  const open = async (token, tv = false) => {
    const p = await b.newPage({
      viewport: { width: tv ? 1280 : 390, height: 844 },
    });
    p.setDefaultTimeout(18000);
    await p.addInitScript(
      ({ token, code, tv }) =>
        sessionStorage.setItem(
          tv ? "tv" : "game",
          JSON.stringify({ token, code }),
        ),
      { token, code, tv },
    );
    await p.goto(url + (tv ? "/tv" : "/"));
    await p.locator(".map").waitFor();
    return p;
  };
  const [player, peer, tv] = await Promise.all([
    open(players[0].token),
    open(players[1].token),
    open(tvKey, true),
  ]);
  for (const p of [player, peer, tv])
    assert.equal(await p.locator(".mapTalk [role=status]").count(), 0);
  await player.getByText("Jít k cíli", { exact: true }).click();
  await player.locator(".mapTalk button").first().click();
  const answer = player.locator(".mapTalk [role=status]");
  await answer.waitFor();
  const text = await answer.innerText();
  for (const p of [peer, tv])
    assert.ok(!(await p.locator("body").innerText()).includes(text));
  await answer.waitFor({ state: "detached" });
  await player.waitForTimeout(1000);
  assert.equal(await answer.count(), 0);
  console.log("PASS private map conversation and timed dismissal");
} finally {
  await b.close();
}
