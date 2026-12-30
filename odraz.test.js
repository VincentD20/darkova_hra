import test from "node:test";
import assert from "node:assert/strict";
import { odraz, practice } from "./app/api/odraz.js";
import { cast, rescue, rescueChoices, stakes } from "./app/api/odraz-story.js";
import { point, route, clear } from "./app/plan.js";
import { room, play } from "./app/game.js";
import { partyPack, decorateParty } from "./app/api/party.js";
import { shuffle } from "./app/api/edition.js";

import { jobs, inspected } from "./app/odraz-work.js";
const solutions = [
  [3, 6],
  [0, 0],
  [1, 0, 2],
  [1, 0, 2],
  [0, 0, 0, 0],
  [1, 0, 1, 0, 0],
  [0, 1, 5, 9, 10, 14, 15],
];
const host = "a".repeat(48),
  tv = "b".repeat(48);
function session(n, offset = 0) {
  const players = Array.from({ length: n }, (_, i) => String(i).repeat(48));
  const r =
    n === 1
      ? practice(players[0])
      : { ...room(host), offerShore: true, tvKey: tv, party: partyPack(shuffle) };
  if (n > 1) {
    players.forEach((token, i) => {
      const view = play(r, { action: "join", token, name: "P" + i });
      decorateParty(r, view);
      assert.ok(view.players[i].profile.title);
    });
    r.party.gifts = ["a", "b"];
    r.players[0].winnerEligible = false;
    odraz(r, { action: "sail", token: host, contest: true });
  }
  let counter = 0;
  const sync = (token) => odraz(r, { token, action: "sync" });
  const act = (token, op, value) => {
    const { step, revision } = r.shore;
    return odraz(r, {
      token,
      action: "shore",
      step,
      revision,
      op,
      value,
      id: (++counter).toString().padStart(24, "0"),
    });
  };
  function advance() {
    players.forEach((t) => act(t, "ready"));
    if (n > 1) act(host, "next");
  }
  players.forEach((t, i) => act(t, "role", (i + offset) % 7));
  advance();
  advance();
  function explore(first = "file") {
    const q = r.shore;
    if (sync(players[0]).arc.paths) {
      const count = sync(host).arc.paths.length;
      assert.equal(count, n < 6 ? 2 : 3);
      assert.throws(() => act(host, "routes"));
      players.forEach((t, i) => act(t, "route", i % count));
      act(host, "routes");
    }
    players.forEach((t, i) => {
      for (let j = 0; sync(t).field?.active; j++) {
        assert.ok(j < 4);
        const target = sync(t).field.sites[0],
          p = q.walkers[i];
        assert.ok(clear(target.x, target.y, sync(t).field.zone), target.name);
        assert.ok(
          route(p, target, sync(t).field.zone).length || (p.x === target.x && p.y === target.y),
          target.name,
        );
        Object.assign(p, { x: target.x, y: target.y });
        act(t, "streetVisit", 0);
      }
      if (sync(t).arc.mine.work) act(t, "inspect", solutions[q.roles[i]]);
      if (q.task) {
        const value = q.task.lines?.[i] ?? q.task.order.map((_, j) => q.task.order.indexOf(j));
        assert.throws(() => act(t, "solve", [...value].reverse()));
        act(t, "solve", value);
      }
      const choice = sync(t).arc.mine.choice;
      if (choice) act(t, "personal", q.ch === 1 ? first : choice[1][0]);
    });
  }
  return { r, sync, act, players, advance, explore };
}
const standard = {
  7: "public",
  9: "town",
  10: "listen",
  11: "free",
  14: "grid",
  20: "relay",
  21: "tools",
  22: "C",
};
for (const [n, ending] of [
  [1, "A"],
  [4, "C"],
  [5, "D"],
  [6, "B"],
  [7, "C"],
]) {
  test("Odraz · " + n + " · 22 kapitol a závěr " + ending, () => {
    const { r, sync, act, players, advance, explore } = session(n, 7 - n);
    for (let ch = 1; ch <= 22; ch++) {
      assert.equal(r.shore.ch, ch);
      if (n > 1 && ch < 16)
        assert.doesNotMatch(JSON.stringify(sync(tv)), /kryogenn|Leda|experiment|stále žij/i);
      explore();
      if (standard[ch]) {
        let answer = ch === 22 ? ending : standard[ch];
        if (ending === "D")
          answer = { 9: "voss", 11: "deny", 14: "records", 20: "evac", 21: "none" }[ch] ?? answer;
        if (n === 4 && ch === 7) {
          for (let round = 1; round <= 2; round++) {
            assert.equal(sync(host).arc.vote.round, round);
            players.forEach((t, i) => act(t, "vote", i % 2 ? "rin" : answer));
          }
          assert.throws(() => act(players[2], "vote", "rin"));
          act(players[0], "vote", answer);
        } else {
          if (ch === 22 && n === 6) {
            r.shore.votes[21] = "none";
            assert.throws(() => act(players[0], "vote", "C"));
          }
          players.forEach((t) => act(t, "vote", answer));
        }
        assert.equal(sync(players[0]).arc.vote.result[0], answer);
      }
      r.shore = JSON.parse(JSON.stringify(r.shore));
      advance();
    }
    assert.equal(sync(players[0]).arc.ch, 23);
    if (n > 1) {
      const award = sync(tv).arc.award;
      assert.notEqual(award.winner, 0);
      assert.deepEqual(award.options, []);
      assert.throws(() => act(players[0], "claim", 0));
      act(players[award.winner], "claim", 0);
      assert.equal(sync(tv).arc.award.gift, "a");
      assert.throws(() => act(players[award.winner], "claim", 1));
    }
  });
}
test("Odraz · soukromí, pozastavení, ověření vzdálenosti a opakovaný požadavek", () => {
  const { r, sync, act, players } = session(4);
  assert.throws(() => act(players[0], "streetVisit", 0));
  assert.throws(() => act(tv, "pause", true));
  act(host, "pause", true);
  assert.throws(() => act(players[0], "ready"));
  act(host, "pause", false);
  for (const t of [tv, host, players[1]]) assert.ok(!JSON.stringify(sync(t)).includes(cast[0].secret));
  const p = r.shore.walkers[0];
  Object.assign(p, point(cast[0].end));
  const b = {
    token: players[0],
    action: "shore",
    op: "streetVisit",
    id: "a".repeat(24),
    value: 0,
    step: r.shore.step,
    revision: r.shore.revision,
  };
  odraz(r, b);
  odraz(r, b);
  assert.ok(!JSON.stringify(sync(tv)).includes(cast[0].anomaly));
  act(players[0], "inspect", solutions[0]);
  act(players[0], "share", "note");
  assert.ok(JSON.stringify(sync(tv)).includes(cast[0].anomaly));
  assert.equal(sync(tv).arc.shared.length, 1);
});
test("Odraz · odpojení jednoho hráče nezablokuje společný krok", () => {
  const { r, sync, act, players, explore } = session(4);
  explore();
  assert.throws(() => act(host, "away", 3));
  r.players[3].last = 0;
  act(host, "away", 3);
  players.slice(0, 3).forEach((t) => act(t, "ready"));
  act(host, "next");
  assert.equal(sync(players[3]).arc.mine.name, "Nora");
  assert.ok(sync(players[3]).field.active);
});

