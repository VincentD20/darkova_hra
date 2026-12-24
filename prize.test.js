import { test } from "node:test";
import assert from "node:assert/strict";
import { finishScene, duel } from "./app/campaign.js";
function finalRound() {
  const r = {
    family: {},
    festival: { scene: 18, epilogue: true },
    players: [0, 1, 2, 3].map((i) => ({
      name: "Test " + i,
      team: i % 2,
      winnerEligible: i !== 0,
      investigations: i === 0 ? { 5: true, 7: true, 8: true } : {},
    })),
  };
  return r;
}
test("Nejvyšší skóre mimo soutěž zůstává na tabuli, cenu získá nejlepší způsobilý hráč", () => {
  const r = finalRound();
  r.players[2].investigations[5] = true;
  finishScene(r, 100);
  assert.equal(r.festival.rows[0].i, 0);
  assert.equal(r.festival.winner, 2);
});
test("Obě kola rozstřelu používají správnost, hráči mimo soutěž nerozhodují", () => {
  const r = finalRound(),
    f = r.festival;
  finishScene(r, 100);
  assert.deepEqual(f.contenders, [1, 2, 3]);
  for (let round = 0; round < 2; round++) {
    const [prompt, options, right] = f.duels[round];
    const nums = prompt.match(/\d+/g).map(Number);
    assert.equal(+right, nums[3] + nums[1] - nums[0]);
    assert.equal(new Set(options).size, 4);
    for (const i of [0, 1, 2, 3]) {
      duel(
        r,
        {
          scene: 19,
          round,
          action: "duel",
          answer:
            i === 3 || round === 0 ? right : options.find((x) => x !== right),
        },
        i,
        100 + round * 5000 + i * 500,
      );
    }
  }
  assert.equal(f.winner, 3);
  assert.ok(!f.lot);
});
test("Po dvou shodných kolech se losuje pouze mezi způsobilými", () => {
  const r = finalRound(),
    f = r.festival;
  finishScene(r, 100);
  for (const round of [0, 1]) duel(r, {}, -1, 20100 + 20000 * round);
  assert.ok(f.lot && [1, 2, 3].includes(f.winner));
});
