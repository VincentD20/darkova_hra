import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCase, checkCase } from "./app/casework.js";
import { investigate, taskView } from "./app/investigation.js";

for (const scene of [5, 7, 8]) {
  test(
    "Rekonstrukce S0" + scene + " vyžaduje tři různé stopy a správné přiřazení",
    () => {
      const task = { file: makeCase(scene) };
      const [a, b, c] = task.file.answer;
      for (const picks of [
        undefined,
        [],
        [a, b],
        [a, a, a],
        [-1, b, c],
        [a, b, 4],
      ]) {
        checkCase(task, picks);
        assert.ok(task.file && !task.file.attempts);
      }
      checkCase(task, [b, a, c]);
      assert.equal(task.file.attempts, 1);
      checkCase(task, [a, b, c]);
      assert.equal(task.file, undefined);
    },
  );
}
test("Hráč před ověřením stop nedostane řešení a nemůže rovnou odevzdat závěr", () => {
  const p = {};
  const act = (action, picks) =>
    investigate(p, 0, 5, { action, picks }, 100, true, null, null, true);
  act("interact");
  const answer = p.task.file.answer;
  act("linkEvidence", answer);
  assert.ok(p.task.file);
  delete p.task.board;
  const view = taskView(p, 0, 5, 100);
  assert.equal(view.file.answer, undefined);
  assert.equal(view.options, undefined);
  const choice = [p.task.order.indexOf(0)];
  act("submit", choice);
  assert.ok(!p.complete);
  act("linkEvidence", answer);
  assert.ok(taskView(p, 0, 5, 100).options);
  act("submit", choice);
  assert.ok(p.complete && p.investigations[5]);
});
