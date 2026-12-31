import test from "node:test";
import assert from "node:assert/strict";
import { odraz, practice } from "./app/api/odraz.js";
import { filmFor } from "./app/odraz-cuts.js";
import { guidance, readyBoard, adjust } from "./app/api/odraz-rescue.js";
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
function session(n, offset = 0, casting = false) {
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
    if (r.shore.cut) {
      players.forEach((t) => act(t, "ready"));
      if (n > 1) act(host, "next");
    }
  }
  if (casting) return { r, players, act, sync, advance };
  players.forEach((t, i) => act(t, "role", (i + offset) % 7));
  advance();
  advance();
  function explore(first = "file", stopAtTask = false) {
    const q = r.shore;
    if (sync(players[0]).arc.paths) {
      const count = sync(players[0]).arc.paths.length;
      assert.equal(count, q.dispatch && q.ch === 20 ? 3 : n < 6 ? 2 : 3);
      assert.throws(() => act(host, "routes"));
      players.forEach((t, i) => act(t, "route", i % count));
      if (n > 1) act(host, "routes");
    }
    players.forEach((t, i) => {
      for (let j = 0; sync(t).field?.active; j++) {
        assert.ok(j < 4);
        const target = sync(t).field.sites[0],
          p = q.walkers[i];
        assert.ok(clear(p.x, p.y, sync(t).field.zone), "volný vstup · " + target.name);
        assert.ok(clear(target.x, target.y, sync(t).field.zone), target.name);
        assert.ok(
          route(p, target, sync(t).field.zone).length || (p.x === target.x && p.y === target.y),
          target.name,
        );
        Object.assign(p, { x: target.x, y: target.y });
        act(t, "streetVisit", 0);
      }
      if (sync(t).arc.mine.work) act(t, "inspect", solutions[q.roles[i]]);
      if (q.reels) act(t, "align", q.reels.slates[i]);
      if (sync(t).arc.mine.board) repair(sync, act, t);
      if (stopAtTask) return;
      if (q.task?.sheets) {
        const mine = q.task.sheets[i % 2],
          other = q.task.sheets[1 - (i % 2)];
        const diff = mine.map((id, k) => (other.includes(id) ? -1 : k)).filter((k) => k >= 0);
        assert.equal(diff.length, 2);
        assert.throws(() => act(t, "solve", [diff[0], diff[0]]));
        act(t, "solve", diff.reverse());
      } else if (q.task) {
        const value = q.task.lines?.[i] ?? q.task.order.map((_, j) => q.task.order.indexOf(j));
        assert.throws(() => act(t, "solve", [...value].reverse()));
        act(t, "solve", value);
      }
      const choice = sync(t).arc.mine.choice;
      if (choice) act(t, "personal", q.ch === 1 ? first : choice[1][0]);
    });
    if (q.reels)
      players.forEach((t) => {
        act(t, "screen", 1);
        act(t, "screen", 2);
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
      if (ch === 12 && n > 1) assert.match(sync(tv).arc.discovery, /Vyvolených/);
      if (ch === 15) {
        const note = sync(players[0]).arc.mine.note;
        assert.match(note, /Obálka/);
        if (n > 1)
          for (const token of [tv, host, players[1]]) assert.ok(!JSON.stringify(sync(token)).includes(note));
      }
      if (ch === 17) assert.match(sync(players[0]).arc.mine.note, /Ledin záznam/);
      if (ch === 21) {
        const first = players[0];
        assert.throws(() => act(first, "askCore", 12));
        act(first, "askCore", 1);
        const line = sync(first).arc.mine.core[1].answer;
        assert.ok(line);
        assert.throws(() => act(first, "askCore", 1));
        r.shore = JSON.parse(JSON.stringify(r.shore));
        assert.equal(sync(first).arc.mine.core[1].answer, line);
        if (n > 1) for (const t of [host, tv, players[1]]) assert.ok(!JSON.stringify(sync(t)).includes(line));
      }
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
    assert.equal(sync(players[0]).arc.closing.code, ending);
    assert.throws(() => act(players[0], "endingPage", 2));
    assert.throws(() => act(players[0], "askCore", 0));
    if (n > 1) {
      assert.throws(() => act(tv, "endingPage", 1));
      assert.throws(() => act(players[r.shore.winner], "claim", 0));
      assert.equal(sync(tv).arc.award, undefined);
    }
    for (let page = 1; page <= 5; page++) {
      players.forEach((t) => act(t, "endingPage", page));
      if (n > 1) {
        assert.equal(sync(tv).arc.closing.page, page - 1);
        act(host, "endingPage", page);
        assert.equal(sync(tv).arc.closing.page, page);
      }
      r.shore = JSON.parse(JSON.stringify(r.shore));
      for (const [k, t] of players.entries()) {
        const f = sync(t).arc.closing;
        assert.equal(f.page, page);
        assert.ok(f.lines.every(Boolean));
        if (page === 3) {
          assert.ok(f.title.includes(cast[r.shore.roles[k]].name));
          if (n > 1) assert.ok(!JSON.stringify(sync(tv)).includes(f.lines[0]));
        }
      }
    }
    assert.throws(() => act(players[0], "endingPage", 6));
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
  for (const key of ["city", "citySplit", "cityFall", "tunnels", "chamber", "lumen", "hall"]) {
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
  assert.ok(sync(tv).arc.cut);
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
  assert.ok(sync(tv).arc.cut);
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
  delete q.cinema;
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

function atCinema(n = 4) {
  const s = session(n),
    { r, act, sync, explore, advance, players } = s;
  while (r.shore.ch < 6) {
    explore();
    advance();
  }
  for (const [i, t] of players.entries()) {
    assert.throws(() => act(t, "align", r.shore.reels.slates[i]));
    for (const deck of ["tunnels", "city", "lumen"]) {
      const f = sync(t).field;
      assert.equal(f.deck, deck);
      if (deck === "lumen") assert.equal(f.sites[0].name, "Stůl " + (i + 1));
      Object.assign(r.shore.walkers[i], f.sites[0]);
      act(t, "streetVisit", 0);
    }
  }
  return s;
}
test("LUMEN · předlohy, návrat, individuální projekce a společná TV", () => {
  const { r, players, act, sync, advance } = atCinema(7);
  const q = r.shore;
  const [first, second] = players;
  const mine = sync(first).arc.mine;
  assert.equal(mine.reel.reference, undefined);
  assert.equal(mine.note, undefined);
  assert.equal(mine.log, null);
  assert.equal(sync(tv).arc.photo, undefined);
  assert.ok(!JSON.stringify(sync(tv)).includes(cast[0].forecast));
  assert.throws(() => act(first, "remember"));
  assert.throws(() => act(first, "transmit", 3));
  assert.throws(() => act(first, "screen", 1));
  assert.throws(() => act(first, "align", [0, 0]));
  act(first, "transmit", 1);
  assert.deepEqual(sync(second).arc.mine.reel.reference, mine.reel.clue);
  assert.throws(() => act(first, "transmit", 1));
  act(first, "skill");
  assert.deepEqual(sync(first).arc.mine.reel.reference, q.reels.slates[0]);
  for (const [i, t] of players.entries()) {
    assert.throws(() => act(t, "ready"));
    act(t, "align", q.reels.slates[i]);
    assert.throws(() => act(t, "align", q.reels.slates[i]));
    assert.throws(() => act(t, "ready"));
  }
  assert.equal(sync(tv).arc.projection.page, 0);
  assert.throws(() => act(first, "screen", 2));
  act(first, "screen", 1);
  act(host, "screen", 1);
  r.shore = JSON.parse(JSON.stringify(r.shore));
  assert.equal(sync(tv).arc.projection.page, 1);
  assert.equal(sync(first).arc.projection.page, 1);
  assert.equal(sync(second).arc.projection.page, 0);
  assert.throws(() => act(first, "remember"));
  assert.equal(sync(first).arc.mine.log, null);
  assert.equal(sync(first).arc.photo, undefined);
  assert.ok(!JSON.stringify(sync(first)).includes(cast[0].forecast));
  act(first, "screen", 0);
  players.forEach((t) => {
    act(t, "screen", 1);
    act(t, "screen", 2);
  });
  advance();
  assert.equal(sync(first).arc.ch, 7);
  assert.equal(sync(first).field.deck, "lumen");
  assert.equal(sync(first).field.sites[0].name, "Vysílač");
});
test("LUMEN · po odpojení se vodítka přerozdělí i již hotovým hráčům", () => {
  const { r, players, act, sync } = atCinema();
  const [first, second, third, last] = players;
  act(first, "align", r.shore.reels.slates[0]);
  r.players[1].last = 0;
  act(host, "away", 1);
  assert.throws(() => act(first, "transmit", 1));
  assert.equal(sync(third).arc.mine.reel.source, 0);
  assert.equal(sync(first).arc.mine.reel.other, 2);
  act(first, "transmit", 2);
  act(third, "align", sync(third).arc.mine.reel.reference);
  assert.equal(sync(tv).arc.restoring, true);
  r.players[3].last = 0;
  act(host, "away", 3);
  assert.equal(sync(tv).arc.projection.page, 0);
  assert.equal(sync(third).arc.mine.note, undefined);
  act(third, "screen", 1);
  act(third, "screen", 2);
  assert.equal(sync(third).arc.mine.note, cast[2].forecast);
  assert.throws(() => act(second, "screen", 1));
  assert.throws(() => act(last, "align", r.shore.reels.slates[3]));
});
test("LUMEN · odpověď na vzpomínku uvidí jen příjemce, zůstane i doma", () => {
  const { r, players, explore, advance, act, sync } = session(4);
  while (r.shore.ch < 6) {
    explore();
    advance();
  }
  explore();
  const [a, b, c] = players;
  act(a, "remember");
  assert.throws(() => act(b, "reply", [0, 0]));
  act(a, "share", "memory");
  assert.throws(() => act(a, "reply", [0, 0]));
  assert.throws(() => act(b, "reply", [0, 3]));
  const text = sync(b).arc.mine.replyTo[0].answers[1];
  act(b, "reply", [0, 1]);
  assert.throws(() => act(b, "reply", [0, 0]));
  assert.deepEqual(sync(a).arc.mine.letters, [{ from: 1, text }]);
  assert.deepEqual(sync(c).arc.mine.letters, []);
  assert.doesNotMatch(JSON.stringify(sync(tv)), /letters|odpověď|replyTo/);
  advance();
  while (r.shore.ch < 10) {
    explore();
    if (standard[r.shore.ch]) players.forEach((t) => act(t, "vote", standard[r.shore.ch]));
    advance();
  }
  assert.deepEqual(sync(a).arc.mine.letters, [{ from: 1, text }]);
  assert.deepEqual(sync(c).arc.mine.letters, []);
});
test("U stolu · soukromá karta, pantomima, předání role a dobrovolný konec", () => {
  const { r, explore, advance, sync, act, players } = session(7);
  const [a, b, c] = players;
  assert.equal(sync(a).arc.live, undefined);
  explore();
  assert.equal(new Set(players.map((t) => sync(t).arc.live.card)).size, 7);
  assert.equal(sync(tv).arc.live.card, undefined);
  advance();
  explore();
  advance();
  assert.throws(() => act(a, "live", [0, "act"]));
  explore();
  act(a, "live", [0, "act"]);
  const secret = sync(a).arc.live.card;
  assert.ok(secret);
  assert.throws(() => act(b, "live", [0, "act"]));
  assert.throws(() => act(b, "live", [0, "show"]));
  for (const t of [tv, host, b, c]) assert.ok(!JSON.stringify(sync(t)).includes(secret));
  r.shore = JSON.parse(JSON.stringify(r.shore));
  assert.equal(sync(a).arc.live.card, secret);
  act(a, "live", [0, "show"]);
  assert.equal(sync(tv).arc.live.card, secret);
  act(c, "live", [0, "again"]);
  assert.throws(() => act(b, "live", [0, "act"]));
  act(b, "live", [1, "act"]);
  assert.notEqual(sync(b).arc.live.card, secret);
  r.players[1].last = 0;
  act(host, "away", 1);
  act(c, "live", [2, "act"]);
  assert.equal(sync(tv).arc.live.card, undefined);
  assert.ok(sync(c).arc.live.card);
  assert.deepEqual(sync(tv).arc.live.turns, [2]);
  act(c, "live", [2, "leave"]);
  assert.deepEqual(sync(tv).arc.live.turns, []);
  assert.equal(r.shore.score[0], r.shore.score[2]);
  players.filter((t) => t !== b).forEach((t) => act(t, "ready"));
  act(host, "next");
  assert.equal(sync(tv).arc.ch, 4);
  assert.equal(sync(tv).arc.live, undefined);
});
test("U stolu · domluva gesty, popisem a poklepem, debata obrací preference", () => {
  const { r, explore, advance, sync, act, players } = session(4);
  const [a, b, c] = players;
  const modes = { 8: /gesta/, 14: /popisy/, 20: /klepnutí/ };
  for (let ch = 1; ch <= 20; ch++) {
    explore();
    const live = sync(tv).arc.live;
    assert.equal(!!live, [1, 3, 5, 9, 10].includes(ch));
    if (ch === 9) {
      act(a, "live", [0, 0]);
      assert.throws(() => act(b, "live", [0, 0]));
      act(b, "live", [0, 1]);
      assert.throws(() => act(c, "live", [0, 1]));
      assert.deepEqual(sync(tv).arc.live.sides, [live.topics[1], live.topics[0]]);
      act(a, "live", [0, "leave"]);
      assert.deepEqual(sync(tv).arc.live.sides, [live.topics[0]]);
    }
    if (modes[ch]) {
      const t = sync(a).arc.mine.task;
      assert.match(t.method.receive, modes[ch]);
      assert.deepEqual(
        t.pattern,
        r.shore.task.lines[1].map((k) => t.labels[k]),
      );
      assert.equal(t.fallback, null);
      assert.equal(sync(tv).arc.mine, undefined);
      act(b, "skill");
      assert.ok(sync(b).arc.mine.insight.includes(t.pattern.join(" ")));
    }
    if (standard[ch]) players.forEach((t) => act(t, "vote", standard[ch]));
    advance();
  }
});
test("Sólo nemá prázdné výzvy a rozehrané rozvody používají původní znaky", () => {
  const { r, explore, advance, sync, act, players } = session(1);
  for (let ch = 1; ch <= 8; ch++) {
    explore();
    const a = sync(players[0]).arc;
    assert.equal(a.live, undefined);
    if (ch === 8) {
      assert.equal(a.mine.task.method, undefined);
      assert.equal(a.mine.task.fallback.length, 4);
    }
    if (standard[ch]) act(players[0], "vote", standard[ch]);
    advance();
  }
});

test("Na řadě je dvojice na místě, po předání signálu se vystřídá", () => {
  const { r, explore, advance, sync, act, players } = session(4);
  explore();
  advance();
  for (const [i, t] of players.entries()) {
    while (sync(t).field?.active) {
      Object.assign(r.shore.walkers[i], sync(t).field.sites[0]);
      act(t, "streetVisit", 0);
    }
    if (i === 0) assert.equal(sync(t).arc.signal, undefined);
  }
  for (let i = 0; i < 4; i++) {
    const to = (i + 1) % 4;
    assert.deepEqual(sync(tv).arc.signal, { from: i, to });
    assert.deepEqual(sync(players[i]).arc.signal, { from: i, to });
    act(players[to], "solve", r.shore.task.lines[to]);
  }
  assert.equal(sync(tv).arc.signal, undefined);
});
function atHall(n = 4, legacy = false) {
  const game = session(n);
  const { r, explore, advance, act, sync, players } = game;
  if (legacy) delete r.shore.hall;
  while (r.shore.ch < 9) {
    explore();
    if (r.shore.ch === 7) players.forEach((t) => act(t, "vote", "public"));
    advance();
  }
  for (const [i, t] of players.entries()) {
    assert.equal(sync(t).field.sites[0].name, "Radnice");
    Object.assign(r.shore.walkers[i], sync(t).field.sites[0]);
    act(t, "streetVisit", 0);
    if (!legacy) {
      assert.equal(sync(t).field.deck, "hall");
      assert.equal(sync(t).field.sites[0].name, i % 2 ? "Pod Hodinami" : "U Kanálu");
      assert.throws(() => act(t, "solve", [0, 1]));
      Object.assign(r.shore.walkers[i], sync(t).field.sites[0]);
      act(t, "streetVisit", 0);
    }
  }
  return game;
}
test("Radnice · dvě vydání, odpovědi a hlasování až po společném ověření", () => {
  const { r, players, act, sync, advance } = atHall();
  const [a, b] = players;
  const left = sync(a).arc.mine.task,
    right = sync(b).arc.mine.task;
  assert.equal(left.copy, undefined);
  assert.equal(right.copy, undefined);
  assert.deepEqual(left.peers, [1, 3]);
  assert.equal(sync(tv).arc.vote, undefined);
  assert.throws(() => act(a, "vote", "town"));
  assert.equal(sync(host).arc.mine, undefined);
  assert.equal(new Set([...left.profiles, ...right.profiles].map((x) => x.name)).size, 7);
  for (const entry of left.profiles) assert.ok(!JSON.stringify(sync(tv)).includes(entry.name));
  r.shore = JSON.parse(JSON.stringify(r.shore));
  assert.deepEqual(sync(a).arc.mine.task, left);
  act(b, "skill");
  assert.deepEqual(
    sync(b).arc.mine.task.copy,
    left.profiles.map((x) => x.name),
  );
  assert.equal(sync(a).arc.mine.task.copy, undefined);
  for (const [i, t] of players.entries()) {
    const names = (i % 2 ? left : right).profiles.map((x) => x.name);
    const items = sync(t).arc.mine.task.profiles;
    const ids = items.flatMap((x, k) => (names.includes(x.name) ? [] : [k]));
    const same = items.findIndex((x) => names.includes(x.name));
    assert.throws(() => act(t, "solve", [ids[0], same]));
    assert.throws(() => act(t, "solve", [ids[0], 100]));
    act(t, "solve", ids);
    assert.ok(sync(t).arc.mine.note.includes(items[ids[0]].name));
    assert.throws(() => act(t, "solve", ids));
  }
  assert.match(sync(tv).arc.text, /sedm jmen/);
  players.forEach((t) => act(t, "vote", "town"));
  advance();
  assert.equal(sync(a).field.sites[0].name, "Schody na náměstí");
  Object.assign(r.shore.walkers[0], sync(a).field.sites[0]);
  act(a, "streetVisit", 0);
  assert.equal(sync(a).field.sites[0].name, "Sousedská výdejna");
  assert.ok(sync(a).arc.mine.notes.some((x) => x.includes("U Kanálu")));
});
test("Radnice · po odpojení celé druhé ulice dostanou hráči kopii, sólo také", () => {
  for (const n of [4, 1]) {
    const { r, players, act, sync } = atHall(n);
    for (let i = 1; i < n; i += 2) {
      r.players[i].last = 0;
      act(host, "away", i);
    }
    const sheet = sync(players[0]).arc.mine.task;
    assert.equal(sheet.copy.length, 5);
    assert.equal(sheet.profiles.filter((x) => !sheet.copy.includes(x.name)).length, 2);
  }
});
test("Rozehraná místnost bez interiéru radnice hlasuje přímo u budovy", () => {
  const { players, sync } = atHall(4, true);
  assert.equal(sync(players[0]).arc.deck, "city");
  assert.ok(sync(tv).arc.vote);
  assert.equal(sync(players[0]).arc.mine.task, undefined);
});

function repair(sync, act, t) {
  let b = sync(t).arc.mine.board;
  for (let k = 0; !b.ready; k++) {
    assert.ok(k < 16);
    act(t, "skill");
    b = sync(t).arc.mine.board;
    act(t, "repair", [b.version, b.tip]);
    assert.throws(() => act(t, "repair", [b.version, b.tip]));
    b = sync(t).arc.mine.board;
  }
  act(t, "repair", [b.version, "connect"]);
  assert.equal(sync(t).arc.mine.board, undefined);
}
function emergency(n, legacy = false) {
  const game = session(n),
    { r, players, act, explore, advance } = game;
  if (legacy) delete r.shore.dispatch;
  while (r.shore.ch < 20) {
    explore();
    if (standard[r.shore.ch]) players.forEach((t) => act(t, "vote", standard[r.shore.ch]));
    advance();
  }
  return game;
}
test("Druhý pád · sedm odboček, doprovod a výpadek při opravě", () => {
  const { r, players, sync, act, advance } = emergency(7);
  players.forEach((t, i) => act(t, "route", i % 3));
  act(host, "routes");
  for (const [i, t] of players.entries()) {
    const visit = () => {
      const f = sync(t).field,
        w = r.shore.walkers[i],
        goal = f.sites[0];
      assert.ok(route(w, goal, f.zone).length || (w.x === goal.x && w.y === goal.y), goal.name);
      Object.assign(w, goal);
      act(t, "streetVisit", 0);
    };
    assert.throws(() => act(t, "divert", true));
    visit();
    visit();
    const original = sync(t).field.sites[0].name;
    act(t, "skill");
    act(t, "divert", true);
    const detour = sync(t).field.sites[0].name;
    assert.notEqual(detour, original);
    act(t, "skill");
    act(t, "divert", false);
    assert.equal(sync(t).field.sites[0].name, original);
    act(t, "skill");
    act(t, "divert", true);
    visit();
    assert.ok(sync(tv).players[i].passenger);
    visit();
    assert.equal(sync(t).arc.mine.board.version, 1);
    assert.throws(() => act(t, "solve", r.shore.task.lines[i]));
    assert.throws(() => act(t, "repair", [1, 6]));
    const board = sync(t).arc.mine.board;
    r.shore = JSON.parse(JSON.stringify(r.shore));
    assert.deepEqual(sync(t).arc.mine.board, board);
    assert.equal(sync(tv).arc.mine, undefined);
    repair(sync, act, t);
    act(t, "solve", r.shore.task.lines[i]);
  }
  assert.deepEqual(
    sync(tv).arc.stations.map((x) => x.done),
    [3, 2, 2],
  );
  players.forEach((t) => act(t, "vote", "hospital"));
  advance();
  assert.ok(r.shore.personal.every((p) => p.fixed && p.rescued));
});
test("Sólo má výběr všech stanic a staré místnosti původní trasu", () => {
  const { players, sync, act } = emergency(1);
  assert.equal(sync(players[0]).arc.paths.length, 3);
  act(players[0], "route", 2);
  assert.ok(sync(players[0]).field.active);
  const old = emergency(4, true);
  assert.equal(old.sync(host).arc.paths.length, 2);
  old.explore();
  assert.ok(old.sync(tv).arc.vote);
});

test("Nápověda vyřeší všech 93 stavů tří oprav i po obnovení hry", () => {
  const boards = [];
  for (let a = 0; a <= 6; a++) {
    for (let b = 0; b <= 6; b++) {
      const c = 9 - a - b;
      if (c >= 0 && c <= 6) boards.push({ kind: 0, value: [a, b, c] });
    }
  }
  for (let a = 1; a <= 5; a++) {
    for (let b = 0; b < 8; b++) boards.push({ kind: 1, value: [a, b] });
  }
  for (let i = 0; i < 16; i++) boards.push({ kind: 2, value: i });
  assert.equal(boards.length, 93);
  for (let board of boards) {
    board.version = 0;
    while (!readyBoard(board)) {
      assert.ok(board.version < 16);
      assert.ok(adjust(board, guidance(board)));
      board = JSON.parse(JSON.stringify(board));
    }
  }
});

function cityReturn(vote = "public") {
  const game = session(4);
  const { r, players, explore, act, advance, sync } = game;
  while (r.shore.ch < 8) {
    explore();
    if (r.shore.ch === 7) players.forEach((t) => act(t, "vote", vote));
    advance();
  }
  players.forEach((t, i) => {
    Object.assign(r.shore.walkers[i], sync(t).field.sites[0]);
    act(t, "streetVisit", 0);
    assert.equal(sync(t).field.deck, "city");
  });
  return game;
}
test("Pekárna · tým předá práci mezi hráči, vzkazy jsou soukromé", () => {
  const { r, players, act, sync, explore, advance } = cityReturn();
  for (const [step, name] of ["Pekařka", "Převozník", "Pekařka"].entries()) {
    const t = players[step];
    const job = sync(t).arc.bakery;
    assert.equal(job.name, name);
    const w = r.shore.walkers[step];
    assert.ok(route(w, job.target, "citySplit").length);
    Object.assign(w, job.target);
    assert.throws(() => act(t, "bread", step));
    act(t, "listen", name);
    assert.ok(sync(t).arc.bakery.canHelp);
    const at = { ...w };
    Object.assign(w, point([24, 17]));
    assert.throws(() => act(t, "bread", step));
    Object.assign(w, at);
    act(t, "bread", step);
    assert.throws(() => act(t, "bread", step));
    r.shore = JSON.parse(JSON.stringify(r.shore));
    assert.equal(sync(tv).arc.bread, step + 1);
    assert.equal(sync(players[3]).arc.bakery.step, step + 1);
    assert.deepEqual(sync(players[3]).arc.mine.conversations, {});
  }
  assert.match(sync(players[2]).arc.mine.conversations.Pekařka, /svatební/);
  assert.equal(sync(players[0]).arc.bakery.target, undefined);
  explore();
  advance();
  assert.equal(r.shore.bread, 3);
});

test("Způsob předání spisů změní výpověď knihovnice i náměstí", () => {
  const replies = new Set();
  for (const vote of ["inside", "public", "rin"]) {
    const { r, players, act, sync } = cityReturn(vote);
    assert.equal(sync(tv).arc.news, vote);
    Object.assign(r.shore.walkers[0], point([41, 8]));
    act(players[0], "listen", "Knihovnice");
    replies.add(sync(players[0]).arc.mine.conversations.Knihovnice);
  }
  assert.equal(replies.size, 3);
});

test("Mapa · sedm osobních setkání reaguje na obě volby a zůstává soukromých", () => {
  const { r, players, explore, act, sync, advance } = session(7);
  while (r.shore.ch < 11) {
    explore();
    if (standard[r.shore.ch]) players.forEach((t) => act(t, "vote", standard[r.shore.ch]));
    advance();
  }
  const checkpoint = JSON.stringify(r.shore);
  const responses = new Set();
  for (const decision of ["left", "right"]) {
    r.shore = JSON.parse(checkpoint);
    for (const [i, t] of players.entries()) {
      assert.equal(r.shore.personal[i][10], "left");
      r.shore.personal[i][10] = decision;
      const name = sync(t).arc.mine.neighbor;
      assert.ok(name);
      const npc = witnesses("city", 11).find(([n]) => n === name);
      const w = r.shore.walkers[i];
      const goal = point(npc.slice(1));
      assert.ok(route(w, goal, sync(t).field.zone).length || (w.x === goal.x && w.y === goal.y));
      Object.assign(w, goal);
      act(t, "listen", name);
      const line = sync(t).arc.mine.conversations[name];
      assert.ok(line);
      responses.add(line);
      assert.equal(sync(t).arc.mine.neighbor, undefined);
      assert.ok(sync(t).arc.mine.notes.includes(line));
      for (const other of [tv, host, players[(i + 1) % 7]])
        assert.ok(!JSON.stringify(sync(other)).includes(line));
    }
  }
  assert.equal(responses.size, 14);
});

test("Síň · všech sedm rozhovorů je dostupných, soukromých a Leda přejde k panelu", () => {
  const { r, players, sync, act, explore, advance } = session(4);
  while (r.shore.ch < 18) {
    explore();
    if (standard[r.shore.ch]) players.forEach((t) => act(t, "vote", standard[r.shore.ch]));
    advance();
  }
  const t = players[0],
    w = r.shore.walkers[0];
  const seats = witnesses("chamber", 18);
  assert.equal(seats.length, 7);
  for (const [name, x, y] of seats) {
    const goal = point([x, y]);
    assert.ok(route(w, goal, "chamber").length);
    Object.assign(w, goal);
    act(t, "listen", name);
    const line = sync(t).arc.mine.conversations[name];
    assert.match(line, new RegExp("^" + name + " · .{20}"));
    for (const other of [tv, host, players[1]]) assert.ok(!JSON.stringify(sync(other)).includes(line));
  }
  explore();
  advance();
  const [, x, y] = seats.find(([name]) => name === "Leda");
  Object.assign(r.shore.walkers[0], point([x, y]));
  assert.throws(() => act(t, "listen", "Leda"));
  Object.assign(r.shore.walkers[0], point([55, 15]));
  act(t, "listen", "Leda");
  assert.match(sync(t).arc.mine.conversations.Leda, /jistá/);
});
test("Síť · opravené stanice a konečný přívod proudu mají odlišné stavy", () => {
  for (const branch of ["relay", "hospital", "evac"]) {
    const { r, players, sync, act, explore, advance } = emergency(4);
    explore();
    assert.equal(sync(tv).arc.links, "111");
    for (const t of players) act(t, "vote", branch);
    advance();
    const h = rescue(r.shore);
    const links = [h.hospital, h.routes, h.tram].map(Number).join("");
    assert.equal(sync(tv).arc.links, links);
    assert.equal(sync(players[0]).arc.links, links);
    const t = players[0];
    for (let i = 0; i < 2; i++) {
      Object.assign(r.shore.walkers[0], sync(t).field.sites[0]);
      act(t, "streetVisit", 0);
    }
    assert.equal(sync(t).field.deck, "chamber");
    for (const [name, x, y] of witnesses("chamber", 21)) {
      Object.assign(r.shore.walkers[0], point([x, y]));
      act(t, "listen", name);
    }
    const replies = sync(t).arc.mine.conversations;
    assert.match(replies.Sima, h.hospital ? /pípnutí/ : /dýchací vak/);
    assert.match(replies.Teren, h.tram ? /Poslední vůz/ : /pražce/);
    assert.match(replies.Běla, h.routes ? /Ozvali/ : /neodpovídá/);
  }
});
test("Po rozpuštění buněk zůstane Rinův úkryt prázdný", () => {
  for (const vote of ["free", "deny", "leave"]) {
    const { r, players, act, sync, explore, advance } = session(4);
    while (r.shore.ch < 12) {
      explore();
      if (standard[r.shore.ch])
        players.forEach((t) => act(t, "vote", r.shore.ch === 11 ? vote : standard[r.shore.ch]));
      advance();
    }
    players.forEach((t, i) => act(t, "route", i % 2));
    act(host, "routes");
    assert.equal(sync(tv).arc.resistance, vote);
    Object.assign(r.shore.walkers[0], point([27, 6]));
    const talk = () => act(players[0], "listen", "Rin");
    if (vote === "leave") assert.throws(talk);
    else assert.doesNotThrow(talk);
  }
});

test("Epilog · všichni dočtou, hostitel řídí střih a dárek se ukáže až po něm", () => {
  const { r, players, act, sync, explore, advance } = emergency(4);
  while (r.shore.ch < 23) {
    explore();
    players.forEach((t) => act(t, "vote", standard[r.shore.ch]));
    advance();
  }
  const old = JSON.stringify(r.shore);
  const a = players[0],
    others = players.slice(1);
  assert.ok(sync(host).arc.closing.shared);
  assert.throws(() => act(host, "endingPage", 1));
  assert.throws(() => act(host, "endingSkip", 1));
  act(a, "endingPage", 1);
  assert.equal(sync(a).arc.closing.page, 0);
  assert.throws(() => act(a, "endingPage", 2));
  act(a, "endingWait", 0);
  others.forEach((t) => act(t, "endingPage", 1));
  assert.throws(() => act(host, "endingPage", 1));
  r.players[0].last = 0;
  assert.throws(() => act(host, "endingPage", 1));
  act(host, "endingSkip", 1);
  assert.equal(sync(a).arc.closing.page, 1);
  assert.deepEqual(sync(a).arc.closing.lights, [false, true, false]);
  assert.ok(sync(host).players.every((p) => !p.ready));
  act(host, "endingPage", 0);
  for (let page = 1; page <= 5; page++) {
    players.forEach((t) => act(t, "endingPage", page));
    r.shore = JSON.parse(JSON.stringify(r.shore));
    for (const t of [...players, host, tv]) {
      const view = sync(t);
      assert.equal(view.arc.closing.page, page - 1);
      assert.equal(view.arc.award, undefined);
    }
    assert.throws(() => act(players[r.shore.winner], "claim", 0));
    act(host, "endingPage", page);
  }
  assert.ok(sync(tv).arc.award);
  assert.equal(sync(players[0]).arc.award.winner, sync(tv).arc.award.winner);
  r.shore = JSON.parse(old);
  delete r.shore.sharedEnding;
  act(a, "endingPage", 1);
  assert.equal(sync(a).arc.closing.page, 1);
  assert.equal(sync(tv).arc.closing.page, 0);
});

test("Mezihra · společný střih přežije obnovení, odpojení i zrušení potvrzení", () => {
  const { r, players, act, sync } = atFerry(1);
  Object.assign(r.shore.walkers[0], sync(players[0]).field.sites[0]);
  act(players[0], "streetVisit", 0);
  players.forEach((t) => act(t, "ready"));
  act(host, "next");
  const frame = sync(tv).arc;
  assert.equal(frame.cut, "hand");
  assert.deepEqual(frame.clips, ["hand"]);
  assert.ok(!frame.mine && !frame.vote);
  assert.throws(() => act(host, "next"));
  assert.throws(() => act(players[0], "skill"));
  assert.throws(() => act(players[0], "next"));
  players.slice(0, 3).forEach((t) => act(t, "ready"));
  act(players[0], "reading");
  r.shore = JSON.parse(JSON.stringify(r.shore));
  assert.equal(sync(players[0]).arc.cut, frame.cut);
  assert.equal(sync(players[0]).players[0].ready, false);
  assert.throws(() => act(host, "away", 3));
  r.players[3].last = 0;
  act(host, "away", 3);
  assert.throws(() => act(host, "next"));
  act(players[0], "ready");
  act(host, "next");
  assert.equal(sync(tv).arc.ch, 3);
  assert.deepEqual(sync(players[3]).arc.clips, ["hand"]);
  assert.equal(sync(players[3]).players[3].away, false);
  assert.throws(() => act(host, "next"));
});
test("Mezihry · patnáct scén, všechny volby, žádné záběry z budoucích kapitol", () => {
  for (const [news, rin, save, backup, line] of [
    ["public", "free", "tools", "grid", "relay"],
    ["inside", "deny", "none", "records", "evac"],
    ["rin", "leave", "witness", "grid", "hospital"],
  ]) {
    const { r, players, act, sync, explore, advance } = session(1);
    const clips = [];
    const choices = { ...standard, 7: news, 11: rin, 14: backup, 20: line, 21: save };
    const expected = {
      2: "patrol",
      4: "voss",
      7: news,
      8: "queue",
      11: rin,
      12: "past",
      13: "reform",
      14: backup,
      15: "map",
      16: "awake",
      17: "test",
      18: "council",
      19: "order",
      20: line,
      21: save,
    };
    for (let i = 1; i <= 21; i++) {
      explore();
      if (choices[i]) act(players[0], "vote", choices[i]);
      if (expected[i]) clips.push(expected[i]);
      advance();
      assert.deepEqual(sync(players[0]).arc.clips ?? [], clips);
    }
    assert.deepEqual(
      clips.map((key) => filmFor(key).shot),
      [0, 6, 1, 7, 2, 8, 9, 10, 11, 3, 12, 13, 4, 14, 5],
    );
    assert.ok(clips.every((key) => filmFor(key).lines.length === 2));
  }
  assert.match(filmFor("patrol").lines[1], /hlídka/);
  const old = session(1);
  delete old.r.shore.clips;
  for (let i = 0; i < 2; i++) {
    old.explore();
    old.advance();
  }
  assert.equal(old.r.shore.ch, 3);
  assert.equal(old.r.shore.cut, undefined);
});
test("Vzpomínky · telefon ukáže jen vlastní volbu, televize ani hostitel žádnou", () => {
  const { r, players, act, sync, explore, advance } = session(4);
  for (let ch = 1; ch <= 17; ch++) {
    explore();
    if (standard[ch]) players.forEach((t) => act(t, "vote", standard[ch]));
    if (ch !== 4 && ch !== 17) {
      advance();
      continue;
    }
    players.forEach((t) => act(t, "ready"));
    act(host, "next");
    for (const t of [host, tv]) assert.equal(sync(t).arc.memory, undefined);
    players.forEach((t, i) => {
      const memory = sync(t).arc.memory;
      assert.equal(memory[1], ch === 4 ? cast[i].life : cast[i].anomaly);
      assert.ok(memory[2]);
    });
    advance();
  }
  assert.equal(r.shore.ch, 18);
});
test("Stav města · deník zachová poslední známý stav a neprozradí budoucí události", () => {
  const { r, players, act, explore, advance, sync } = session(1);
  const player = players[0];
  for (let i = 1; i <= 22; i++) {
    const a = sync(player).arc;
    assert.equal(Object.keys(a.bulletin).length, [7, 9, 11, 14, 21].filter((k) => i > k).length);
    if (i < 21) assert.equal(a.feeds, undefined);
    else {
      assert.deepEqual(a.feeds, ["off", "relay", "off"]);
      assert.equal(a.links, "010");
    }
    if (i === 22) break;
    explore();
    if (standard[i]) act(player, "vote", standard[i]);
    if (i === 20) {
      assert.equal(sync(player).arc.feeds, undefined);
      act(player, "ready");
      assert.deepEqual(sync(player).arc.feeds, ["off", "relay", "off"]);
    }
    advance();
  }
});
test("Stav města · přívod proudu je stejný pro celou skupinu a zohledňuje pomoc spojenců", () => {
  const { r, players, act, explore, advance, sync } = emergency(4);
  explore();
  players.forEach((t) => act(t, "vote", "evac"));
  advance();
  for (const [ally, source] of [
    ["union", "union"],
    ["voss", "voss"],
    ["town", "off"],
  ]) {
    r.shore.votes[9] = ally;
    for (const t of [...players, tv, host]) assert.deepEqual(sync(t).arc.feeds, [source, "off", "evac"]);
  }
  r.shore.reunion = "family";
  assert.deepEqual(sync(tv).arc.feeds, ["off", "volunteers", "evac"]);
  r.shore.votes[9] = "union";
  assert.deepEqual(sync(tv).arc.feeds, ["union", "off", "evac"]);
});

test("Soukromá otázka potřebuje oslovení a blízkost, odpověď zůstane jen v jednom deníku", () => {
  const { r, players, act, sync, explore, advance } = session(4);
  const [a, b] = players;
  const ask = () => act(a, "followUp", ["Pekařka", "first"]);
  Object.assign(r.shore.walkers[0], point([19, 5]));
  assert.throws(ask);
  act(a, "listen", "Pekařka");
  const topic = sync(a).arc.mine.topics.Pekařka[0];
  assert.equal(topic.answer, undefined);
  assert.throws(() => act(a, "followUp", ["Pekařka", "wrong"]));
  Object.assign(r.shore.walkers[0], point([6, 7]));
  assert.throws(ask);
  Object.assign(r.shore.walkers[0], point([19, 5]));
  ask();
  ask();
  r.shore = JSON.parse(JSON.stringify(r.shore));
  const m = sync(a).arc.mine;
  assert.equal(m.interviews.length, 1);
  assert.match(m.topics.Pekařka[0].answer, /rohlík/);
  for (const token of [host, tv, b]) assert.ok(!JSON.stringify(sync(token)).includes(m.interviews[0].answer));
  explore();
  advance();
  assert.deepEqual(sync(a).arc.mine.interviews, m.interviews);
  assert.equal(sync(b).arc.mine.interviews, undefined);
});
test("Ada poznává soukromý signál z přívozu v dalších dvou dějstvích", () => {
  const { r, players, act, sync, explore, advance } = session(4);
  for (let c = 1; c <= 20; c++) {
    if ([2, 10, 20].includes(c)) {
      if (sync(players[0]).arc.paths) {
        players.forEach((t, i) => act(t, "route", i % 3));
        act(host, "routes");
      }
      for (const [i, t] of players.slice(0, 2).entries()) {
        const [, x, y] = witnesses("city", c).find(([name]) => name === "Ada");
        Object.assign(r.shore.walkers[i], point([x, y]), { deck: "city" });
        act(t, "listen", "Ada");
        const topic = sync(t).arc.mine.topics.Ada[0];
        assert.equal(topic.id, c === 2 ? "signal" : i === 0 ? "tap" : c === 10 ? "signal" : "stairs");
        if (i === 0) {
          if (c === 2) assert.throws(() => act(t, "followUp", ["Ada", "practice"]));
          act(t, "followUp", ["Ada", topic.id]);
          if (c === 2) assert.equal(sync(t).arc.mine.topics.Ada.find((t) => t.id === "practice").knocks, 2);
          if (c === 20) assert.equal(topic.knocks, 2);
        }
      }
    }
    if (c === 20) break;
    explore();
    if (standard[c]) players.forEach((t) => act(t, "vote", standard[c]));
    advance();
  }
  assert.equal(sync(players[0]).arc.mine.interviews.length, 3);
  assert.equal(sync(players[1]).arc.mine.interviews, undefined);
});
test("Výběr postav · výpadek dvou telefonů zachová vybranou roli a volné místo", () => {
  const { r, players, act, sync, advance } = session(7, 0, true);
  act(players[6], "role", 3);
  assert.throws(() => act(host, "away", 5));
  for (const i of [5, 6]) {
    r.players[i].last = 0;
    assert.throws(() => act(players[1], "away", i));
    act(host, "away", i);
  }
  for (const [i, role] of [6, 4, 0, 1, 2].entries()) {
    act(players[i], "role", role);
    act(players[i], "ready");
  }
  assert.equal(sync(host).arc.ready, true);
  act(host, "next");
  assert.deepEqual(r.shore.roles, [6, 4, 0, 1, 2, 5, 3]);
  assert.equal(sync(tv).arc.film.length, 12);
  assert.equal(sync(players[5]).players[5].away, false);
  advance();
  assert.ok(sync(players[6]).field.active);
  assert.equal(sync(players[5]).arc.mine.name, cast[5].name);
});
test("Výběr postav · návrat před začátkem i zrušení potvrzení pozastaví postup", () => {
  const { r, players, act, sync } = session(4, 0, true);
  r.players[3].last = 0;
  act(host, "away", 3);
  for (let i = 0; i < 3; i++) {
    act(players[i], "role", i);
    act(players[i], "ready");
  }
  assert.equal(sync(host).arc.ready, true);
  assert.equal(sync(players[3]).players[3].away, false);
  assert.throws(() => act(host, "next"));
  act(players[3], "role", 3);
  act(players[3], "ready");
  act(players[1], "reading");
  assert.throws(() => act(host, "next"));
  assert.throws(() => act(players[1], "role", 2));
  act(players[1], "role", 5);
  act(players[1], "ready");
  act(host, "next");
  players.forEach((t) => act(t, "ready"));
  act(players[2], "reading");
  assert.equal(sync(tv).arc.ready, false);
  assert.throws(() => act(host, "next"));
  act(players[2], "ready");
  act(host, "next");
  assert.equal(sync(players[1]).arc.mine.name, cast[5].name);
});

test("Páska · rozpracovaná cívka přežije návrat, chybné a staré kroky nic nepřepíší", () => {
  const { r, explore, advance, sync, act, players: [a, b] } = session(4);
  while (r.shore.ch < 5) { explore(); advance(); }
  explore("file", true);
  const move = key => act(a, "tape", [sync(a).arc.mine.tape.version, key]);
  const score = r.shore.score[0];
  assert.throws(() => move("cover"), /Motor/);
  move("power");
  assert.throws(() => act(a, "tape", [0, "cover"]), /změnila/);
  move("cover");
  move("left");
  r.shore = JSON.parse(JSON.stringify(r.shore));
  assert.equal(sync(a).arc.mine.tape.left, 2);
  assert.equal(sync(b).arc.mine.tape.power, true);
  assert.throws(() => move("release"), /napnutá/);
  for (const key of ["left", "left", "right", "right", "release", "pack"]) move(key);
  assert.equal(sync(a).arc.mine.solved, true);
  assert.throws(() => act(a, "tape", [9, "pack"]));
  assert.equal(r.shore.score[0], score + 1);
});

test("Signály · soused žádá o opakování, přepis a schopnost vidí jen příjemce", () => {
  const { r, explore, advance, sync, act, players } = session(7);
  const [a, b, c] = players;
  while (r.shore.ch < 8) {
    explore();
    if (standard[r.shore.ch]) players.forEach(t => act(t, "vote", standard[r.shore.ch]));
    advance();
  }
  explore("file", true);
  const task = token => sync(token).arc.mine.task;
  act(b, "repeat", 0);
  assert.equal(task(a).requested, true);
  assert.equal(task(c).requested, false);
  assert.throws(() => act(c, "repeated", 1));
  act(a, "repeated", 1);
  assert.equal(task(b).repeat, false);
  act(b, "transcript", true);
  assert.deepEqual(task(b).fallback, task(a).pattern);
  assert.equal(task(a).fallback, null);
  assert.equal(sync(tv).arc.mine, undefined);
  act(b, "transcript", false);
  players.forEach(t => act(t, "skill"));
  assert.equal(new Set(players.map(t => task(t).tool.text)).size, 7);
  players.forEach((t, i) => act(t, "solve", r.shore.task.lines[i]));
  advance();
  assert.equal(r.shore.ch, 9);
});

test("Deník · zveřejnit lze pouze vlastní uložený důkaz z dřívější kapitoly", () => {
  const { r, explore, advance, sync, act, players: [a, b] } = session(4);
  explore();
  assert.throws(() => act(a, "publishNote", 1));
  advance();
  const note = r.shore.personal[0].note1;
  for (const value of ["Memory", "1-Pekařka", "secret", 0, 2, 15, [1]])
    assert.throws(() => act(a, "publishNote", value));
  assert.equal(sync(tv).arc.shared.length, 0);
  act(a, "publishNote", 1);
  assert.deepEqual(sync(b).arc.shared, [{ i: 0, text: note, ch: 1 }]);
  assert.throws(() => act(a, "publishNote", 1));
});

test("Sousedé ze svatby pomohou každému jednou, včetně oprav po návratu", () => {
  const { r, players, sync, act } = emergency(7);
  players.forEach((t, i) => act(t, "route", i % 3));
  act(host, "routes");
  for (const [i, t] of players.entries()) {
    while (sync(t).field?.active) {
      Object.assign(r.shore.walkers[i], sync(t).field.sites[0]);
      act(t, "streetVisit", 0);
    }
    const board = () => sync(t).arc.mine.board;
    if (i === 0) {
      assert.equal(board().neighbors, undefined);
      assert.throws(() => act(t, "repair", [0, "neighbors"]));
      r.shore.bread = 3;
    }
    assert.equal(board().neighbors, "available");
    act(t, "skill");
    const step = board().tip;
    act(t, "repair", [0, "neighbors"]);
    r.shore = JSON.parse(JSON.stringify(r.shore));
    assert.equal(board().neighbors, step);
    assert.equal(board().version, 1);
    assert.throws(() => act(t, "repair", [1, "neighbors"]));
    repair(sync, act, t);
  }
});

test("Film po přepojení, stav města i záznam v deníku se shodují pro všechny tři linky", () => {
  const { r, players, explore, sync, act } = emergency(4);
  explore();
  const base = JSON.stringify(r.shore);
  for (const line of ["hospital", "relay", "evac"]) {
    for (const ally of ["voss", "union", "town"]) {
      r.shore = JSON.parse(base);
      r.shore.votes[9] = ally;
      r.shore.reunion = "family";
      players.forEach(t => act(t, "vote", line));
      players.forEach(t => act(t, "ready"));
      act(host, "next");
      const { filmScene, feeds } = sync(tv).arc;
      assert.deepEqual(filmScene.feeds, feeds);
      assert.deepEqual(sync(players[0]).arc.filmScene, filmScene);
      assert.ok(feeds.includes(line));
      assert.ok(feeds.includes("off"));
      players.forEach(t => act(t, "ready"));
      act(host, "next");
      assert.deepEqual(odraz(r, { action: "sync", token: tv, replay: line }).arc.replay, filmScene);
    }
  }
});
