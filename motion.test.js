import test from "node:test";
import assert from "node:assert/strict";
import { consume, integrate } from "./app/motion.js";
import { move } from "./app/game.js";
import { walk } from "./app/plan.js";

test("Server přehraje i změny směru během prodlevy", () => {
  const player = { x: 816, y: 592, moved: 100 };
  const predicted = { ...player };
  const inputs = [
    [1, 0, 320],
    [0, -1, 240],
    [-1, 0, 310],
  ];
  for (const input of inputs) integrate(predicted, input, true, walk);
  consume(player, { inputs }, 1000, true, walk);
  assert.equal(player.x, predicted.x);
  assert.equal(player.y, predicted.y);
  assert.equal(player.budget, 30);
});
test("Požadavky ve stejném čase nepřidají rychlost, delší krok nepřeskočí zeď", () => {
  const player = { x: 300, y: 120, moved: 0 };
  const request = { inputs: [[1, 0, 3000]] };
  consume(player, request, 100, false, move);
  assert.equal(player.x, 321.5);
  consume(player, request, 100, false, move);
  assert.equal(player.x, 321.5);
  consume(player, request, 4000, false, move);
  assert.ok(player.x <= 457);
});
