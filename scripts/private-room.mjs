// Run against a local server with no external database. Never log the payload.
import { randomBytes } from "node:crypto";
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
  const setup = await request("create", {
    story: true,
    edition,
    dedication: size === 5 ? "Test dedication" : "",
    categories: size === 4 ? "" : "Test A\nTest B",
  });
  const { code, invite, token, tvKey, recovery, tickets } = setup;
  assert.ok(
    invite &&
      tickets.length === 7 &&
      tickets.every((t) => t.bio && !t.id && !t.slogan),
  );
  await request("profiles", { code }, 400);
  const { profiles } = await request("profiles", { code, invite });
  assert.equal(profiles.length, 7);
  assert.ok(profiles.every((p) => !p.bio && !p.slogan));
  const tv = await request("sync", { code, token: tvKey });
  assert.ok(!tv.recovery && !tv.invite && !tv.tickets);
  const keys = [];
  const players = [];
  for (const a of profiles.slice(-size)) {
    const data = { code, familyProfileId: a.id };
    await request("join", data, 400);
    const joinKey = randomBytes(24).toString("hex");
    const view = await request("join", { ...data, invite, joinKey });
    const retry = await request("join", { ...data, invite, joinKey });
    assert.ok(
      view.token === retry.token &&
        view.recovery === retry.recovery &&
        !JSON.stringify(retry).includes(joinKey),
    );
    await request("join", { ...data, joinKey }, 400);
    assert.ok(!view.invite && !view.profiles);
    await request("join", { ...data, invite }, 400);
    assert.ok(!view.tickets && view.players[view.me].profile.bio);
    keys.push(view.recovery);
    players.push({ code, token: view.token });
  }
  assert.equal(new Set([...keys, recovery]).size, size + 1);
  const host = { code, token };
  await request("presentGift", { ...players[0], open: true }, 400);
  const intro = await request("presentGift", { ...host, open: true });
  assert.ok(intro.phase === "lobby" && intro.giftIntro && !intro.story);
  for (const viewer of [...players, { code, token: tvKey }]) {
    const snapshot = await request("sync", viewer);
    assert.ok(
      snapshot.giftIntro &&
        !snapshot.story &&
        !JSON.stringify(snapshot).includes("Test dedication") &&
        !JSON.stringify(snapshot).includes("Test A"),
    );
  }
  assert.ok(
    !(await request("presentGift", { ...host, open: false })).giftIntro,
  );
  await request("presentGift", { ...host, open: true });
  let v = await request("start", host);
  assert.ok(!v.giftIntro && !v.tickets && !v.story.personalChallenge);
  const tasks = new Set();
  for (const player of players) {
    const { story } = await request("sync", player);
    assert.ok(story.personalChallenge);
    tasks.add(story.personalChallenge);
  }
  assert.equal(tasks.size, size);
  assert.ok(
    !(await request("sync", { code, token: tvKey })).story.personalChallenge,
  );
  await request("profiles", { code, invite }, 400);
  await request("rematch", host, 400);
  await request("recover", { code, key: invite }, 400);
  const before = await request("sync", players[0]);
  const restored = await request("recover", { code, key: keys[0] });
  assert.equal(restored.me, before.me);
  assert.ok(
    restored.story.personalChallenge === before.story.personalChallenge,
  );
  assert.equal(restored.story.role, before.story.role);
  assert.ok(!restored.admin && !restored.recovery);
  await request("sync", players[0], 400);
  players[0].token = restored.token;
  const director = await request("recover", { code, key: recovery });
  assert.ok(director.admin);
  await request("sync", host, 400);
  host.token = director.token;
  await request("pause", host);
  const prompts = new Set();
  for (let n = 0; n < 5; n++) {
    const current = (
      await request("extra", { ...host, scene: 1, kind: "sayings" })
    ).story.extra;
    assert.ok(current.saying && !current.solution && !current.options);
    prompts.add(current.prompt);
    const guess = await request("revealExtra", {
      ...players[0],
      scene: 1,
      id: current.id,
    });
    assert.ok(!guess.story.extra.solution);
    await request("revealExtra", { ...host, scene: 1, id: current.id });
    assert.ok(
      (await request("sync", { code, token: tvKey })).story.extra.solution,
    );
  }
  assert.equal(prompts.size, 5);
  const a = await request("extra", { ...host, scene: 1, kind: "cards" });
  const { id, options } = a.story.extra;
  assert.equal(options.length, 4);
  const vote = await request("extraVote", {
    ...players[0],
    scene: 1,
    id,
    answer: options[0],
  });
  assert.ok(vote.story.extra.answer === options[0]);
  const peer = await request("sync", players[1]);
  assert.ok(!peer.story.extra.answer && !peer.story.extra.solution);
  const reveal = await request("revealExtra", { ...host, scene: 1, id });
  assert.ok(options.includes(reveal.story.extra.solution));
  for (let n = 0; n < 4; n++) {
    const live = await request("extra", { ...host, scene: 1, kind: "live" });
    assert.ok(live.story.extra.prompt && !live.story.extra.personal);
  }
  v = await request("pause", host);
  assert.ok(!v.story.extra);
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
  assert.ok((v.story.gift[5] === "Test dedication") === (size === 5));
  assert.ok(v.players[v.story.results.winner].profile.eligible);
  assert.equal(v.story.results.rows.length, size);
  assert.ok(!v.story.reward.options);
  await request("claim", { ...host, scene: 19, index: 0 }, 400);
  for (const player of players) {
    const snapshot = await request("sync", player);
    if (snapshot.me !== v.story.results.winner || size === 4) {
      await request("claim", { ...player, scene: 19, index: 0 }, 400);
      continue;
    }
    assert.equal(snapshot.story.reward.options.length, 2);
    await request("claim", { ...player, scene: 19, index: 1 });
    await request("claim", { ...player, scene: 19, index: 0 }, 400);
    const saved = await request("sync", host);
    assert.equal(saved.story.reward.selected, "Test B");
  }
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
