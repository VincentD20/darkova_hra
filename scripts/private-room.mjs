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
  const { code, invite, token } = await request("create", {
    story: true,
    edition,
  });
  assert.ok(invite);
  await request("profiles", { code }, 400);
  const { profiles } = await request("profiles", { code, invite });
  assert.equal(profiles.length, 7);
  const players = [];
  for (const a of profiles.slice(-size)) {
    const data = { code, familyProfileId: a.id };
    await request("join", data, 400);
    const view = await request("join", { ...data, invite });
    assert.ok(!view.invite && !view.profiles);
    await request("join", { ...data, invite }, 400);
    players.push({ code, token: view.token });
  }
  const host = { code, token };
  let v = await request("start", host);
  await request("profiles", { code, invite }, 400);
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
  console.log(size, "players passed");
}
