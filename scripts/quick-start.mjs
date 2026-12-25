import assert from "node:assert/strict";
async function api(action, data = {}) {
  const res = await fetch(
    "http://127.0.0.1:" + Number(process.env.PORT || 3000) + "/api",
    { method: "POST", body: JSON.stringify({ action, ...data }) },
  );
  assert.equal(res.status, 200, action);
  return res.json();
}
const { code, token, tvKey, party, invite } = await api("create", {
  story: true,
});
assert.ok(party && !invite);
const host = { code, token };
const players = await Promise.all(
  Array.from({ length: 6 }, async (_, i) => {
    const a = await api("join", { code, name: "Test " + i });
    return { code, token: a.token };
  }),
);
async function checkAll(scene) {
  const views = await Promise.all(
    [...players, host, { code, token: tvKey }].map((client) =>
      api("sync", client),
    ),
  );
  assert.equal(new Set(views.slice(0, 6).map((v) => v.me)).size, 6);
  for (const view of views) {
    assert.equal(view.story?.scene, scene);
    assert.equal(view.players.filter((p) => p.online).length, 6);
  }
}
await checkAll();
const info = await api("presentGift", { ...host, open: true });
assert.equal(info.tickets.length, 6);
assert.ok((await api("sync", { code, token: tvKey })).giftIntro);
await api("cinema", host);
await checkAll();
let v = await api("start", host);
assert.equal(new Set(v.players.map((a) => a.profile.portrait)).size, 6);
await api("pause", host);
for (const kind of ["live", "cards", "sayings"]) {
  const current = await api("extra", { ...host, scene: 1, kind });
  assert.ok(current.story.extra.prompt);
}
assert.ok((await api("sync", players[0])).story.personalChallenge);
v = await api("pause", host);
for (let i = 0; i < 32 && v.story.scene < 19; i++) {
  await checkAll(v.story.scene);
  v = await api("advance", { ...host, scene: v.story.scene });
}
await checkAll(19);
for (let i = 0; i < 2 && v.story.results.winner == null; i++) {
  for (const p of players) {
    const { story } = await api("sync", p);
    if (story.results.question)
      await api("duel", {
        ...p,
        scene: 19,
        round: i,
        answer: story.results.question[1][0],
      });
  }
  v = await api("sync", host);
}
assert.ok(v.story.gift[4].includes(v.players[v.story.results.winner].name));
assert.equal(v.story.reward.count, 0);
const again = await api("rematch", host);
assert.equal(again.tickets.length, 6);
await checkAll();
console.log(
  "PASS quick start, 6 portraits, shared intro, bonus games, gift and rematch",
);