import { cityPlan, cityTile, passage, witnesses } from "./app/odraz-world.js";
test("Všechny oblasti mají souvislou cestu i po uzavírkách a průchod se otevře až ve třetím dějství", () => {
  for (const key of ["city", "citySplit", "cityFall", "tunnels", "chamber"]) {
    const grid = cityPlan(key);
    const cells = new Set();
    grid.grid.forEach((row, y) =>
      row.forEach((_, x) => {
        if (cityTile(key, x, y) === "floor") cells.add(y * 81 + x);
      }),
    );
    const queue = [cells.values().next().value];
    cells.delete(queue[0]);
    for (const a of queue) for (const d of [1, -1, 81, -81]) if (cells.delete(a + d)) queue.push(a + d);
    assert.equal(cells.size, 0, key);
    for (const [name, x, y] of witnesses(grid.base, 17)) assert.equal(cityTile(key, x, y), "floor", name);
  }
  for (let ch = 1; ch < 16; ch++) assert.notEqual(passage("tunnels", ch)?.[4], "chamber");
  assert.equal(passage("tunnels", 16)[4], "chamber");
});
test("Snímek z výlohy má společnou verzi, starý přesun nezmění výsledek", () => {
  const { r, explore, act, players, advance, sync } = session(4);
  while (r.shore.ch < 6) {
    explore();
    advance();
  }
  explore();
  const q = r.shore;
  const first = [0, 1, 0];
  act(players[0], "tiles", first);
  assert.throws(() => act(players[1], "tiles", first));
  for (let k = 0; k < 6; k++) {
    const photo = sync(tv).arc.photo;
    if (photo.tiles[k] !== k) act(players[k % 4], "tiles", [k, photo.tiles.indexOf(k), photo.version]);
  }
  assert.ok(sync(tv).arc.reflection);
  assert.ok(q.reflection);
});
test("Oslovení obyvatele vyžaduje blízkost, zápis čte pouze tazatel", () => {
  const { r, sync, act, players } = session(4);
  assert.throws(() => act(players[0], "listen", "Pekařka"));
  Object.assign(r.shore.walkers[0], point([19, 5]));
  act(players[0], "listen", "Pekařka");
  assert.match(sync(players[0]).arc.mine.notes[0], /Pekařka/);
  for (const token of [tv, host, players[1]]) assert.doesNotMatch(JSON.stringify(sync(token)), /Pekařka/);
});

