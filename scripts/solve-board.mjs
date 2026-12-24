import assert from "node:assert/strict";
import { stepBoard, verifyBoard, turn } from "../app/activities.js";

// Test fixtures only. Replay each solution through the same user controls.
export function solution(board) {
  const { kind, cells, target } = board;
  const moves = [];
  if (kind === "grid") {
    for (let mask = 1; mask < 512; mask++) {
      const trial = cells.map((_, i) => i).filter((i) => mask & (1 << i));
      if (verifyBoard(board, trial)) return trial;
    }
    throw Error("unsolvable grid");
  }
  if (kind === "wire") {
    const path =
      cells.length === 12
        ? [10, 12, 6, 12, 6, 9, 5, 5, 3, 10, 9, 3]
        : [5, 10].includes(cells[0])
          ? [10, 10, 12, 6, 10, 9, 3, 10, 10]
          : [12, 6, 12, 5, 5, 5, 3, 9, 3];
    for (let i = 0; i < cells.length; i++) {
      let current = cells[i];
      for (let n = 0; n < 4 && current !== path[i]; n++) {
        moves.push(i);
        current = turn(current);
      }
    }
  } else if (target) {
    target.forEach((v, i) => moves.push(i * 9 + v));
  } else {
    let values = cells;
    for (let i = 0; i < cells.length; i++) {
      if (values[i] === i) continue;
      const swap = i * 10 + values.indexOf(i);
      moves.push(swap);
      values = stepBoard(board, values, swap);
    }
  }
  return moves;
}
export async function playBoard(p) {
  const panel = p.locator(".activity");
  await panel.waitFor();
  const board = await p.evaluate(() => {
    const { room, actor } = JSON.parse(
      sessionStorage.getItem("festivalDemo:local"),
    );
    const player = room.players[actor];
    return player.quizBoard || player.task.board;
  });
  if (process.env.SHOTS)
    await p.screenshot({ path: "/tmp/game-" + board.kind + ".png" });
  const controls = panel.locator(
    ".propRows button,.cutBoard button,.relayGrid button",
  );
  let first = true;
  for (const move of solution(board)) {
    if (board.target) {
      const input = panel.locator("input").nth(Math.floor(move / 9));
      await input.focus();
      await input.press("Home");
      for (let i = 0; i < move % 9; i++) await input.press("ArrowRight");
    } else if (["films", "cut"].includes(board.kind)) {
      await controls.nth(Math.floor(move / 10)).click();
      await controls.nth(move % 10).click();
    } else await controls.nth(move).click();
    if (first && process.env.RELOAD_BOARD) {
      first = false;
      const snapshot = () =>
        panel
          .locator(".propRows button,.cutBoard button,.relayGrid button,input")
          .evaluateAll((nodes) =>
            nodes.map((el) => [
              el.innerHTML,
              el.style.backgroundPosition,
              el.dataset.lit,
              el.value,
            ]),
          );
      const before = await snapshot();
      await p.reload();
      await panel.waitFor();
      assert.deepEqual(await snapshot(), before);
    }
  }
  await panel.getByRole("button", { name: "Pokračovat", exact: true }).click();
  await panel.waitFor({ state: "detached" });
}
