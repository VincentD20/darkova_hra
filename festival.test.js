import { test } from "node:test";
import assert from "node:assert/strict";
import { room, play } from "./app/game.js";
import { point, route, spawn, target, walk, tile } from "./app/plan.js";

test("Každý návštěvník dosáhne svého cíle při běžných kolizích", () => {
  for (let i = 0; i < 6; i++) {
    const p = point(spawn[i]);
    for (let scene = 1; scene <= 3; scene++) {
      const path = route(p, target(scene, i));
      assert.ok(path.length > 0 && (path.length * 32) / 140 < 30);
      for (const step of path) {
        const dx = step.x - p.x,
          dy = step.y - p.y;
        walk(p, dx, dy, Math.hypot(dx, dy), false);
        assert.deepEqual(p, step);
      }
    }
  }
  for (const [x, y] of [
    [49, 13],
    [9, 25],
    [29, 25],
    [49, 25],
  ]) {
    assert.equal(tile(x, y), "locked");
    assert.equal(tile(x, y, true), "door");
  }
});
function game(count) {
  const r = room("0".repeat(48));
  r.story = true;
  r.tvKey = "a".repeat(48);
  const act = (i, action, params = {}, time = 100) =>
    play(
      r,
      {
        token: String(i).repeat(48),
        scene: r.festival?.scene,
        action,
        ...params,
      },
      time,
    );
  for (let i = 1; i <= count; i++) act(i, "join", { name: "Host " + i });
  act(0, "start");
  return { act, r };
}
for (const count of [4, 5, 6])
  test("Festival pro " + count + " hráčů, ochrana soukromí a hlasování", () => {
    const { act, r } = game(count);
    act(1, "travel");
    assert.equal(act(1, "interact").story.complete, false);
    for (let n = 1; n <= 3; n++) {
      for (let i = 1; i <= count; i++) {
        Object.assign(r.players[i - 1], target(n, i - 1));
        act(i, "interact");
        if (n === 2) act(i, "answer", { answer: 16 * (i + 1) });
      }
      assert.equal(r.festival.scene, n + 1);
    }
    assert.equal(
      r.players.every((p) => p.credit),
      true,
    );
    const tv = act("a", "sync");
    assert.equal(tv.story.memory, null);
    assert.equal(tv.story.role, null);
    assert.ok(!JSON.stringify(tv).includes("credit"));
    assert.notEqual(act(1, "sync").story.memory, act(2, "sync").story.memory);
    act(1, "ballot", { choice: 1 });
    act(1, "ballot", { choice: 0 });
    assert.equal(r.players[0].choice, 1);
    for (let i = 2; i <= count; i++)
      act(i, "ballot", { choice: i <= Math.ceil(count / 2) ? 1 : 0 });
    assert.equal(r.festival.scene, 5);
    assert.equal(act(0, "sync").story.independent, count === 5);
    assert.equal(r.festival.autonomy, count === 5 ? 2 : 1);
  });
test("Pauza pozastaví čas, při limitu dostanou hráči vzpomínku a bezpečnou volbu", () => {
  const { act } = game(4);
  act(0, "pause");
  assert.equal(act(1, "sync", {}, 700100).story.scene, 1);
  act(0, "pause", {}, 700100);
  assert.ok(act(1, "sync", {}, 1180100).story.memory);
  assert.equal(act(1, "sync", {}, 1300100).story.independent, false);
});
