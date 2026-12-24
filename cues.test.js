import test from "node:test";
import assert from "node:assert/strict";
import { cueFor } from "./app/cues.js";
import { point } from "./app/plan.js";

const view = (scene, story = {}, x = 16) => ({
  story: { scene, canMove: true, ...story },
  players: [point([x, 16])],
  me: 0,
});
test("Dveře znějí pouze při průchodu, ne při synchronizaci či skoku", () => {
  const room = view(2, {}, 17),
    door = view(2, {}, 18),
    hall = view(2, {}, 19);
  assert.equal(cueFor(room, door), "open");
  assert.equal(cueFor(door, door), undefined);
  assert.equal(cueFor(door, hall), "close");
  assert.equal(cueFor(view(2, {}, 4), door), undefined);
  assert.equal(cueFor(room, { ...door, paused: true }), undefined);
});
test("Soukromá odezva úkolu a veřejné události se neopakují", () => {
  const task = view(5, { task: {} }),
    result = view(6, { previousSuccess: false });
  assert.equal(cueFor(view(5), task), "terminal");
  assert.equal(cueFor(task, result), "failure");
  assert.equal(cueFor(result, result), undefined);
  assert.equal(cueFor(view(9), view(10)), "alarm");
  assert.equal(cueFor(view(14), view(15)), "reveal");
  const final = view(19, { results: { winner: 0 } });
  assert.equal(cueFor(view(19), final), "winner");
  assert.equal(cueFor(final, final), undefined);
  assert.equal(cueFor(view(5), { ...task, me: 1 }), undefined);
});
