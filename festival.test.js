import { festivalFilms } from "./app/films.js";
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
import { solution } from "./scripts/solve-board.mjs";
import { makeBoard, verifyBoard } from "./app/activities.js";
function game(count, autoRestore = true) {
  const r = room("0".repeat(48));
  r.story = true;
  r.tvKey = "a".repeat(48);
  const raw = (i, action, params = {}, time = 100) =>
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
  const act = (i, action, params = {}, time = 100) => {
    const view = raw(i, action, params, time);
    const board = view.story?.task?.board ?? view.story?.quiz?.board;
    if (autoRestore && board && action === "interact")
      return raw(
        i,
        "restore",
        { moves: solution(board.blind ? r.players[i - 1].task.board : board) },
        time,
      );
    return view;
  };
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
        if (n === 2) act(i, "answer", { answer: festivalFilms[i - 1][2] });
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
    act(1, "ballot", { choice: 1 }, 30100);
    act(1, "ballot", { choice: 0 }, 30100);
    assert.equal(r.players[0].choice, 1);
    for (let i = 2; i <= count; i++)
      act(i, "ballot", { choice: i <= Math.ceil(count / 2) ? 1 : 0 }, 30100);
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

import { access, walker, district, venues, columns } from "./app/plan.js";
test("Trasy druhé fáze pro všech šest hráčů, omezený výtah", () => {
  assert.equal(tile(49, 25, access(5)), "locked");
  for (let i = 0; i < 6; i++) {
    for (const scene of [5, 7, 8]) {
      const p = scene === 8 ? point([11 + i, 13]) : target(scene - 2, i);
      const d = target(scene, i);
      const path = route(p, d, access(scene));
      assert.ok(path.length);
      for (const step of path) {
        const dx = step.x - p.x,
          dy = step.y - p.y;
        walker(scene)(p, dx, dy, Math.hypot(dx, dy));
        assert.deepEqual(p, step);
      }
    }
  }
});
test("S05–09 soukromí, kredity, odemčení, diskuse a remíza", () => {
  const { act, r } = game(4);
  for (let n = 1; n <= 4; n++) act(0, "advance");
  function solve(n) {
    r.players.forEach((p, i) => {
      Object.assign(p, target(n, i));
      const task = act(i + 1, "interact").story.task;
      assert.ok(task);
      assert.equal(act(0, "sync").story.task, null);
      const picks = p.task.order.map((_, j) => p.task.order.indexOf(j));
      act(i + 1, "submit", { picks: task.ordered ? picks : picks.slice(0, 1) });
      assert.equal(p.investigations[n], true);
    });
  }
  solve(5);
  assert.equal(r.festival.truth, 2);
  for (let i = 1; i <= 4; i++) act(i, "pledge", { faction: "free_ports" });
  assert.equal(act(0, "sync").story.faction, undefined);
  solve(7);
  assert.equal(r.festival.fool, false);
  solve(8);
  assert.equal(r.festival.truth, 3);
  act(1, "ballot", { choice: 0 });
  assert.equal(r.players[0].release, undefined);
  for (let i = 1; i <= 4; i++) act(i, "ballot", { choice: i % 2 }, 30100);
  assert.equal(r.festival.reason, "tie");
  assert.equal(r.festival.truth, 4);
  assert.equal(r.festival.stability, 4);
});
test("Vypršení úkolu bez kreditu a nouzový vstup do archivu", () => {
  const { act, r } = game(4);
  for (let n = 1; n <= 4; n++) act(0, "advance");
  Object.assign(r.players[0], target(5, 0));
  act(1, "interact");
  assert.equal(act(1, "submit", { picks: [0] }, 45100).story.complete, true);
  assert.equal(r.players[0].investigations, undefined);
  assert.equal(act(0, "sync", {}, 540100).story.fool, true);
  assert.equal(r.festival.truth, 1);
});

test("Dva stejné důkazy nezvýší pravdu, opakovaný hlas nic nemění", () => {
  const { act, r } = game(5);
  for (let n = 1; n <= 4; n++) act(0, "advance");
  for (const i of [0, 4]) {
    const p = r.players[i];
    Object.assign(p, target(5, i));
    act(i + 1, "interact");
    act(i + 1, "submit", { picks: [p.task.order.indexOf(0)] });
  }
  act(0, "advance");
  assert.equal(r.festival.verified, 1);
  assert.equal(r.festival.truth, 1);
  for (let n = 6; n < 9; n++) act(0, "advance");
  act(1, "ballot", { choice: 0 }, 30100);
  act(1, "ballot", { choice: 1 }, 30101);
  act(0, "sync", {}, 55100);
  assert.equal(r.festival.publish, true);
  assert.equal(r.festival.truth, 3);
  assert.equal(r.festival.autonomy, 2);
  assert.equal(r.festival.stability, 2);
  act(0, "sync", {}, 56100);
  assert.equal(r.festival.truth, 3);
});

import { score } from "./app/campaign.js";
test("S18 opakovaná remíza, S19 stejná otázka a jediný vítěz", () => {
  const { act, r } = game(4);
  for (let n = 1; n < 18; n++) act(0, "advance");
  assert.deepEqual(
    r.players.map((p) => p.jobs[17]),
    [0, 1, 2, 0],
  );
  assert.equal(act(1, "sync").story.results, null);
  for (const round of [0, 1]) {
    for (let i = 1; i <= 4; i++)
      act(i, "decide", { choice: i % 2 ? 0 : 2, round }, 30100);
    if (!round) {
      assert.deepEqual(r.festival.runoff, [0, 2]);
      act(1, "decide", { choice: 1, round: 1 }, 30100);
      assert.equal(r.players[0].complete, false);
    }
  }
  assert.equal(r.festival.ending, 1);
  assert.equal(r.festival.temporary, true);
  const closing = act(0, "sync", {}, 30101).story;
  assert.equal(closing.results, null);
  assert.match(closing.epilogue.ending, /mandát/);
  for (let i = 1; i <= 4; i++) act(i, "credits", {}, 30101);
  assert.equal(act(0, "sync", {}, 30101).story.results.question, null);
  for (let i = 1; i <= 4; i++)
    act(
      i,
      "duel",
      { answer: i === 2 ? "Christopher Nolan" : "Ridley Scott", round: 0 },
      30102,
    );
  assert.equal(r.festival.winner, 1);
  act(1, "duel", { answer: "Christopher Nolan", round: 0 }, 30103);
  assert.equal(r.festival.winner, 1);
});
test("Šest úkolů, dvě osobní podmínky, týmový průměr a žádné body za S17", () => {
  const players = Array.from({ length: 5 }, (_, i) => ({
    team: i < 2 ? "A" : "B",
    credit: true,
    witness: true,
    investigations: { 5: true, 7: true, 8: true, 11: true, 13: true, 17: true },
  }));
  assert.equal(score(players)[0].units, 1800);
  assert.equal(score(players)[4].team, 20);
  players[1].credit = false;
  assert.equal(score(players).find((p) => p.i === 0).units, 1740);
});
for (const count of [4, 5, 6])
  test("S10–19 průchod bez přeskakování pro " + count + " hráčů", () => {
    const { act, r } = game(count);
    for (let n = 1; n <= 9; n++) act(0, "advance");
    let time = 100;
    for (let n = 10; n <= 18; n++) {
      assert.equal(r.festival.scene, n);
      if (n === 14 || n === 18) time += 30000;
      for (let i = 0; i < count; i++) {
        const p = r.players[i];
        if ([11, 13, 17].includes(n)) {
          if (n !== 17) act(i + 1, "job", { choice: i % 3 }, time);
          const d = target(n, i % 3);
          assert.ok(route(p, d, access(n)).length);
          Object.assign(p, d);
          const task = act(i + 1, "interact", {}, time).story.task;
          const expected = {
            "Přepis paměti": "Izolovat",
            Nemocnice: "Zachovat",
            "Veřejné informace": "Auditovat",
            Čerpadla: "Zachovat",
            "Rozvod tepla": "Zachovat",
            "Centrální donucení": "Izolovat",
            "Dobrovolný přístup": "Zachovat",
            "Nucený přepis": "Izolovat",
            "Veřejný audit": "Zachovat",
          };
          const picks = p.task.order.map((_, k) => p.task.order.indexOf(k));
          act(
            i + 1,
            "submit",
            task.kind
              ? {
                  settings:
                    task.needs ??
                    task.labels.map((label) =>
                      task.modes.indexOf(expected[label]),
                    ),
                }
              : { picks: task.ordered ? picks : picks.slice(0, 1) },
            time,
          );
          assert.ok(p.investigations[n]);
        } else
          act(i + 1, "decide", { choice: 0, witness: true, round: 0 }, time);
      }
    }
    assert.equal(r.festival.epilogue, true);
    for (let i = 1; i <= count; i++) act(i, "credits", {}, time);
    assert.equal(r.festival.scene, 19);
    assert.equal(r.festival.ending, 0);
    assert.equal(r.festival.publicStory, true);
    assert.equal(r.festival.stability, 5);
  });

test("Soukromé schopnosti, náhradní terminál a jediná oprava pokusu", () => {
  const { act, r } = game(6);
  for (let n = 1; n < 5; n++) act(0, "advance");
  act(1, "ability");
  assert.equal(r.players[0].used, false);
  for (let i = 0; i < 6; i++) {
    if (i === 2) continue;
    Object.assign(r.players[i], target(5, i));
    act(i + 1, "interact");
  }
  assert.ok(act(1, "ability").story.task.hint);
  assert.equal(act(0, "sync").story.task, null);
  const order = r.players[1].task.order;
  assert.ok(act(2, "submit", { picks: [order.indexOf(1)] }).story.task.retry);
  assert.ok(act(2, "submit", { picks: [order.indexOf(0)] }).story.success);
  assert.deepEqual(act(3, "ability").story.destination, point([29, 18]));
  assert.ok(act(4, "ability").story.task.hint);
  act(6, "ability", { recipient: 0 });
  assert.ok(act(1, "sync").story.task.relay);
  act(0, "advance");
  act(0, "advance");
  Object.assign(r.players[4], target(7, 4));
  act(5, "interact");
  assert.ok(act(5, "ability", { picks: [0, 1, 2, 3] }).story.task.hint);
});
test("Výpadek vysílání neblokuje úkol ani druhého hráče", () => {
  const { act, r } = game(4);
  for (let n = 1; n < 11; n++) act(0, "advance");
  for (let i = 1; i <= 2; i++) {
    act(i, "job", { choice: 0 });
    Object.assign(r.players[i - 1], point([13, 3]));
    act(i, "blackout");
  }
  assert.equal(r.players[1].blackout, undefined);
  assert.equal(r.festival.autonomy, 2);
  assert.equal(act(2, "sync", {}, 10100).story.offline, false);
  act(2, "blackout", {}, 10101);
  assert.equal(r.festival.autonomy, 2);
  assert.ok(act(2, "sync", {}, 10102).story.destination);
});
test("Rozvodna odmítá staré volby, záporné hodnoty i výrobu energie navíc", () => {
  const { act, r } = game(4);
  for (let n = 1; n < 11; n++) act(0, "advance");
  act(1, "job", { choice: 0 });
  Object.assign(r.players[0], target(11, 0));
  const task = act(1, "interact").story.task;
  assert.equal(task.kind, "power");
  for (const payload of [
    { picks: [0] },
    { settings: [-1, 4, 3] },
    { settings: [3, 3, 3] },
    { settings: [1.5, 2.5, 2] },
    { settings: [6] },
  ])
    assert.equal(act(1, "submit", payload).story.complete, false);
  assert.equal(act(1, "submit", { settings: [2, 2, 2] }).story.success, false);
  assert.equal(act(1, "submit", { settings: task.needs }).story.success, false);
});
test("Moduly nelze přepnout mimo stanici a Ochránce může jednou opravit zapojení", () => {
  const { act, r } = game(4);
  for (let n = 1; n < 13; n++) act(0, "advance");
  act(2, "job", { choice: 2 });
  assert.equal(act(2, "interact").story.task, null);
  Object.assign(r.players[1], target(13, 2));
  const task = act(2, "interact").story.task;
  assert.equal(task.kind, "routing");
  assert.equal(
    act(2, "submit", { settings: [0, 1, 7] }).story.task.retry,
    undefined,
  );
  assert.equal(
    act(2, "submit", { settings: [0, 0, 0] }).story.task.retry,
    true,
  );
  const settings = task.labels.map((label) =>
    ["Přepis paměti", "Nemocnice", "Veřejné informace"].indexOf(label),
  );
  assert.equal(act(2, "submit", { settings }).story.success, true);
});

test("Kdo minul Miru, získá pouze záložní záznam. TV nevidí soukromé stopy.", () => {
  const { act, r } = game(4);
  act(0, "advance");
  act(0, "advance");
  Object.assign(r.players[0], target(3, 0));
  act(1, "interact");
  act(0, "advance");
  assert.equal(act(1, "sync").story.recording, false);
  assert.equal(act(2, "sync").story.recording, true);
  assert.equal(act("a", "sync").story.memory, null);
});
test("Odpovědi Liny a The Fool zůstávají osobní a původ je skrytý až do S15", () => {
  const { act } = game(4);
  for (let n = 1; n < 12; n++) {
    const view = act(0, "sync").story;
    assert.doesNotMatch(JSON.stringify(view), /Eiren|Vyvolen|kopie/i);
    act(0, "advance");
  }
  for (let i = 1; i <= 4; i++)
    act(i, "decide", { choice: (i - 1) % 3, witness: i === 1 });
  const texts = [1, 2, 3, "a"].map((i) => act(i, "sync").story.dialogue[1]);
  assert.equal(new Set(texts).size, 4);
  assert.match(texts[1], /Díky za nabídku/);
  assert.doesNotMatch(texts[3], /nabídku/);
  act(0, "advance");
  assert.doesNotMatch(
    JSON.stringify(act(1, "sync").story),
    /Eiren|Vyvolen|kopie/i,
  );
  act(0, "advance");
  for (let i = 1; i <= 4; i++) act(i, "decide", { choice: (i - 1) % 3 });
  assert.equal(act(3, "sync").story.dialogue[0], "Eiren");
  assert.equal(act(1, "sync").story.dialogue[0], "The Fool");
  assert.notDeepEqual(
    act(3, "sync").story.dialogue,
    act("a", "sync").story.dialogue,
  );
});
test("S17 každá kombinace modulů má správné důsledky i při ručním režimu", () => {
  for (let mask = 0; mask < 8; mask++) {
    const { act, r } = game(4);
    for (let i = 1; i < 17; i++) act(0, "advance");
    Object.assign(r.festival, { truth: 2, stability: 2, autonomy: 2 });
    const passed = [1, 2, 4].map((bit) => !!(mask & bit));
    passed.forEach((value, i) => (r.players[i].investigations = { 17: value }));
    const story = act(0, "advance").story;
    assert.deepEqual(story.modules, passed);
    assert.deepEqual(
      ["stability", "autonomy", "truth"].map((k) => r.festival[k]),
      passed.map((v) => (v ? 3 : 1)),
    );
  }
});
test("Tři konce a nouzová dohoda. Epilog nezveřejní skóre, nepřijme další hlas a po limitu se uzavře.", () => {
  const variants = new Set();
  for (const choice of [0, 1, 2, null]) {
    const { act, r } = game(4);
    for (let i = 1; i < 18; i++) act(0, "advance");
    if (choice != null)
      for (let i = 1; i <= 4; i++)
        act(i, "decide", { choice, round: 0 }, 30100);
    else act(0, "sync", {}, 55100);
    const t = r.festival.started;
    const view = act(1, "sync", {}, t).story;
    variants.add(view.epilogue.ending);
    assert.equal(view.results, null);
    assert.equal(r.festival.rows, undefined);
    assert.equal(view.epilogue.temporary, choice == null);
    act(1, "decide", { choice: 0, round: 0 }, t + 1);
    assert.equal(r.festival.ending, choice ?? 1);
    assert.equal(act(1, "sync", {}, t + 34999).story.results, null);
    assert.equal(act(1, "sync", {}, t + 35000).story.results.rows.length, 4);
  }
  assert.equal(variants.size, 4);
});

test("Soukromá nabídka se vrátí ve vysílání jen příjemci. TV nedostane soukromé zprávy.", () => {
  const { act } = game(4);
  for (let n = 1; n < 4; n++) act(0, "advance");
  assert.equal(act("a", "sync").story.dialogue, null);
  act(0, "advance");
  act(0, "advance");
  const offers = ["free_ports", "public_oversight", "rowan", "unknown"];
  offers.forEach((faction, i) => act(i + 1, "pledge", { faction }));
  for (let n = 7; n < 11; n++) act(0, "advance");
  const speakers = [1, 2, 3, 4, "a"].map(
    (i) => act(i, "sync").story.dialogue[0],
  );
  assert.deepEqual(speakers, [
    "Free Ports",
    "Vale",
    "Rowan",
    "Neznámý kontakt",
    "HARMONY",
  ]);
});

test("Při nulové účasti se příběh uzavře i bez ověřených důkazů", () => {
  const { act, r } = game(4);
  const end = act(0, "sync", {}, 4000100);
  assert.equal(end.story.scene, 19);
  assert.equal(r.festival.temporary, true);
  assert.equal(r.festival.publicStory, false);
  assert.equal(r.festival.servicesHeld, false);
  assert.ok(end.story.results.rows.every((x) => x.units === 0));
});

test("Filmový kvíz nepřijme cizí odpověď ani druhý pokus", () => {
  const { act, r } = game(4);
  for (let i = 1; i <= 4; i++) {
    Object.assign(r.players[i - 1], target(1, i - 1));
    act(i, "interact");
  }
  Object.assign(r.players[0], target(2, 0));
  const quiz = act(1, "interact").story.quiz;
  assert.deepEqual(quiz.options, festivalFilms[0][1]);
  assert.equal(act(1, "answer", { answer: 32 }).story.complete, false);
  assert.equal(act(1, "answer", { answer: "Počátek" }).story.testPassed, false);
  assert.equal(act(1, "answer", { answer: "Matrix" }).story.testPassed, false);
});

test("Na každé přístupné místo vede cesta z náměstí", () => {
  for (const mode of [false, "service", true]) {
    const plaza = point([25, 18]);
    for (let y = 2; y <= 32; y++)
      for (let x = 2; x < columns; x++) {
        const cell = tile(x, y, mode);
        if (["hall", "floor", "door"].includes(cell)) {
          const venue = venues[district[y][x]];
          const closed =
            venue?.restricted && (!mode || (mode === "service" && venue.vault));
          assert.equal(
            route(point([x, y]), plaza, mode).length > 0,
            !closed,
            `${mode} ${x} ${y}`,
          );
        }
      }
  }
});

import { frames } from "./app/harbor.js";
import { walkingRoute, clear } from "./app/plan.js";
test("Ostrov • soukromá sbírka, podmínka dosahu a návrat k lístku", () => {
  const { act, r } = game(4);
  const p = r.players[0];
  for (const [index, frame] of frames.entries()) {
    const d = act(1, "film", { choice: "start" }).story.destination;
    assert.deepEqual(d, point(frame.at));
    assert.equal(act(1, "interact").story.film.found, index);
    assert.equal(act(1, "travel").story.film.found, index);
    Object.assign(p, d);
    const f = act(1, "interact").story;
    assert.equal(f.film.found, index + 1);
    assert.equal(f.film.card, true);
    assert.equal(f.complete, false);
    assert.equal(act(1, "interact").story.film.found, index + 1);
    assert.equal(act(2, "sync").story.film.found, 0);
    assert.equal(act(0, "sync").story.film, null);
  }
  assert.deepEqual(
    act(1, "film", { choice: "back" }).story.destination,
    target(1, 0),
  );
  assert.equal(act(1, "film", { choice: "start" }).story.film.tour, false);
});
test("Navigace po ostrově a ve městě respektuje celý obrys postavy", () => {
  for (const scene of [1, 2, 3, 5, 7, 11, 13]) {
    const zone = access(scene);
    const goals = [
      ...frames.map((f) => point(f.at)),
      ...spawn.map((_, i) => target(scene, i)),
    ];
    for (const from of goals)
      for (const to of goals) {
        const p = { ...from };
        assert.ok(clear(p.x, p.y, zone));
        for (const end of walkingRoute(p, to, zone)) {
          const dx = end.x - p.x,
            dy = end.y - p.y;
          walk(p, dx, dy, Math.hypot(dx, dy), zone);
          assert.ok(Math.hypot(end.x - p.x, end.y - p.y) < 0.001);
        }
        assert.ok(Math.hypot(p.x - to.x, p.y - to.y) < 0.001);
      }
  }
});

test("S12 • soukromá projekce jen pro hráče se všemi záběry", () => {
  const { act, r } = game(4);
  r.players[0].found = 3;
  r.players[1].found = 2;
  for (let n = 1; n < 12; n++) act(0, "advance");
  assert.equal(act(1, "sync").story.hasReel, true);
  assert.equal(act(2, "sync").story.hasReel, false);
  assert.equal(act(0, "sync").story.hasReel, false);
});

test("S04 • diskuse před volbou, uzamčená abstence a skrytý hlas", () => {
  const { act, r } = game(4);
  for (let i = 1; i <= 3; i++) act(0, "advance");
  assert.equal(act(1, "ballot", { choice: 1 }).story.discussion, 30);
  assert.equal(act(2, "abstain").story.count, 0);
  assert.equal(act(0, "huddle").paused, false);
  assert.equal(act(1, "abstain", {}, 30100).story.count, 1);
  act(1, "ballot", { choice: 1 }, 30101);
  assert.equal(r.players[0].choice, undefined);
  act(2, "ballot", { choice: 1 }, 30102);
  const tv = act("a", "sync", {}, 30103);
  assert.equal(tv.story.count, 2);
  for (const p of tv.players)
    assert.deepEqual(Object.keys(p).sort(), ["name", "online", "x", "y"]);
  assert.equal(act(3, "ballot", { choice: 0 }, 55100).story.scene, 5);
  assert.equal(r.festival.independent, true);
});
test("Porada zmrazí kvíz, záchrana patří jen správci při běžné pauze", () => {
  const { act, r } = game(4);
  act(0, "advance");
  const p = r.players[0];
  Object.assign(p, target(2, 0));
  act(1, "interact");
  assert.equal(act(1, "huddle").paused, false);
  assert.equal(act(0, "huddle").story.huddle, true);
  assert.equal(
    act(1, "answer", { answer: "Matrix" }, 90100).story.quiz.seconds,
    30,
  );
  act(0, "rescue", { player: 0 }, 90100);
  assert.equal(p.x, target(2, 0).x);
  assert.equal(act(0, "pause", {}, 90100).story.huddle, false);
  assert.equal(
    act(1, "answer", { answer: "Matrix" }, 90101).story.testPassed,
    true,
  );
  act(0, "pause", {}, 90102);
  act(2, "rescue", { player: 0 }, 90103);
  assert.equal(p.x, target(2, 0).x);
  act(0, "rescue", { player: 0 }, 90104);
  assert.equal(p.x, point(spawn[0]).x);
  assert.equal(p.credit, true);
  assert.equal(act(2, "sync", {}, 90105).story.rescued, undefined);
});
test("Zdržení ve druhém kole nepřijme opožděnou zprávu prvního kola", () => {
  const { act, r } = game(4);
  for (let i = 1; i < 18; i++) act(0, "advance");
  for (let i = 1; i <= 4; i++)
    act(i, "decide", { choice: i % 2, round: 0 }, 30100);
  assert.equal(act(1, "abstain", { round: 0 }, 30101).story.count, 0);
  for (let i = 1; i <= 4; i++) act(i, "abstain", { round: 1 }, 30102);
  assert.equal(r.festival.temporary, true);
  assert.equal(r.festival.epilogue, true);
});
test("Záchrana během kvízu zachová dosah i čas na odpověď", () => {
  const { act, r } = game(4);
  act(0, "advance");
  Object.assign(r.players[0], target(2, 0));
  act(1, "interact");
  act(0, "pause", {}, 2100);
  Object.assign(r.players[0], { x: 0, y: 0 });
  act(0, "rescue", { player: 0 }, 4100);
  act(0, "pause", {}, 7100);
  assert.equal(act(1, "sync", {}, 7100).story.quiz.seconds, 28);
  assert.equal(
    act(1, "answer", { answer: "Matrix" }, 7200).story.testPassed,
    true,
  );
});

test("Jednotlivé varianty hlavolamů mají platné řešení, server odmítne neplatné tahy", () => {
  for (const scene of [2, 5, 7, 8, 11, 13, 17])
    for (let n = 0; n < 60; n++) {
      const board = makeBoard(scene);
      assert.ok(verifyBoard(board, solution(board)), JSON.stringify(board));
      for (const moves of [[], [null], [-1], [999], [2.5], Array(129).fill(0)])
        assert.equal(verifyBoard(board, moves), false);
    }
});
test("Bez opravy nelze potvrdit odpověď a cizí hráč nevidí rozpracovanou desku", () => {
  const { act, r } = game(4, false);
  act(0, "advance");
  Object.assign(r.players[0], target(2, 0));
  const board = act(1, "interact").story.quiz.board;
  assert.equal(act(1, "answer", { answer: "Matrix" }).story.complete, false);
  assert.equal(act(2, "sync").story.quiz, null);
  assert.deepEqual(act(1, "restore", { moves: [100] }).story.quiz.board, board);
  act(1, "restore", { moves: solution(board) });
  assert.equal(act(1, "answer", { answer: "Matrix" }).story.testPassed, true);
  for (let i = 2; i < 5; i++) act(0, "advance");
  Object.assign(r.players[0], target(5, 0));
  const view = act(1, "interact").story.task;
  const picks = [r.players[0].task.order.indexOf(0)];
  assert.equal(act(1, "submit", { picks }).story.complete, false);
  act(1, "restore", {
    moves: solution({
      ...view.board,
      target: act(4, "sync").story.radio.values,
    }),
  });
  assert.equal(act(1, "submit", { picks }).story.success, true);
});

for (const count of [4, 5, 6])
  for (const scene of [5, 13]) {
    test(
      "Vysílačka S" + scene + " · " + count + " hráčů, soukromí a záloha",
      () => {
        const { act, r } = game(count, false);
        for (let n = 1; n < scene; n++) act(0, "advance");
        assert.equal(act("a", "sync").story.radio, null);
        assert.equal(act(0, "sync").story.radio, null);
        const radios = r.players.map((_, i) => act(i + 1, "sync").story.radio);
        assert.equal(new Set(radios.map((x) => x.to)).size, count);
        for (const [i, p] of r.players.entries()) {
          const sender = radios.findIndex((x) => x.to === p.name);
          assert.notEqual(sender, i);
          assert.equal(radios[i].from, r.players[sender].name);
          assert.deepEqual(
            radios[sender].values,
            r.festival.channels[i].target,
          );
        }
        if (scene === 13) act(1, "job", { choice: 2 });
        Object.assign(r.players[0], target(scene, scene === 13 ? 2 : 0));
        const start = act(1, "interact").story;
        assert.equal(start.task.board.blind, true);
        assert.equal(start.task.board.target, undefined);
        const values = radios.find((x) => x.to === r.players[0].name).values;
        assert.equal(act(1, "restore", { moves: [0] }).story.task.misses, 1);
        assert.equal(act(1, "sync", {}, 20099).story.radio.wait, 1);
        if (count === 5) {
          const backup = act(1, "sync", {}, 20100).story;
          assert.equal(backup.radio.backup, true);
          assert.deepEqual(backup.task.board.target, values);
        }
        const restored = act(
          1,
          "restore",
          { moves: values.map((v, i) => 9 * i + v) },
          count === 5 ? 20101 : 20099,
        ).story;
        assert.equal(restored.task.board, undefined);
        assert.deepEqual(restored.radio, radios[0]);
      },
    );
  }

for (const delay of [5999, 6000]) {
  test("Synchronizace rozvodny, odstup " + delay + " ms", () => {
    const { act, r } = game(4, false);
    for (let n = 1; n < 11; n++) act(0, "advance");
    const boards = [1, 2].map((i) => {
      act(i, "job", { choice: 0 });
      Object.assign(r.players[i - 1], target(11, 0));
      return act(i, "interact").story.task.board;
    });
    const before = r.festival.stability;
    const first = act(1, "restore", { moves: solution(boards[0]) });
    assert.equal(first.story.coupling.seconds, 6);
    assert.equal(
      act(1, "restore", { moves: solution(boards[0]) }).story.paired,
      false,
    );
    assert.equal(act(2, "restore", { moves: [] }).story.paired, false);
    const second = act(
      2,
      "restore",
      { moves: solution(boards[1]) },
      100 + delay,
    );
    assert.equal(second.story.paired, delay < 6000);
    act(0, "advance", {}, 101 + delay);
    assert.equal(r.festival.stability, before - 1 + Number(delay < 6000));
  });
}

import { dispatcher, calls } from "./app/dispatch.js";
import { conversation as dispatchConversation } from "./app/lines.js";
for (const choice of [0, 2])
  test("Bářina vysílačka · " + calls[choice / 2][0], () => {
    const { r, act } = game(4);
    const go = (choice) => act(1, "dispatch", { choice }).story;
    go("go");
    assert.equal(go(choice).parcel, undefined);
    Object.assign(r.players[0], dispatcher);
    assert.equal(act(1, "interact").story.talking, true);
    assert.equal(go(1).parcel, undefined);
    const position = go(choice).destination;
    assert.equal(act(1, "interact").story.delivered, undefined);
    go("back");
    act(0, "advance");
    assert.deepEqual(go("go").destination, position);
    Object.assign(r.players[0], position);
    assert.equal(act(1, "interact").story.delivered, choice);
    assert.equal(go("go").errand, false);
    for (let n = 2; n < 10; n++) act(0, "advance");
    assert.deepEqual(
      dispatchConversation(act(1, "sync").story).at(-1),
      calls[choice / 2],
    );
    for (const id of [0, 2, "a"])
      assert.equal(act(id, "sync").story.delivered, undefined);
  });

import { plates, shelves } from "./app/vault.js";
test("Archiv · regály blokují průchod a obě desky jsou přístupné ze všech stanovišť", () => {
  for (const [x, y] of shelves) assert.equal(tile(x, y, "archive"), "wall");
  for (let i = 0; i < 6; i++)
    for (const dest of plates)
      assert.ok(route(target(8, i), dest, "archive").length);
});
test("Archiv · přerušení kontaktu vynuluje čas a obě desky dají jediný důkaz", () => {
  const { act, r } = game(4);
  for (let n = 1; n < 8; n++) act(0, "advance");
  const before = r.festival.truth;
  for (let i = 0; i < 2; i++) {
    Object.assign(r.players[i], plates[i]);
    act(i + 1, "pad", { choice: i });
  }
  assert.equal(act(1, "sync", {}, 1100).story.vault.seconds, 2);
  assert.deepEqual(act(3, "sync", {}, 1100).story.vault.operators, [
    "Host 1",
    "Host 2",
  ]);
  assert.equal(act(2, "pad", { choice: -1 }, 1200).story.vault.seconds, null);
  act(2, "pad", { choice: 1 }, 1300);
  for (const time of [1800, 2800, 3800, 4299]) {
    for (const i of [1, 2])
      assert.equal(act(i, "sync", {}, time).story.unsealed, false);
  }
  assert.equal(act(1, "sync", {}, 4300).story.unsealed, true);
  assert.equal(act(2, "pad", { choice: 1 }, 4400).story.vault.pad, undefined);
  assert.equal(r.festival.truth, before + 1);
  act(0, "advance", {}, 4500);
  assert.ok(
    dispatchConversation(act(1, "sync", {}, 4600).story).some(([, text]) =>
      text.includes("Podpis žadatelky"),
    ),
  );
});
test("Archiv · po návratu z neaktivní karty nelze okamžitě odemknout desku", () => {
  const { r, act } = game(4);
  for (let n = 1; n < 8; n++) act(0, "advance");
  r.rehearsal = true;
  Object.assign(r.players[0], plates[0]);
  act(1, "pad", { choice: 0 });
  assert.equal(act(1, "sync", {}, 5000).story.vault.seconds, 3);
  for (const time of [6000, 7000, 8000]) act(1, "sync", {}, time);
  assert.equal(r.festival.latched, 0);
  assert.equal(r.festival.unsealed, undefined);
});

import { transfer } from "./app/reserve.js";
import { epilogue as closingStory } from "./app/story.js";
test("Chlazení · každé přelití zachová objem a zálohu lze použít jen na jediný poškozený modul", () => {
  const { r, act } = game(4);
  for (let n = 1; n < 18; n++) act(0, "advance");
  Object.assign(r.festival, {
    modules: [true, false, false],
    truth: 2,
    autonomy: 2,
  });
  const moves = [1, 5, 6, 5, 1, 5, 6];
  let levels = [8, 0, 0];
  for (const m of moves) {
    levels = transfer(levels, m);
    assert.equal(
      levels.reduce((a, b) => a + b),
      8,
    );
  }
  assert.deepEqual(levels, [4, 4, 0]);
  for (const bad of [
    [],
    [1, 5],
    [-1],
    [null],
    [0],
    [1.1],
    [9],
    Array(49).fill(1),
  ])
    assert.equal(
      act(1, "supply", { choice: 1, moves: bad }).story.backup,
      undefined,
    );
  assert.equal(act(1, "supply", { choice: 0, moves }).story.backup, undefined);
  assert.equal(act(1, "supply", { choice: 1, moves }).story.backup, 1);
  assert.equal(act(2, "supply", { choice: 2, moves }).story.backup, 1);
  assert.equal(r.festival.autonomy, 3);
  assert.equal(r.festival.truth, 2);
  assert.deepEqual(r.festival.modules, [true, false, false]);
});
test("Osud žádosti závisí na konci a zpráva od Báry patří jen doručiteli", () => {
  const versions = new Set();
  for (const ending of [0, 1, 2, null]) {
    const f = {
      temporary: ending == null,
      ending: ending ?? 1,
      unsealed: true,
    };
    const e = closingStory(f);
    assert.equal(e.letter, null);
    assert.ok(e.archive);
    versions.add(e.archive);
    assert.match(closingStory(f, { delivered: 0 }).letter, /vstupenky/);
    assert.match(closingStory(f, { delivered: 2 }).letter, /klíč/);
    assert.equal(closingStory({ ...f, unsealed: false }).archive, null);
  }
  assert.equal(versions.size, 4);
});
test("Batoh · libovolné pořadí, změna trasy, soukromí a zákaz duplicit", () => {
  const { r, act } = game(4);
  const go = (frame) => act(1, "film", { choice: "start", frame }).story;
  for (const bad of [null, false, -1, 3, 1.2, "0"])
    assert.equal(go(bad).film.tour, false);
  go(0);
  for (const i of [2, 0, 1]) {
    const f = go(i);
    assert.deepEqual(f.destination, point(frames[i].at));
    Object.assign(r.players[0], f.destination);
    const picked = act(1, "interact").story;
    assert.ok(picked.bag.reels.includes(i));
    assert.equal(go(i).film.tour, false);
  }
  assert.deepEqual(act(1, "sync").story.bag.reels, [0, 1, 2]);
  assert.deepEqual(act(2, "sync").story.bag.reels, []);
  assert.equal(act("a", "sync").story.bag, null);
  const old = r.players[1];
  old.found = 2;
  old.tour = true;
  assert.deepEqual(act(2, "sync").story.destination, point(frames[2].at));
  assert.deepEqual(act(2, "sync").story.bag.reels, [0, 1]);
});
test("Lístek prodlouží jen vlastní aktivní úlohu, nezmění hodiny scény ani čas záložního příjmu", () => {
  const { r, act } = game(4, false);
  Object.assign(r.players[0], target(1, 0));
  assert.ok(act(1, "interact").story.bag.ticket);
  assert.equal(act(1, "punch").story.bag.punched, undefined);
  for (let n = 1; n < 5; n++) act(0, "advance");
  Object.assign(r.players[0], target(5, 0));
  const a = act(1, "interact").story;
  assert.equal(a.task.seconds, 45);
  const b = act(1, "punch").story;
  assert.equal(b.task.seconds, 60);
  assert.equal(b.remaining, a.remaining);
  assert.equal(b.radio.wait, a.radio.wait);
  assert.equal(act(1, "punch").story.task.seconds, 60);
  assert.equal(act(1, "sync", {}, 45100).story.complete, false);
  assert.equal(act(1, "sync", {}, 60100).story.complete, true);
  assert.equal(act(2, "sync", {}, 60100).story.bag.ticket, false);
});

import { rooms, overlay, receipt } from "./app/negative.js";
test("Prázdná židle · každá poloha šablony je jedinečná a zůstává na snímku", () => {
  const positions = new Set();
  for (let r = 0; r < 4; r++)
    for (let x = 0; x < 3; x++)
      for (let y = 0; y < 3; y++) {
        const holes = overlay([r, x, y]);
        assert.ok(holes.every((i) => i >= 0 && i < 25));
        positions.add(holes.join());
      }
  assert.equal(positions.size, 36);
});
for (const share of [false, true])
  test(
    "Prázdná židle · nálezy mezi scénami a " +
      (share ? "předání důkazu" : "utajení důkazu"),
    () => {
      const { r, act } = game(4);
      const p = r.players[0];
      for (let n = 1; n < 5; n++) act(0, "advance");
      const search = (i) => {
        act(1, "seek", { choice: i });
        const initial = p.pieces ?? 0;
        assert.equal(
          act(1, "inspect", { choice: rooms[i].find }).story.bag.pieces,
          initial,
        );
        Object.assign(p, { x: rooms[i].x, y: rooms[i].y });
        assert.equal(act(1, "interact").story.task, null);
        assert.ok(act(1, "inspect", { choice: 0 }).story.bag.note);
        return act(1, "inspect", { choice: rooms[i].find }).story.bag;
      };
      assert.equal(search(0).pieces, 1);
      act(0, "advance");
      act(0, "advance");
      const bag = search(1);
      assert.equal(bag.pieces, 3);
      assert.equal(act(2, "sync").story.bag.pieces, 0);
      assert.equal(act("a", "sync").story.bag, null);
      p.marks = overlay([3, 1, 2]);
      for (const position of [
        [0, 0, 0],
        [3, 1, 3],
        [3, 1],
        [3, 1, null],
      ])
        assert.ok(!act(1, "develop", { position }).story.bag.developed);
      assert.equal(act(1, "sharePrint").story.printShared, false);
      assert.ok(act(1, "develop", { position: [3, 1, 2] }).story.bag.developed);
      const before = r.festival.truth;
      if (share) {
        act(1, "sharePrint");
        act(1, "sharePrint");
      }
      assert.equal(r.festival.truth, before + Number(share));
      act(0, "advance");
      act(0, "advance");
      assert.equal(
        dispatchConversation(act(2, "sync").story).includes(receipt),
        share,
      );
    },
  );

function openLink(time = 100) {
  const { act, r } = game(4);
  for (let n = 1; n < 5; n++) act(0, "advance");
  r.players[0].developed = true;
  const owner = act(1, "sharePrint", {}, time).story.link;
  return { owner, act, r };
}
test("Druhá kopie · oddělené části, odmítnutí cizího pásu a jediný týmový bonus", () => {
  const { act, r, owner } = openLink();
  const peer = act(2, "sync").story.link;
  assert.equal(owner.seconds, 40);
  assert.equal(owner.targets[0], null);
  assert.equal(peer.targets[1], null);
  assert.equal(act("a", "sync").story.link, null);
  assert.equal(act(0, "sync").story.link, null);
  const A = { lane: 0, order: peer.targets[0] },
    B = { lane: 1, order: owner.targets[1] };
  const score = r.festival.autonomy;
  for (const bad of [
    B,
    { lane: 0, order: [1, 2] },
    { lane: 0, order: null },
    { lane: -1, order: A.order },
  ]) {
    assert.deepEqual(act(1, "transmit", bad).story.link.locked, [false, false]);
  }
  assert.deepEqual(act(1, "transmit", A).story.link.locked, [true, false]);
  assert.equal(act(2, "transmit", B).story.link.status, "saved");
  act(3, "transmit", B);
  assert.equal(r.festival.autonomy, score + 1);
  for (let n = 5; n < 9; n++) act(0, "advance");
  assert.ok(
    dispatchConversation(act(1, "sync").story).some(([, text]) =>
      text.includes("Slyším přístav"),
    ),
  );
});
test("Druhá kopie · pauza, záložní přístup, vypršení bez ztráty původního snímku", () => {
  const { act, r } = openLink();
  act(0, "pause", {}, 10100);
  assert.equal(act(1, "sync", {}, 60100).story.link.seconds, 30);
  act(0, "pause", {}, 60100);
  assert.equal(act(1, "sync", {}, 70099).story.link.targets[0], null);
  const backup = act(1, "sync", {}, 70100).story.link;
  assert.ok(backup.targets.every(Array.isArray));
  act(1, "transmit", { lane: 1, order: backup.targets[1] }, 70200);
  const end = act(
    1,
    "transmit",
    { lane: 0, order: backup.targets[0] },
    90100,
  ).story;
  assert.equal(end.link.status, "lost");
  assert.ok(end.printShared);
  assert.equal(r.festival.relayed, undefined);
  assert.equal(act(1, "sharePrint", {}, 90101).story.link.status, "lost");
});
test("Druhá kopie · respektuje konec scény", () => {
  assert.equal(openLink(165100).owner.seconds, 15);
  assert.equal(openLink(171100).owner, null);
});

import { guard, visible } from "./app/patrol.js";
import { restoreDraft } from "./app/draft.js";
test("Archiv · hlídka se otočí, regál zastaví světlo", () => {
  assert.deepEqual(guard(0), guard(18000));
  assert.equal(guard(8999).dir, 1);
  assert.equal(guard(9000).dir, -1);
  assert.equal(visible(guard(0), { x: 260, y: 304 }), true);
  assert.equal(visible(guard(0), { x: 260, y: 240 }), false);
  assert.equal(visible(guard(0), { x: 50, y: 304 }), false);
});
test("Archiv · odhalení dočasně blokuje jen bonusovou desku", () => {
  const { act, r } = game(4);
  for (let n = 1; n < 8; n++) act(0, "advance");
  Object.assign(r.players[0], { x: 280, y: 304 });
  assert.equal(act(1, "pad", { choice: 0 }).story.vault.warning, true);
  assert.equal(act(1, "sync", {}, 1099).story.vault.blocked, 0);
  assert.equal(act(1, "sync", {}, 1100).story.vault.blocked, 5);
  Object.assign(r.players[0], plates[0]);
  assert.equal(act(1, "sync", {}, 1200).story.vault.lights[0], false);
  assert.equal(act(1, "sync", {}, 6100).story.vault.lights[0], true);
});
test("Archiv · skrytí ukončí varování a čas se v pauze nehýbe", () => {
  const { act, r } = game(4);
  for (let n = 1; n < 8; n++) act(0, "advance");
  Object.assign(r.players[0], { x: 280, y: 304 });
  act(1, "pad", { choice: 1 });
  assert.equal(act(1, "hide", {}, 900).story.vault.warning, false);
  act(0, "pause", {}, 1900);
  assert.equal(act(1, "sync", {}, 11900).story.vault.hidden, 3);
  act(0, "pause", {}, 11900);
  const state = act(1, "hide", {}, 12900).story.vault;
  assert.equal(state.hidden, 2);
  assert.equal(state.cooldown, 10);
  assert.equal(state.blocked, 0);
});
test("Rozehrané desky odmítnou cizí a poškozené tahy", () => {
  for (const scene of [2, 5, 7, 8, 11, 13, 17]) {
    const board = makeBoard(scene);
    const moves = solution(board);
    assert.deepEqual(restoreDraft(board, "a", { id: "a", moves }), moves);
    assert.deepEqual(restoreDraft(board, "b", { id: "a", moves }), []);
    for (const invalid of [[-1], [null], [999], Array(130).fill(1), false])
      assert.deepEqual(
        restoreDraft(board, "a", { id: "a", moves: invalid }),
        [],
      );
  }
});

test("Pauza zmrazí hru, ale dál ukazuje výpadek a návrat spojení", () => {
  const { act } = game(4);
  const start = act(0, "pause").story.remaining;
  assert.equal(act(0, "sync", {}, 8100).players[0].online, true);
  const paused = act(0, "sync", {}, 11100);
  assert.equal(paused.players[0].online, false);
  assert.equal(paused.story.remaining, start);
  act(1, "sync", {}, 11200);
  const current = act(0, "sync", {}, 11300);
  assert.equal(current.players[0].online, true);
  assert.equal(current.players[1].online, false);
  assert.equal(current.story.remaining, start);
});

test("Hostitel prodlouží otevřený kvíz jednou a vidí stav bez odpovědí", () => {
  const { act, r } = game(4);
  act(0, "advance");
  Object.assign(r.players[0], target(2, 0));
  act(1, "interact");
  assert.equal(act(0, "extend").story.extended, false);
  const paused = act(0, "pause", {}, 10100);
  assert.equal(paused.players[0].progress, "active");
  assert.equal(paused.players[1].progress, "pending");
  assert.equal(act(2, "extend", {}, 10100).story.extended, false);
  assert.equal(act(0, "extend", { scene: 1 }, 10100).story.extended, false);
  assert.equal(act(0, "extend", {}, 10100).story.remaining, 200);
  assert.equal(act(0, "extend", {}, 15100).story.remaining, 200);
  const player = act(1, "sync", {}, 15100);
  assert.equal(player.story.quiz.seconds, 50);
  assert.ok(player.players.every((a) => !("progress" in a)));
  act(0, "pause", {}, 15100);
  assert.equal(act(0, "sync", {}, 65099).story.count, 0);
  assert.equal(act(0, "sync", {}, 65100).story.count, 1);
  assert.equal(act(0, "pause", {}, 65100).players[0].progress, "done");
  act(0, "pause", {}, 65100);
  assert.equal(act(0, "advance", {}, 65100).story.extended, false);
});
test("Odpojený hráč po vypršení kvízu nezdržuje ostatní", () => {
  const { act, r } = game(4);
  act(0, "advance");
  for (let i = 0; i < 4; i++) {
    Object.assign(r.players[i], target(2, i));
    act(i + 1, "interact");
    if (i) act(i + 1, "answer", { answer: festivalFilms[i][2] });
  }
  assert.equal(act(0, "sync", {}, 30100).story.scene, 3);
  assert.ok(!r.players[0].credit);
  act(0, "advance", {}, 30100);
  const vote = act(0, "pause", {}, 30100);
  assert.ok(vote.players.every((a) => !("progress" in a)));
  assert.equal(act(0, "extend", {}, 30100).story.extended, false);
});

test("Prodloužení platí i u terminálu a nevrací už uzavřené pokusy", () => {
  const { act, r } = game(4, false);
  for (let n = 1; n < 5; n++) act(0, "advance");
  for (let i = 0; i < 2; i++) {
    Object.assign(r.players[i], target(5, i));
    act(i + 1, "interact", {}, 100 + i * 10000);
  }
  act(0, "pause", {}, 45100);
  act(0, "extend", {}, 45100);
  assert.equal(act(1, "sync", {}, 45100).story.complete, true);
  assert.equal(act(2, "sync", {}, 45100).story.task.seconds, 40);
  act(0, "pause", {}, 45100);
  assert.equal(act(2, "sync", {}, 85100).story.complete, true);
});

test("Poslední hráč stihne vyslechnout Miru a pauza zachová zbývající čas", () => {
  const { act, r } = game(4);
  act(0, "advance");
  act(0, "advance");
  r.players.forEach((p, i) => {
    Object.assign(p, target(3, i));
    if (i) act(i + 1, "interact");
  });
  const reply = act(1, "interact", { listen: true }).story;
  assert.ok(reply.listening && reply.memory && !reply.canMove);
  assert.equal(act(0, "sync").story.memory, null);
  assert.equal(act(2, "sync").story.listening, false);
  const end = r.players[0].miraUntil;
  act(0, "pause", {}, 200);
  assert.equal(act(0, "sync", {}, end + 1).story.scene, 3);
  act(0, "pause", {}, end + 200);
  assert.equal(act(1, "sync", {}, 2 * end - 1).story.scene, 3);
  assert.equal(act(1, "sync", {}, 2 * end).story.scene, 4);
});