function atFerry(volunteers) {
  const game = session(4);
  const { r, explore, advance, act, sync, players } = game;
  explore();
  advance();
  const q = r.shore;
  for (const [i, t] of players.entries()) {
    for (let n = 0; n < 2; n++) {
      Object.assign(q.walkers[i], sync(t).field.sites[0]);
      act(t, "streetVisit", 0);
    }
    const task = sync(t).arc.mine.task;
    assert.equal(task.result, undefined);
    assert.equal(task.source, (i + 3) % 4);
    assert.ok(!task.fallback);
    act(t, "solve", q.task.lines[i]);
    assert.deepEqual(sync(t).arc.mine.task.pattern, task.pattern);
    act(t, "personal", i < volunteers ? "find" : "wait");
  }
  return game;
}
test("Odraz · po odpojení přebírá Adu druhý dobrovolník, skupina počká na návrat", () => {
  const { r, sync, act, players } = atFerry(2);
  assert.equal(sync(tv).field.guide, 0);
  assert.throws(() => act(players[2], "ready"));
  assert.throws(() => act(players[0], "streetVisit", 0));
  r.players[0].last = 0;
  act(host, "away", 0);
  r.shore = JSON.parse(JSON.stringify(r.shore));
  const field = sync(players[1]).field;
  assert.equal(field.guide, 1);
  assert.equal(field.active, true);
  assert.equal(field.verb, "Dovést k Miře");
  assert.ok(route(r.shore.walkers[1], field.sites[0], field.zone).length);
  Object.assign(r.shore.walkers[1], field.sites[0]);
  act(players[1], "streetVisit", 0);
  assert.equal(sync(tv).arc.escort, "family");
  assert.equal(sync(tv).field, undefined);
  players.slice(1).forEach((t) => act(t, "ready"));
  act(host, "next");
  assert.equal(sync(players[0]).arc.ch, 3);
  assert.match(sync(players[3]).arc.contacts[0][1], /lístek/);
  assert.equal(sync(players[3]).arc.mine.messages.length, 2);
  assert.doesNotMatch(JSON.stringify(sync(tv)), /Doporučuji počkat/);
});
test("Odraz · hlídka dokončí doprovod bez dalšího průvodce", () => {
  const { r, sync, act, players } = atFerry(1);
  r.players[0].last = 0;
  act(host, "away", 0);
  assert.equal(sync(tv).arc.escort, "patrol");
  players.slice(1).forEach((t) => act(t, "ready"));
  act(host, "next");
  assert.match(sync(players[3]).arc.contacts[0][1], /hlídky/);
});
test("Odraz · oznámené ztráty odpovídají výsledku při všech kombinacích záloh", () => {
  for (const ally of ["voss", "union", "town"])
    for (const inside of ["inside", "rin", "public"])
      for (const listen of ["listen", "go"])
        for (const trust of ["loyal", "alone"])
          for (const reunion of ["family", "patrol"])
            for (const resistance of ["free", "deny", "leave"]) {
              const q = {
                votes: { 7: inside, 9: ally, 10: listen, 11: resistance },
                personal: [{ 14: trust }],
                reunion,
              };
              for (const [id, , description] of rescueChoices(q).slice(1)) {
                q.votes[20] = id;
                const { hospital, routes, tram } = rescue(q);
                assert.ok([hospital, routes, tram].filter(Boolean).length < 3);
                assert.equal(description.includes("operační sál"), !hospital);
                assert.equal(description.includes("spojení regionů"), !routes);
                assert.equal(description.includes("evakuační tramvaje"), !tram);
                assert.equal(stakes(q).routes, routes);
                if (id === "hospital")
                  assert.equal(routes, reunion === "family" && listen === "listen" && resistance === "free");
              }
            }
});
import { initialTurns, localCircuit } from "./app/odraz-circuit.js";
import { solve } from "./app/api/odraz-tasks.js";
test("Odraz · ruční obejití jádra oběma cestami náleží jen do poslední mise", () => {
  const q = { ch: 21 };
  const top = [1, 1, 2, 3, 0, 0, 2, 0, 0],
    bottom = [0, 0, 3, 2, 0, 1, 0, 1, 3];
  for (const bypass of [top, bottom]) {
    assert.ok(solve(q, 0, { bypass }));
    assert.equal(localCircuit(bypass).powered.length, 5);
    assert.equal(solve({ ch: 3 }, 0, { bypass }), false);
  }
  for (const bypass of [initialTurns, [], [...top, 1], top.map(() => 0), top.map((x) => String(x))]) {
    assert.equal(solve(q, 0, { bypass }), false);
  }
});
test("Profese · server ověřuje práci na místě a soukromé nálezy před rozhodnutím", () => {
  const { r, players, act, sync } = session(7);
  for (const [role, t] of players.entries()) {
    const answer = solutions[role];
    assert.throws(() => act(t, "inspect", answer));
    Object.assign(r.shore.walkers[role], sync(t).field.sites[0]);
    act(t, "streetVisit", 0);
    assert.equal(sync(t).arc.mine.work, cast[role].place);
    assert.equal(sync(t).arc.mine.note, undefined);
    assert.equal(sync(t).arc.mine.messages.length, 0);
    assert.equal(sync(t).arc.mine.choice, undefined);
    assert.throws(() => act(t, "personal", "file"));
    assert.throws(() => act(t, "share", "note"));
    assert.throws(() => act(t, "ready"));
    for (const bad of [null, {}, [], jobs[role].start, [...answer, 1], answer.map(String)]) {
      assert.throws(() => act(t, "inspect", bad));
    }
    act(t, "skill");
    assert.equal(sync(t).arc.mine.insight, jobs[role].hint);
    if (role === 0) {
      act(t, "share", "secret");
      assert.equal(sync(tv).arc.shared.at(-1).text, cast[role].secret);
      assert.throws(() => act(t, "ready"));
    }
    act(t, "inspect", answer);
    assert.throws(() => act(t, "inspect", answer));
    assert.equal(sync(t).arc.mine.note, cast[role].anomaly);
    assert.equal(sync(t).arc.mine.insight, undefined);
    for (const peer of [tv, host, players[(role + 1) % 7]])
      assert.ok(!JSON.stringify(sync(peer)).includes(cast[role].anomaly));
    act(t, "personal", "copy");
    assert.throws(() => act(t, "compare"));
  }
  assert.equal(sync(tv).arc.teamTask.done, 7);
  assert.equal(inspected(6, [0, 1, 5, 9, 10, 11, 15]), false);
  assert.equal(inspected(6, [0, 15]), false);
  assert.equal(inspected(6, [0, 1, 5, 9, 10, 6, 7, 11, 15]), false);
});
test("Profese · rozehraná starší místnost nevyžaduje nové úkoly", () => {
  const { r, explore, advance } = session(4);
  delete r.shore.workplaces;
  explore();
  advance();
  assert.equal(r.shore.ch, 2);
});
for (const n of [1, 4])
  test("Kopie a páska · porovnání je dobrovolné, počet hráčů " + n, () => {
    const { r, explore, advance, sync, act, players } = session(n);
    for (let c = 1; c < 6; c++) {
      explore("copy");
      advance();
    }
    explore();
    const q = r.shore;
    assert.equal(stakes(q).records, false);
    assert.equal(sync(players[0]).arc.mine.copy, "private");
    if (n > 1) assert.doesNotMatch(JSON.stringify(sync(tv)), /L–17/);
    act(players[0], "compare");
    assert.throws(() => act(players[0], "compare"));
    if (n > 1) {
      assert.equal(stakes(q).records, false);
      assert.equal(sync(players[1]).arc.mine.copy, "private");
      act(players[1], "compare");
      assert.match(sync(tv).arc.comparison, /L–17/);
    }
    assert.equal(stakes(q).records, true);
    assert.equal(sync(players[0]).arc.mine.copy, "shared");
    advance();
    assert.throws(() => act(players[0], "compare"));
    assert.equal(stakes(r.shore).records, true);
  });
