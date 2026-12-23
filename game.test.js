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
