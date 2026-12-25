import { test } from "node:test";
import assert from "node:assert/strict";
import { play, room, move } from "./app/game.js";
test("Stěna zastaví hráče, průchod zůstane volný", () => {
  const p = { x: 320, y: 120 };
  move(p, 1, 0, 500);
  assert.ok(p.x <= 457);
  move(p, 0, 1, 60);
  move(p, 1, 0, 160);
  assert.ok(p.x > 600);
});
test("Oprávnění, kapacita, soukromí, pauza, obnova spojení a hlasování", () => {
  const token = (i) => String(i).repeat(48);
  const r = room(token(0));
  const act = (i, action, extra = {}) =>
    play(r, { token: token(i), action, ...extra }, 1000);
  assert.throws(() => act(0, "start"));
  for (let i = 1; i <= 6; i++) act(i, "join", { name: "Hráč " + i });
  assert.throws(() => act(7, "join", { name: "Sedm" }));
  assert.throws(() => act(1, "start"));
  assert.equal(act(0, "start").clue, null);
  const a = act(1, "sync");
  assert.notEqual(a.clue, act(2, "sync").clue);
  assert.ok(!JSON.stringify(a).includes(token(2)));
  act(0, "pause");
  assert.deepEqual(act(1, "move", { x: 1, y: 0 }).players, a.players);
  act(0, "pause");
  assert.throws(() => act(1, "scan"));
  const b = act(1, "move", { x: 1, y: 0 });
  assert.ok(b.players[0].x > a.players[0].x);
  assert.deepEqual(act(1, "sync"), b);
  act(0, "meeting");
  assert.equal(act(1, "vote", { vote: true }).yes, null);
  assert.throws(() => act(1, "vote", { vote: false }));
  for (let i = 2; i <= 6; i++) act(i, "vote", { vote: false });
  assert.equal(act(0, "sync").yes, 1);
  const reset = act(0, "reset");
  assert.deepEqual(reset.players, []);
  assert.deepEqual(reset, act(0, "sync"));
});

test("Všech šest startovních pozic má volnou cestu k signálu ERROR", () => {
  const r = room("a".repeat(48));
  for (let i = 1; i <= 6; i++) {
    play(r, { action: "join", token: String(i).repeat(48), name: String(i) });
  }
  for (const p of r.players) {
    move(p, 1, 0, 620 - p.x);
    assert.ok(Math.hypot(p.x - 620, p.y - 180) < 48);
  }
});

import { preview, rehearsal } from "./app/api/rehearsal.js";
test("Zkouška je izolovaná a přesun nefunguje v ostré hře", () => {
  const token = "a".repeat(48),
    other = "b".repeat(48);
  const r = rehearsal(token);
  assert.throws(() => preview(r, { action: "join", token: other, name: "B" }));
  assert.throws(() => preview(r, { action: "switch", token: other, actor: 1 }));
  assert.equal(
    preview(r, { action: "warp", token, actor: 0, destination: 620 }).players[0]
      .x,
    620,
  );
  const real = room(token);
  play(real, { action: "join", token: other, name: "B" });
  assert.equal(
    play(real, { action: "warp", actor: 0, destination: 620, token: other })
      .players[0].x,
    300,
  );
});
for (const count of [4, 5, 6])
  test("Tajné mise a skóre pro " + count + " hráčů", () => {
    const token = (i) => String(i).repeat(48);
    const r = room(token(0));
    const act = (i, action, extra = {}) =>
      play(r, { token: token(i), action, ...extra });
    for (let i = 1; i <= count; i++) act(i, "join", { name: String(i) });
    const host = act(0, "start");
    assert.equal(host.mission, null);
    assert.equal(host.ranking, null);
    assert.ok(!JSON.stringify(host).includes("team"));
    assert.equal(new Set(r.players.map((a) => a.team)).size, 2);
    r.players[0].x = 620;
    act(1, "scan");
    for (let i = 1; i <= count; i++) act(i, "vote", { vote: i !== 1 });
    assert.equal(act(0, "resume").published, true);
    assert.throws(() => act(0, "finish"));
    assert.throws(() => act(1, "solve", { answer: 0 }));
    for (let i = 1; i <= count; i++) {
      const { mission: m } = act(i, "jump");
      assert.throws(() => act(i, "jump"));
      assert.throws(() => act(i, "solve", { answer: -1 }));
      const answer = m.target ? [...m.pattern].reverse() : m.frequency;
      assert.equal(act(i, "solve", { answer }).ranking, null);
      assert.throws(() => act(i, "solve", { answer }));
    }
    assert.throws(() => act(1, "finish"));
    const { ranking } = act(0, "finish");
    assert.equal(ranking[0].total, 30);
    assert.ok(ranking.every((a) => a.bonus === 10));
    assert.deepEqual(act(1, "sync").ranking, ranking);
  });
