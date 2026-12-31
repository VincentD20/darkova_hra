import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeMotion, motionFor, playStored } from "./app/api/checkpoints.js";
import { odraz, practice } from "./app/api/odraz.js";
import { manual, taskFor, solve } from "./app/api/odraz-tasks.js";

test("Pohyb se slučuje jen se správnou kapitolou a nezestárne přítomnost", () => {
  const r = practice("a".repeat(48));
  r.shore.casting = false;
  const state = structuredClone(r);
  state.players[0].last++;
  r.shore.walkers[0].x++;
  const b = { action: "sync", inputs: [[1, 0, 100]] };
  const motion = motionFor(r, b);
  assert.equal(motionFor(r, { ...b, action: "shore" }), undefined);
  assert.equal(motionFor(r, { action: "sync" }), undefined);
  mergeMotion({ state, motion: { ...motion, revision: motion.revision + 1 } });
  assert.notEqual(state.shore.walkers[0].x, r.shore.walkers[0].x);
  mergeMotion({ state, motion });
  assert.equal(state.shore.walkers[0].x, r.shore.walkers[0].x);
  assert.ok(state.players[0].last > r.players[0].last);
});

test("Návrat se souhlasem hostitele obnoví pouze hru a zneplatní staré vstupy", async () => {
  const token = "b".repeat(48), r = practice(token);
  let id = 0;
  function op(op, value, who = token) {
    const { step, revision } = r.shore;
    const b = { code: "111111", action: "shore", token: who, step, revision, op, value,
      id: String(++id).padStart(24, "0") };
    return playStored(r, b, state => odraz(state, b));
  }
  await op("role", 0);
  await op("ready");
  await op("ready");
  const old = r.shore.step;
  await assert.rejects(op("restore", 1));
  await op("pause", true);
  await assert.rejects(op("restore", 2));
  await assert.rejects(op("restore", 1, "d".repeat(48)));
  r.shore.score[0] = 4;
  r.players[0].name = "Nové jméno";
  const v = await op("restore", 1);
  assert.equal(v.players[0].name, "Nové jméno");
  assert.equal(v.paused, true);
  assert.equal(r.shore.score[0], 0);
  assert.notEqual(r.shore.step, old);
  assert.equal(odraz(r, { action: "sync", token, replay: "voss" }).arc.replay, undefined);
});

test("Každá role získá vlastní stopu a řešení ověří server", () => {
  for (const ch of [3, 11, 12]) {
    const task = taskFor(ch, 7);
    const q = { ch, task, roles: [0,1,2,3,4,5,6], skill: {}, solved: {} };
    const answer = task.order.map((_, j) => task.order.indexOf(j));
    const names = new Set();
    for (const i of q.roles) {
      assert.equal(manual(q, i).evidence.tool, undefined);
      q.skill[i] = true;
      const [name, cards] = manual(q, i).evidence.tool;
      names.add(name);
      assert.ok(cards.every(k => answer.includes(k)));
      assert.throws(() => solve(q, i, [...answer].reverse()), /pořadí/);
      assert.ok(solve(q, i, answer));
    }
    assert.equal(names.size, 7);
  }
});
