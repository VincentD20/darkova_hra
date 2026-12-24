// Local simulation only. Never print personal content, even on failure.
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import {
  importEdition,
  decorateRoom,
  familyActions,
} from "../app/api/edition.js";
import { room, play } from "../app/game.js";
import { dialogue } from "../app/story.js";
import { solution } from "./solve-board.mjs";
import { consoleSpec } from "../app/consoles.js";
import { walkingRoute, walker, access, inReach, target } from "../app/plan.js";
const text = await readFile(process.env.FAMILY_DOCUMENT, "utf8");
for (const count of [4, 5, 6]) {
  let now = 100;
  const host = "0".repeat(48);
  const r = room(host);
  r.family = importEdition(text, false, "A\nB");
  r.story = true;
  r.tvKey = "a".repeat(48);
  function send(token, action = "sync", extra = {}) {
    const b = { token, action, scene: r.festival?.scene, ...extra };
    const v = play(r, b, now);
    decorateRoom(r, v);
    familyActions(r, v, b);
    return v;
  }
  for (let i = 0; i < count; i++)
    send(String(i + 1).repeat(48), "join", {
      invite: r.family.invite,
      familyProfileId: r.family.profiles[(i + count) % 7].id,
    });
  send(host, "start");
  const all = (action, params = {}) =>
    r.players.forEach((p) => send(p.token, action, params));
  function at(p, n, j) {
    const to = target(n, j);
    for (const step of walkingRoute(p, to, access(n))) {
      const dx = step.x - p.x,
        dy = step.y - p.y;
      walker(n)(p, dx, dy, Math.hypot(dx, dy));
    }
    assert.ok(inReach(p, to, n), "unreachable station " + n + "/" + j);
  }
  for (let n = 1; n <= 18; n++) {
    assert.equal(r.festival.scene, n);
    if ([4, 9, 14, 18].includes(n)) now += 30100;
    const tv = send(r.tvKey).story;
    assert.ok(
      !tv.memory && !tv.goal && !tv.task && !tv.role && !tv.results && !tv.gift,
    );
    for (const [i, p] of r.players.entries()) {
      const before = send(p.token).story;
      if ([11, 13, 16].includes(n))
        assert.ok(before.dialogue[1] === dialogue(r.festival, p)[1]);
      if (n === 4 || n === 12)
        assert.ok(before.memory === r.family.script[3].lines[i]);
      if (n === 16) assert.equal(before.interview.length, 4);
      if ([4, 9].includes(n)) {
        send(p.token, "ballot", { choice: 1 });
        continue;
      }
      if (n === 6) {
        send(p.token, "pledge", { faction: "free_ports" });
        continue;
      }
      if ([10, 12, 14, 15, 16, 18].includes(n)) {
        send(p.token, "decide", {
          choice: n === 18 ? count - 4 : n === 15 ? i % 3 : n === 12 ? 1 : 0,
          round: 0,
          witness: true,
        });
        continue;
      }
      const job = n === 11 || n === 13 || n === 17 ? i % 3 : i;
      if (n === 11 || n === 13) send(p.token, "job", { choice: job });
      at(p, n, job);
      send(p.token, "interact");
      if (n === 1 || n === 3) continue;
      if (n === 2) {
        send(p.token, "restore", { moves: solution(p.quizBoard) });
        send(p.token, "answer", { answer: r.family.quiz[i][2] });
        assert.ok(p.credit);
        continue;
      }
      send(p.token, "restore", { moves: solution(p.task.board) });
      if ([5, 7, 8].includes(n)) {
        assert.ok(!send(p.token).story.task.file.answer);
        const picks = p.task.file.answer;
        send(p.token, "linkEvidence", {
          picks: [picks[1], picks[0], picks[2]],
        });
        assert.ok(send(p.token).story.task.file.hint);
        send(p.token, "linkEvidence", { picks });
      }
      const t = send(p.token).story.task;
      const spec = consoleSpec(n, job, i);
      const order = p.task.order;
      const picks = order.map((_, j) => order.indexOf(j));
      send(
        p.token,
        "submit",
        spec
          ? { settings: order.map((j) => spec.answer[j]) }
          : { picks: t.ordered ? picks : picks.slice(0, 1) },
      );
      assert.ok(p.investigations?.[n], "failed task " + n);
    }
  }
  assert.equal(r.festival.ending, count - 4);
  assert.ok(send(host).story.epilogue);
  all("credits");
  assert.equal(r.festival.scene, 19);
  for (let round = 0; round < 2 && r.festival.winner == null; round++) {
    const answer = r.festival.duels[round][2];
    all("duel", { round, answer });
  }
  const winner = r.players[r.festival.winner];
  assert.ok(winner.winnerEligible);
  assert.ok(r.festival.rows.every((a) => a.personal === 60 && a.team === 20));
  assert.ok(
    send(winner.token, "claim", { index: 0 }).story.reward.selected === "A",
  );
  console.log("PASS", count, "players, all tasks, ending", count - 4);
}