test("Páska · osobní vzpomínka vznikne až na vyžádání, sdílení je samostatné", () => {
  const { r, explore, advance, sync, act, players } = session(4);
  assert.throws(() => act(players[0], "remember"));
  while (r.shore.ch < 6) {
    explore();
    advance();
  }
  assert.throws(() => act(players[0], "remember"));
  explore();
  assert.throws(() => act(players[0], "share", "memory"));
  act(players[0], "remember");
  const memory = sync(players[0]).arc.mine.memory;
  assert.match(memory, /Lea/);
  for (const other of [tv, host, players[1]]) assert.ok(!JSON.stringify(sync(other)).includes(memory));
  act(players[0], "share", "memory");
  assert.equal(sync(tv).arc.shared.at(-1).text, memory);
  assert.throws(() => act(players[0], "share", "memory"));
  advance();
  assert.ok(sync(players[0]).arc.mine.notes.includes(memory));
});
test("Překážka na místě uložené postavy ani uzavírka při postupu ji neuvězní", () => {
  const { r, act, sync, players, explore, advance } = session(4);
  const q = r.shore;
  delete q.workplaces;
  Object.assign(q.walkers[0], point([33, 25]));
  const untouched = { ...q.walkers[1] };
  sync(players[0]);
  assert.ok(clear(q.walkers[0].x, q.walkers[0].y, "city"));
  assert.deepEqual(q.walkers[1], untouched);
  while (q.ch < 7) {
    explore();
    advance();
  }
  explore();
  for (const t of players) act(t, "vote", "public");
  Object.assign(q.walkers[0], point([39, 17]));
  advance();
  assert.ok(clear(q.walkers[0].x, q.walkers[0].y, "citySplit"));
  assert.ok(route(q.walkers[0], sync(players[0]).field.sites[0], "citySplit").length);
});
