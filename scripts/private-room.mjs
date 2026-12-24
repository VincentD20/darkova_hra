// Run against a local server with no external database. Never log the payload.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const edition = await readFile(process.env.FAMILY_DOCUMENT, "utf8");
const port = Number(process.env.PORT || 3000);
async function request(action, data = {}, expected = 200) {
  const response = await fetch("http://127.0.0.1:" + port + "/api", {
    method: "POST",
    body: JSON.stringify({ action, ...data }),
    redirect: "error",
  });
  assert.equal(response.status, expected, action);
  return response.json();
}
for (const size of [4, 5, 6]) {
  const { code, invite, token, tvKey, recovery } = await request("create", {
    story: true,
    edition,
  });
  assert.ok(invite);
  await request("profiles", { code }, 400);
  const { profiles } = await request("profiles", { code, invite });
  assert.equal(profiles.length, 7);
  const tv = await request("sync", { code, token: tvKey });
  assert.ok(!tv.recovery && !tv.invite);
  const keys = [];
  const players = [];
  for (const a of profiles.slice(-size)) {
    const data = { code, familyProfileId: a.id };
    await request("join", data, 400);
    const view = await request("join", { ...data, invite });
    assert.ok(!view.invite && !view.profiles);
    await request("join", { ...data, invite }, 400);
    keys.push(view.recovery);
    players.push({ code, token: view.token });
  }
  assert.equal(new Set([...keys, recovery]).size, size + 1);
  const host = { code, token };
  let v = await request("start", host);
  await request("profiles", { code, invite }, 400);
  await request("rematch", host, 400);
  await request("recover", { code, key: invite }, 400);
  const before = await request("sync", players[0]);
  const restored = await request("recover", { code, key: keys[0] });
  assert.equal(restored.me, before.me);
  assert.equal(restored.story.role, before.story.role);
  assert.ok(!restored.admin && !restored.recovery);
  await request("sync", players[0], 400);
  players[0].token = restored.token;
  const director = await request("recover", { code, key: recovery });
  assert.ok(director.admin);
  await request("sync", host, 400);
  host.token = director.token;
  const seen = new Set();
  for (let j = 0; j < 30 && v.story.scene !== 19; j++) {
    const scene = v.story.scene;
    seen.add(scene);
    for (const player of players) {
      const { story } = await request("sync", player);
      assert.ok(story.editionTitle && !story.gift && !story.script);
      assert.ok(
        story.epilogue ||
          story.editionLines.every(([name, line]) => name && line),
      );
    }
    v = await request("advance", { ...host, scene });
  }
  assert.equal(seen.size, 18);
  for (let round = 0; round < 2 && v.story.results.winner == null; round++) {
    for (const player of players) {
      const { story } = await request("sync", player);
      if (story.results.question)
        await request("duel", {
          ...player,
          scene: 19,
          round,
          answer: story.results.question[1][0],
        });
    }
    v = await request("sync", host);
  }
  assert.ok(v.story.gift?.length === 7);
  assert.ok(v.players[v.story.results.winner].profile.eligible);
  assert.equal(v.story.results.rows.length, size);
  await request("rematch", players[0], 400);
  const lobby = await request("rematch", host);
  assert.equal(lobby.phase, "lobby");
  assert.equal(lobby.players.length, size);
  assert.ok(lobby.invite === invite && lobby.recovery === recovery);
  for (const [i, player] of players.entries()) {
    const current = await request("sync", player);
    assert.ok(
      current.recovery === keys[i] &&
        !current.story &&
        !current.players[current.me].ready,
    );
  }
  const again = await request("start", host);
  assert.equal(again.story.scene, 1);
  assert.ok(!again.story.results);
  const reset = await request("reset", host);
  assert.ok(reset.invite !== invite && reset.tvKey !== tvKey);
  await request("profiles", { code, invite }, 400);
  await request("recover", { code, key: keys[0] }, 400);
  await request("sync", { code, token: tvKey }, 400);
  console.log(size, "players passed");
}