test("Veřejná TV smí jen sledovat hru a nevidí tým ani administrátorský klíč", () => {
  const host = "a".repeat(48),
    token = "b".repeat(48);
  const r = room(host);
  r.tvKey = token;
  for (let i = 1; i <= 4; i++)
    play(r, { action: "join", name: String(i), token: String(i).repeat(48) });
  play(r, { action: "ready", token: "1".repeat(48) });
  assert.ok(play(r, { action: "sync", token }).players[0].ready);
  assert.throws(() => play(r, { action: "start", token }));
  play(r, { action: "start", token: host });
  const tv = play(r, { action: "sync", token });
  assert.equal(tv.admin, false);
  assert.equal(tv.mission, null);
  assert.equal(tv.tvKey, undefined);
  assert.throws(() => play(r, { action: "reset", token }));
});

test("Průchody vedou ze všech pěti sektorů na náměstí i do spodního patra", () => {
  for (let x = 60; x < 1200; x += 240) {
    const p = { x, y: 180 };
    move(p, 0, -1, 220);
    assert.equal(p.y, -40);
    move(p, 0, 1, 420);
    assert.equal(p.y, 380);
  }
});

test("Čekárna uvolní místo při odchodu a chrání nové i znovu připojené hráče", () => {
  const r = room("0".repeat(48));
  const act = (i, action, now, extra = {}) =>
    play(r, { token: String(i).repeat(48), action, ...extra }, now);
  act(1, "join", 100, { name: "Test" });
  const { seat } = act(0, "sync", 100).players[0];
  assert.throws(() => act(0, "releaseSeat", 500, { seat }));
  act(1, "sync", 7100);
  assert.throws(() => act(0, "releaseSeat", 7200, { seat }));
  act(2, "join", 13200, { name: "Druhý" });
  assert.throws(() => act(2, "releaseSeat", 13200, { seat }));
  assert.ok(act(0,"sync",13200).players[0].online);
  assert.throws(()=>act(0,"releaseSeat",13200,{seat}));
  assert.ok(!act(0,"sync",22100).players[0].online);
  act(0,"releaseSeat",22100,{seat});
  assert.throws(() => act(1, "sync", 22100));
  act(3, "join", 22200, { name: "Test" });
  assert.throws(() => act(0, "releaseSeat", 29000, { seat }));
  assert.ok(act(3, "leaveLobby", 29000).left);
  assert.equal(r.players.length, 1);
  assert.equal(r.players[0].name, "Druhý");
});

test("Společný film drží lobby a při opakovaném požadavku se nevrací na začátek", () => {
  const token = (i) => String(i).repeat(48);
  const r = room(token(0));
  r.story = true;
  const act = (i, action, now = 1000) =>
    play(r, { token: token(i), action, name: "Hráč " + i }, now);
  assert.throws(() => act(0, "cinema"));
  for (let i = 1; i <= 4; i++) act(i, "join");
  assert.throws(() => act(1, "cinema"));
  assert.equal(act(0, "cinema").phase, "lobby");
  assert.equal(act(0, "cinema", 3000).cinemaMs, 2000);
  assert.equal(act(2, "sync", 4000).cinemaMs, 3000);
  assert.equal(r.festival, undefined);
  assert.equal(act(0, "start", 5000).phase, "play");
  assert.equal(r.cinemaAt, undefined);
});
