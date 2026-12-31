import { transport, operate, tapeHint } from "./odraz-tape.js";
import { questions } from "./odraz-questions.js";
import { reelKey, filmFor } from "../odraz-cuts.js";
import {
  helpSite,
  onDetour,
  repairPending,
  newBoard,
  adjust,
  readyBoard,
  guidance,
  savePassenger,
  jobs20,
} from "./odraz-rescue.js";
import { closing, lastPage, lastTalk, canAsk } from "./odraz-finale.js";
import { livePack, liveRound, withdraw, playLive, liveView } from "./odraz-live.js";
import { reels, finishReels, reelView, projection, replies, letters } from "./odraz-projection.js";
import { jobs, inspected } from "../odraz-work.js";
import { councilMembers, cityPlan, mapKey, passage, witnesses } from "../odraz-world.js";
import { randomInt } from "node:crypto";
import { isOnline } from "../connection.js";
import { clear, point, inReach, walker } from "../plan.js";
import { consume } from "../motion.js";
import {
  testimonyAt,
  bakery,
  bakeryReply,
  memories,
  cast,
  paths,
  destination,
  chapter,
  record,
  introduction,
  offer,
  decisions,
  rescueChoices,
  rescue,
  future,
  aftermath,
  endings,
} from "./odraz-story.js";
import { taskFor, manual, solve, hint, streets } from "./odraz-tasks.js";

function check(ok, message = "Tato akce už není dostupná.") {
  if (!ok) throw Error(message);
}
const indices = (q) => q.roles.map((_, i) => i).filter((i) => !q.away.includes(i));
const role = (q) => q.roles.map((k) => cast[k]);
const options = (q) => (q.ch === 22 ? future(q) : q.ch === 20 ? rescueChoices(q) : decisions[q.ch]);
const result = (q) =>
  options(q)
    ?.slice(1)
    .find((x) => x[0] === q.votes[q.ch]);
const reached = (q, i) => q.visited[i] || !destination(q, i);
const working = (q, i) => q.workplaces && q.ch === 1 && !q.solved[i];
const finished = (q, i) =>
  (!q.reels || (q.reels.open && q.personal[i].screen === 2)) &&
  !working(q, i) &&
  (q.ch !== 2 || !q.escortEnabled || !!q.reunion) &&
  reached(q, i) &&
  (!q.task || q.solved[i]) &&
  (!offer(q, i) || q.personal[i][q.ch]);
const complete = (q) => indices(q).every((i) => finished(q, i));
const locked = (q) => indices(q).every((i) => q.ready[i]);
const delegate = (q) => indices(q).find((i) => q.roles[i] === 0 && q.ch === 14) ?? indices(q)[0];

// A closure or a changed prop can cover the last saved position.
function ensureFooting(q) {
  if (!q.ch) return;
  q.walkers.forEach((p, i) => {
    const key = zone(q, i);
    if (clear(p.x, p.y, key)) return;
    let nearest,
      distance = Infinity;
    cityPlan(key).grid.forEach((row, y) =>
      row.forEach((type, x) => {
        if (!type || type === "closed") return;
        const candidate = point([x, y]);
        const d = (candidate.x - p.x) ** 2 + (candidate.y - p.y) ** 2;
        if (d < distance) {
          nearest = candidate;
          distance = d;
        }
      }),
    );
    if (nearest) Object.assign(p, nearest);
  });
}
function enter(q, ch) {
  const n = q.roles.length;
  Object.assign(q, {
    ch,
    step: "odraz-" + ch + (q.epoch ? "-" + q.epoch : ""),
    checkpoints: ch >= 1 && ch <= 22 ? [...(q.checkpoints ?? []), ch] : q.checkpoints,
    revision: q.revision + 1,
    ready: {},
    legs: {},
    route: {},
    visited: {},
    disbanded: false,
    ballots: {},
    round: 1,
    tied: null,
    solved: {},
    task: taskFor(ch, n, q.hall),
    live: liveRound(q, ch),
    reels: q.cinema && ch === 6 ? reels(n) : null,
    ping: null,
    skill: {},
    away: [],
  });
  if (paths(q).length === 1) q.route[0] = 0;
  if (ch === 15)
    q.personal.forEach((p, i) => {
      p.note15 = record(q, i);
    });
  if (ch === 6) q.photo = { tiles: [4, 0, 3, 2, 5, 1], version: 0 };
  if (ch === 1) q.walkers = role(q).map((a) => point(a.start));
  ensureFooting(q);
  if (ch === 23 && q.contest) {
    const seats = indices(q).filter((i) => q.eligible[i]);
    const top = Math.max(...seats.map((i) => q.score[i]));
    const pool = seats.filter((i) => q.score[i] === top);
    if (pool.length) q.winner = pool[randomInt(pool.length)];
  }
}
function begin(r, contest) {
  const pack = r.family ?? r.party ?? {},
    list = r.players;
  const q = {
    odraz: true,
    escortEnabled: true,
    workplaces: true,
    cinema: true,
    hall: true,
    finale: true,
    sharedEnding: !r.solo,
    clips: [],
    dispatch: true,
    livePack: r.solo ? null : livePack(pack),
    casting: true,
    roles: list.map(() => null),
    revision: 0,
    walkers: list.map(() => point([34, 17])),
    recent: [],
    personal: list.map(() => ({})),
    shared: [],
    votes: {},
    history: [],
    score: list.map(() => 0),
    contest: contest === true,
    eligible: list.map((p) => p.winnerEligible !== false),
    gifts: pack.gifts ?? [],
    cards: pack.cards?.slice(0, 3) ?? [],
    posters: pack.posters ?? [],
    dedication: pack.dedication,
    keepsakes: list.map((p) => pack.profiles?.find((x) => x.id === p.familyProfileId)?.slogan ?? ""),
  };
  enter(q, 0);
  r.phase = "shore";
  r.shore = q;
}
export function practice(token) {
  const r = { solo: true, players: [{ token, name: "Ty", last: Date.now() }] };
  begin(r, false);
  return r;
}
function next(q) {
  if (q.casting) {
    // Keep an absent player's selection. Allocate unclaimed roles only after
    // everyone still at the table has confirmed their own choice.
    for (const seat of q.away) {
      if (q.roles[seat] == null) q.roles[seat] = cast.findIndex((_, role) => !q.roles.includes(role));
    }
    q.casting = false;
    enter(q, 0);
    q.step = "odraz-film";
  } else {
    const key = q.clips && reelKey(q);
    if (key && !q.cut) {
      q.cut = key;
      q.clips.push(key);
      q.ready = {};
      q.step = "odraz-cut-" + q.ch;
      q.revision++;
      return;
    }
    delete q.cut;
    q.history.push([chapter(q).title, result(q)?.[1]]);
    enter(q, q.ch + 1);
  }
}
function arrangeEscort(q) {
  if (!q.escortEnabled || q.ch !== 2 || q.reunion) return;
  const active = indices(q);
  if (!active.every((i) => q.personal[i][2])) return;
  const guides = active.filter((i) => q.personal[i][2] === "find");
  if (!guides.length) {
    q.reunion = "patrol";
    delete q.guide;
    return;
  }
  const j = guides[0];
  q.guide = j;
  if (q.legs[j] === 1) {
    q.legs[j] = 2;
    q.visited[j] = false;
    delete q.skill[j];
  }
  if (q.visited[j]) {
    q.reunion = "family";
    delete q.guide;
  }
}
function settle(q) {
  const active = indices(q);
  if (!options(q) || result(q) || !complete(q)) return;
  if (q.round === 3) {
    const vote = q.ballots[delegate(q)];
    if (vote) q.votes[q.ch] = vote;
    return;
  }
  if (!active.every((i) => q.ballots[i])) return;
  const counts = {};
  for (const i of active) {
    const k = q.ballots[i];
    counts[k] = (counts[k] ?? 0) + 1;
  }
  const ties = Object.keys(counts).filter((k) => counts[k] === Math.max(...Object.values(counts)));
  if (ties.length === 1) q.votes[q.ch] = ties[0];
  else {
    q.round++;
    q.ballots = {};
    q.tied = ties;
    q.revision++;
  }
}
function routesOpen(q) {
  return paths(q).length > 1 && !q.disbanded;
}
function spot(q, i) {
  const target = destination(q, i);
  if (!target) return;
  const [name, x, y] = target;
  return { name, ...point([x, y]) };
}
function deck(q, i) {
  return q.walkers[i]?.deck ?? "city";
}
function zone(q, i) {
  return mapKey(deck(q, i), q.ch);
}
const neighbors = [
  [
    "Technik",
    "Tvůj táta mi zabral ponk. Říkal, že jestli chceš pomoct, máš přinést dvě pružiny. Prý víš jaké.",
    "Dneska si tvůj táta nechal ujet výtah. Chtěl si sám vybrat, kdy nastoupí.",
  ],
  [
    "Knihovnice",
    "Dneska se mě jedna holka zeptala, jak se pozná chyba v učebnici. Ukázala jsem jí tvůj podpis pod opravou.",
    "Tvoje babička tu včera učila děti číst vodoznaky. Ani jednou nemusela říct něčí jméno.",
  ],
  [
    "Asistentka",
    "Vrátil jsi kartu a za minutu zhaslo tvoje jméno na dveřích. Fotku s bráchou jsem ti schovala.",
    "Viděla jsem tě při hlasování. Dvakrát jsi zvedl ruku a zase ji dal dolů. V zápisu máme jednomyslně.",
  ],
  [
    "Sestra",
    "Ten pán z poradny vzkazuje, že na tebe má pořád vztek. A jestli mu můžeš poslat recept na ten čaj.",
    "Dneska se mě ptal, jestli si tu zahradu pamatuju taky. Noro, co přesně jste mu pouštěli?",
  ],
  [
    "Kurátor",
    "Prší. Tvoje máma shání plachtu na obrazy. Dvě sousedky jí už drží žebřík.",
    "Přišel kluk s kopií tvého obrazu. V rohu dokreslil uličku. Prý mu tam chyběla cesta k vám.",
  ],
  [
    "Radní",
    "Na služebně po tobě zůstala dětská kresba. Strážník ji chtěl sundat. Nakonec jí sehnal rám.",
    "Přišel za mnou kluk s aktovkou. Chtěl vědět, co má zítra udělat jinak, aby ho hlídka pustila.",
  ],
  [
    "Převozník",
    "Děda mi dneska mával od vody. Už jsem ho chtěl svézt zpátky. Prý si tu cestu ještě jednou projde.",
    "Děda si do autobusu vzal metr. Chce mi ukázat, kolik kroků by ušetřil, kdyby se znovu otevřel průchod.",
  ],
];
function neighbor(q, i) {
  if (q.ch < 11 || q.ch > 15 || !q.personal[i][10]) return;
  const [name, left, right] = neighbors[q.roles[i]];
  return { name, line: q.personal[i][10] === "left" ? left : right };
}
function field(q, i) {
  if (routesOpen(q) || q.casting) return;
  const active = indices(q).filter((j) => !reached(q, j));
  if (!active.length) return;
  const floor = deck(q, i < 0 ? active[0] : i);
  const sites = (i < 0 ? active.filter((j) => deck(q, j) === floor) : [i])
    .map((j) => spot(q, j))
    .filter((s, k, a) => s && a.findIndex((b) => b?.name === s.name) === k);
  if (!sites.length) return;
  return {
    sites,
    guide: q.ch === 2 ? q.guide : undefined,
    deck: floor,
    zone: mapKey(floor, q.ch),
    arrived: q.roles.map((_, j) => !active.includes(j)),
    active: i < 0 || active.includes(i),
    title: chapter(q).mission,
    verb:
      q.ch === 2 && q.legs[i] === 2
        ? "Dovést k Miře"
        : i >= 0 && passage(floor, q.ch, q)
          ? "Projít"
          : i >= 0 && onDetour(q, i)
            ? "Doprovodit"
            : q.ch === 20 && q.dispatch && q.legs[i]
              ? "Zapojit článek"
              : q.ch === 20 && !q.legs[i]
                ? "Vzít článek"
                : q.ch === 2 && !q.legs[i]
                  ? "Na slavnost"
                  : "Prozkoumat",
    hint:
      i < 0
        ? q.ping
          ? q.ping.text
          : "Sledujte skupinu na mapě. Cíle a pokyny máte na svých telefonech."
        : destination(q, i)[3],
  };
}
// Both foyers have a broad stairway. Keep neighbours apart on arrival.
const stairOffsets = [
  [0, 0],
  [-2, 0],
  [2, 0],
  [-1, -3],
  [2, -3],
  [-4, 1],
  [4, 0],
];
function visit(q, i) {
  const door = passage(deck(q, i), q.ch, q);
  if (door) {
    const [dx, dy] = door[4] === "hall" || door[4] === "lumen" ? stairOffsets[i] : [0, 0];
    q.walkers[i] = { ...point([door[5] + dx, door[6] + dy]), deck: door[4] };
    delete q.skill[i];
    return;
  }
  if (!q.legs[i] && (q.ch === 2 || q.ch === 20 || (q.ch === 10 && q.votes[9] === "town"))) {
    q.legs[i] = 1;
    delete q.skill[i];
    return;
  }
  if (onDetour(q, i)) {
    savePassenger(q, i);
    delete q.skill[i];
    return;
  }
  if (q.ch === 20 && q.dispatch) {
    const p = q.personal[i];
    p.board = newBoard(q.route[i]);
    if (p.passenger) adjust(p.board, guidance(p.board));
    delete q.skill[i];
  }
  q.visited[i] = true;
  if (q.reels || q.task?.sheets) {
    delete q.skill[i];
    return;
  }
  if (q.ch === 2 && q.legs[i] === 2) {
    arrangeEscort(q);
    return;
  }
  if (working(q, i)) {
    delete q.skill[i];
    return;
  }
  const note = record(q, i);
  if (note) q.personal[i]["note" + q.ch] = note;
}
function advice(q, i) {
  const who = role(q)[i];
  if (q.ch === 1) return who.excuse + " Doporučuji přijmout vysvětlení.";
  if (q.ch === 2 && !q.reunion) return "Doporučuji počkat na hlídku. " + reportsFor(q, i);
  if (q.ch === 4)
    return (
      "Doporučuji " + (q.roles[i] % 2 ? "zveřejnit nabídku." : "přijmout ochranu. Usnadní přístup do depa.")
    );
  if (q.ch === 6) return trace(q, i);
  if (q.ch === 13) return "Vaše bezpečí má přednost. Další možnosti skryji, dokud riziko nepomine.";
}
function reportsFor(q, i) {
  return q.roles[i] % 2 ? "Cesta k náměstí je otevřená." : "Přívoz má přednost před chodci.";
}
function trace(q, i) {
  const p = q.personal[i];
  return [
    [1, "Přijmout vysvětlení"],
    [2, "Nechat pátrat službu"],
    [4, q.roles[i] % 2 ? "Ukázat nabídku týmu" : "Přijmout nabídku"],
  ]
    .filter(([ch]) => p[ch])
    .map(
      ([ch, msg]) =>
        msg +
        " → " +
        offer({ ...q, ch }, i)
          .slice(1)
          .find((a) => a[0] === p[ch])[1],
    )
    .join(" · ");
}
function bonus(q) {
  return q.cards[[1, 3, 8].indexOf(q.ch)];
}
function canUse(q, i) {
  return (
    !passage(deck(q, i), q.ch, q) &&
    [3, 5, 11].includes(q.ch) &&
    !reached(q, i) &&
    ([0, 2, 5, 6].includes(q.roles[i]) || q.personal[i][4] === "accept") &&
    !q.legs[i] &&
    !routesOpen(q)
  );
}
function power(q, i) {
  const k = q.roles[i];
  if (!q.skill[i]) return;
  if (!reached(q, i)) {
    if (q.ch === 2 && q.legs[i] === 2) return "Žlutá stopa vede od branky přes molo k Miře.";
    if (q.ch === 2 && q.legs[i]) return cast[k].skill + " · " + record(q, i);
    if (q.ch === 1) return cast[k].job + " · " + cast[k].place + ". Ověř záznam přímo na místě.";
    if (passage(deck(q, i), q.ch, q)) return "Přechod · " + passage(deck(q, i), q.ch, q)[3];
    if (q.ch === 20 && q.dispatch && q.legs[i] && !q.personal[i].passenger)
      return onDetour(q, i)
        ? "Pomoc můžeš přenechat místní hlídce."
        : helpSite(q, i)[3] + " Pomůže ti s prvním krokem opravy.";
    if (canUse(q, i)) return "Přístup ověřen. Záznam můžeš otevřít i na dálku.";
    return (k === 6 ? "Průchozí spojení · " : "Cíl · ") + spot(q, i).name + ". " + destination(q, i)[3];
  }

  if (repairPending(q, i)) return;
  if (q.task?.sheets || (q.task?.lines && !q.solved[i])) return;
  if (q.ch === 6 && k === 4) return "Hledej odraz ve spodní části výlohy. Záře lamp je na pravé straně.";
  if (working(q, i)) return jobs[k].hint;
  if (q.ch === 1) return cast[k].insight;
  if (q.ch === 5 && !q.solved[i]) return tapeHint(q.task.units?.[i] ?? transport());
  if (q.task?.order && [3, 11, 12].includes(q.ch)) return;
  if (k === 1 && q.task?.order)
    return (
      "Časová osa · " +
      manual(q, i).labels[q.task.order.indexOf(0)] +
      " → " +
      manual(q, i).labels[q.task.order.indexOf(1)]
    );
  if (k === 3 && q.ch === 10)
    return "Mira se zarazí pokaždé, když mluvíme o rozhodování za druhé. Chce si hlášení přečíst sama.";
  return hint(q, i) ?? record(q, i) ?? cast[k].insight;
}
function change(r, b, i, admin, now) {
  const q = r.shore,
    { op, value: v } = b,
    c = q.ch;
  check(b.step === q.step && b.revision === q.revision, "Hra mezitím pokročila. Zkus to znovu.");
  if (op === "pause") {
    check((admin || r.solo) && typeof v === "boolean");
    q.paused = v;
    return;
  }
  check(!q.paused, "Hra je pozastavená.");
  if (q.cut && op !== "away") {
    if (admin) {
      check(op === "next" && locked(q), "Čekáme na dočtení scény.");
      return next(q);
    }
    check(indices(q).includes(i) && (op === "ready" || op === "reading"));
    q.ready[i] = op === "ready";
    if (r.solo && q.ready[i]) next(q);
    return;
  }
  if (q.sharedEnding && ["endingPage", "endingWait", "endingSkip"].includes(op)) {
    const page = q.tvPage ?? 0;
    check(c === 23 && q.finale && Number.isInteger(v) && v >= 0 && v <= lastPage);
    if (!admin) {
      check(i >= 0 && page < lastPage && indices(q).includes(i));
      if (op === "endingWait") {
        check(v === page && q.ready[i]);
        delete q.ready[i];
      } else {
        check(op === "endingPage" && v === page + 1);
        q.ready[i] = true;
      }
      return;
    }
    check(op !== "endingWait" && Math.abs(v - page) === 1);
    if (v > page) {
      const pending = indices(q).filter((j) => !q.ready[j]);
      check(
        !pending.length ||
          (op === "endingSkip" && pending.every((j) => !isOnline(now, r.players[j].last, "lobby"))),
        "Čekáme na potvrzení všech hráčů.",
      );
    }
    q.tvPage = v;
    q.ready = {};
    q.revision++;
    return;
  }
  if (op === "endingPage") {
    check(c === 23 && q.finale && (admin || i >= 0) && Number.isInteger(v) && v >= 0 && v <= lastPage);
    const prev = (admin ? q.tvPage : q.personal[i].page) ?? 0;
    check(Math.abs(prev - v) === 1);
    if (admin) q.tvPage = v;
    else q.personal[i].page = v;
    return;
  }
  if (op === "screen") {
    check(q.reels?.open && Number.isInteger(v) && v >= 0 && v <= 2);
    if (admin) {
      check(Math.abs(v - q.reels.screen) === 1);
      q.reels.screen = v;
    } else {
      check(indices(q).includes(i) && !q.ready[i] && Math.abs(v - (q.personal[i].screen ?? 0)) === 1);
      q.personal[i].screen = v;
      delete q.skill[i];
      if (v === 2) q.personal[i].note6 = record(q, i);
    }
    return;
  }
  if (op === "frame") {
    check(
      admin &&
        c === 0 &&
        !q.casting &&
        Number.isInteger(v) &&
        v >= 0 &&
        v <= introduction.length + q.roles.length,
    );
    q.frame = v;
    return;
  }
  if (op === "away") {
    check(
      admin &&
        c < 23 &&
        indices(q).includes(v) &&
        indices(q).length > 1 &&
        !isOnline(now, r.players[v].last, "lobby"),
      "Tento hráč je připojený.",
    );
    q.away.push(v);
    if (q.casting || q.cut) return;
    withdraw(q, v);
    arrangeEscort(q);
    finishReels(q, indices(q));
    if (routesOpen(q) && paths(q).length > indices(q).length) q.disbanded = true;
    if (q.disbanded && paths(q).length)
      for (const j of indices(q)) q.route[j] ??= indices(q).indexOf(j) % paths(q).length;
    settle(q);
    return;
  }
  if (op === "next") {
    check(admin && c < 23 && locked(q), "Čekáme na potvrzení všech hráčů.");
    return next(q);
  }
  if (op === "routes") {
    check(
      admin &&
        routesOpen(q) &&
        indices(q).every((j) => q.route[j] != null) &&
        paths(q).every((_, k) => indices(q).some((j) => q.route[j] === k)),
      "Každá cesta potřebuje alespoň jednoho hráče.",
    );
    q.disbanded = true;
    return;
  }
  check(i >= 0 && !q.away.includes(i));
  const p = q.personal[i];
  if (q.casting && op === "role") {
    check(
      Number.isInteger(v) && cast[v] && !q.ready[i] && !q.roles.includes(v),
      "Tuto postavu už někdo vybral.",
    );
    q.roles[i] = v;
    return;
  }
  if (op === "publishNote") {
    // Only completed chapters and the caller's own case records. No dialogue,
    // secret or private memory can be addressed through this action.
    check(Number.isInteger(v) && v >= 1 && v < c && c < 23);
    const text = p["note" + v];
    check(typeof text === "string" && text && !q.shared.some(a => a.i === i && a.text === text));
    q.shared.push({ i, text, ch: v });
    return;
  }
  if (op === "live") {
    check(
      q.live && indices(q).length > 1 && finished(q, i) && playLive(q, i, v),
      "Zadání nebo obsazení se změnilo. Zkontroluj kartu.",
    );
    return;
  }
  if (op === "reading") {
    check(!r.solo && c < 23 && q.ready[i]);
    delete q.ready[i];
    return;
  }
  if (op === "ready") {
    check(c < 23 && q.roles[i] != null && !routesOpen(q) && finished(q, i) && (!options(q) || result(q)));
    q.ready[i] = true;
    if (r.solo) next(q);
    return;
  }
  check(!q.casting);
  if (routesOpen(q)) {
    check(op === "route" && Number.isInteger(v) && paths(q)[v]);
    q.route[i] = v;
    if (r.solo && q.dispatch && c === 20) q.disbanded = true;
    return;
  }
  if (op === "divert") {
    check(
      c === 20 &&
        q.dispatch &&
        q.skill[i] &&
        q.legs[i] &&
        !reached(q, i) &&
        !p.passenger &&
        typeof v === "boolean" &&
        v !== !!p.divert,
    );
    p.divert = v;
    delete q.skill[i];
    return;
  }
  if (op === "hide") {
    delete q.skill[i];
    return;
  }
  if (op === "skill") {
    check(c >= 1 && c < 21);
    if (q.reels && reached(q, i) && p.screen !== 2) {
      if (!q.reels.open) q.reels.sent[i] = true;
      return;
    }
    q.skill[i] = true;
    return;
  }
  if (op === "ping") {
    check(!reached(q, i));
    q.ping = {
      deck: deck(q, i),
      x: q.walkers[i].x,
      y: q.walkers[i].y,
      text: role(q)[i].name + " volá na pomoc · " + spot(q, i).name,
    };
    return;
  }
  if (op === "shortcut") {
    check(q.skill[i] && canUse(q, i));
    // A remote inspection never moves the avatar.
    visit(q, i);
    return;
  }
  if (op === "listen" || op === "bread" || op === "followUp") {
    const follow = op === "followUp";
    if (follow) check(Array.isArray(v) && v.length === 2);
    const job = bakery(q);
    if (op === "bread") {
      check(job?.name && v === job.step && p.breadTalk === job.step, "Nejdřív se zeptej, co je potřeba.");
    }
    const person = op === "bread" ? job.name : follow ? v[0] : v;
    const witness = witnesses(deck(q, i), c, q.votes[11]).find(
      ([name]) => name === person && !(person === "Ada" && c === 2 && (q.guide != null || q.reunion)),
    );
    check(
      !reached(q, i) && witness && inReach(q.walkers[i], point(witness.slice(1)), zone(q, i)),
      "Dojdi blíž k postavě.",
    );
    const key = "note" + c + "-" + person;
    if (follow) {
      check(p[key], "Nejdřív postavu oslov.");
      const topic = questions(q, i, person).find(([id]) => id === v[1]);
      check(topic, "Tahle otázka už není dostupná.");
      p.follow ??= {};
      p.follow[c + "-" + person + "-" + topic[0]] ??= {
        ch: c,
        name: person,
        question: topic[1],
        answer: topic[2],
      };
      return;
    }
    if (op === "bread") {
      p[key] = person + " · " + bakeryReply(job.step);
      q.bread = job.step + 1;
    } else {
      if (job?.name === person) p.breadTalk = job.step;
      const local = neighbor(q, i);
      if (local?.name === person && deck(q, i) === "city") {
        p[key] = person + " · " + local.line;
        p.metNeighbor = true;
      } else p[key] = person + " · " + testimonyAt(person, c, q.roles[i], q);
    }
    return;
  }
  if (op === "streetVisit") {
    check(
      !reached(q, i) && v === 0 && inReach(q.walkers[i], spot(q, i), zone(q, i)),
      "Přijdi blíž ke značce.",
    );
    visit(q, i);
    return;
  }
  check(reached(q, i));
  if (repairPending(q, i)) {
    const b = p.board;
    check(
      op === "repair" && Array.isArray(v) && v.length === 2 && v[0] === b.version,
      "Ovládání se mezitím změnilo.",
    );
    if (v[1] === "connect") {
      check(readyBoard(b), "Zkontroluj zapojení stanice.");
      p.fixed = true;
      delete q.skill[i];
    } else if (v[1] === "neighbors") {
      check(q.bread === 3 && !p.neighborHelp && !readyBoard(b));
      const step = guidance(b);
      check(adjust(b, step));
      p.neighborHelp = { step };
    } else check(adjust(b, v[1]), "Tento krok nelze provést.");
    return;
  }
  if (q.task?.lines && ["repeat", "repeated", "transcript"].includes(op)) {
    const t = manual(q, i);
    if (op === "repeated") {
      check(t.requested && v === t.other);
      delete q.task.repeat[t.other];
    } else {
      check(!q.solved[i]);
      if (op === "repeat") {
        check(!t.fallback && v === t.source);
        (q.task.repeat ??= {})[i] = t.source;
      } else {
        check(typeof v === "boolean");
        (q.task.transcript ??= {})[i] = v;
        if (q.task.repeat) delete q.task.repeat[i];
      }
    }
    return;
  }
  const sharingSecret = op === "share" && v === "secret";
  if (working(q, i) && !sharingSecret) {
    check(op === "inspect" && inspected(q.roles[i], v), "Nejdřív dokonči práci na stanovišti.");
    q.solved[i] = true;
    p.note1 = record(q, i);
    delete q.skill[i];
    return;
  }
  if (q.reels && !q.reels.open && !sharingSecret) {
    const active = indices(q);
    if (op === "transmit") {
      const ref = reelView(q, i, active);
      check(ref.clue && v === ref.other && !ref.sent, "Příjemce se mezitím změnil.");
      q.reels.sent[v] = true;
      return;
    }
    check(op === "align" && !q.solved[i] && Array.isArray(v) && v.length === 2);
    const [dock, mask] = q.reels.slates[i];
    check(v[0] === dock, "Přívoz je u jiného mola. Posuň záběr vlevo nebo vpravo.");
    check(v[1] === mask, "Molo souhlasí. Zkontroluj čtyři lampy zleva doprava.");
    q.solved[i] = true;
    delete q.skill[i];
    finishReels(q, active);
    return;
  }
  if (q.reels && !sharingSecret) check(p.screen === 2, "Nejdřív si prohlédni všechny záběry.");
  if (op === "reply") {
    check(c === 6 && Array.isArray(v) && v.length === 2 && v.every(Number.isInteger));
    const [to, id] = v,
      recipient = q.personal[to];
    check(
      recipient &&
        i !== to &&
        replies[id] &&
        recipient.letters?.[i] == null &&
        q.shared.some((x) => x.i === to && x.text === recipient.noteMemory),
    );
    recipient.letters ??= {};
    recipient.letters[i] = id;
    return;
  }
  if (op === "remember") {
    check(c === 6 && !p.noteMemory);
    p.noteMemory = memories[q.roles[i]];
    return;
  }
  if (op === "compare") {
    check(c === 6 && p[1] === "copy" && !p.compared && !q.ready[i]);
    p.compared = true;
    q.shared.push({
      i,
      text: "Kopie z prvního dne · " + cast[q.roles[i]].place + " · pokyn L–17 z 8. dubna",
    });
    if (q.personal.filter((x) => x.compared).length >= Math.min(2, q.roles.length)) q.correlated = true;
    return;
  }
  if (op === "tiles") {
    check(c === 6 && !q.reflection && Array.isArray(v) && v.length === 3 && v.every(Number.isInteger));
    const [a, b, version] = v,
      photo = q.photo;
    check(version === photo.version, "Někdo právě přesunul dílek. Vyber dvojici znovu.");
    check(a >= 0 && a < 6 && b >= 0 && b < 6 && a !== b);
    const t = photo.tiles;
    [t[a], t[b]] = [t[b], t[a]];
    photo.version++;
    q.reflection = t.every((x, j) => x === j);
    return;
  }
  if (op === "share") {
    const text =
      v === "secret"
        ? cast[q.roles[i]].secret
        : v === "memory" && c === 6
          ? p.noteMemory
          : v === "note"
            ? p["note" + c]
            : undefined;
    check(c > 0 && text && !q.shared.some((a) => a.i === i && a.text === text));
    q.shared.push({ i, text, ch: c });
    return;
  }
  if (op === "quiz") {
    const card = bonus(q);
    check(card && card.options.includes(v) && !p["quiz" + c] && !q.ready[i]);
    const won = card.correct === v;
    p["quiz" + c] = won ? "Správně" : "Správně je " + card.correct;
    if (won) q.score[i]++;
    return;
  }
  if (op === "tape") {
    check(c === 5 && !q.solved[i]);
    const units = q.task.units ??= {};
    if (operate(units[i] ??= transport(), v)) {
      q.solved[i] = true;
      q.score[i]++;
      delete q.skill[i];
    }
    return;
  }
  if (op === "solve") {
    check(!q.solved[i] && solve(q, i, v));
    q.solved[i] = true;
    if (q.task.lines) delete q.skill[i];
    if (q.task.sheets) {
      const t = manual(q, i);
      q.personal[i].note9 =
        t.street +
        " · Pouze v tomto vydání vidíme jména " +
        v.map((k) => t.profiles[k].name).join(" a ") +
        ".";
      delete q.skill[i];
    }
    q.score[i]++;
    return;
  }
  if (op === "personal") {
    check(
      (!q.task || q.solved[i]) &&
        !p[c] &&
        offer(q, i)
          ?.slice(1)
          .some((a) => a[0] === v),
    );
    p[c] = v;
    arrangeEscort(q);
    if (c === 4 && v === "tell") q.shared.push({ i, text: "Voss mi nabídl ochranu za mlčení." });
    return;
  }
  if (op === "vote") {
    check(
      complete(q) &&
        !result(q) &&
        !q.ballots[i] &&
        (q.round !== 3 || i === delegate(q)) &&
        (!q.tied || q.tied.includes(v)) &&
        options(q)
          ?.slice(1)
          .some((a) => a[0] === v && !a[3]),
    );
    q.ballots[i] = v;
    settle(q);
    return;
  }
  if (op === "askCore") {
    check(c === 21 && q.solved[i] && !result(q) && canAsk(v) && !p.asked?.includes(v));
    p.asked ??= [];
    p.asked.push(v);
    return;
  }
  if (op === "claim") {
    check(!q.finale || (q.sharedEnding ? q.tvPage : p.page) === lastPage);
    check(c === 23 && i === q.winner && Number.isInteger(v) && q.gifts[v] && q.claim == null);
    q.claim = v;
    return;
  }
  check(false);
}
function contacts(q) {
  const v = q.votes,
    c = q.ch,
    items = [];
  if (c >= 3)
    items.push([
      "Mira a Ada",
      v[10] === "listen"
        ? "Mira s vámi sdílí hlášení."
        : v[10] === "go"
          ? "Mira už vám neodpovídá."
          : q.reunion === "family"
            ? "Mira vám svěřila lístek z přívozu."
            : "Mira čeká na vysvětlení zpoždění hlídky.",
    ]);
  if (c >= 5)
    items.push([
      "Dorian Voss",
      v[9] === "voss" ? "AUREON přislíbil záložní techniku." : "Ředitel AUREONu chrání pověst firmy.",
    ]);
  if (c >= 6)
    items.push([
      "Rin",
      {
        leave: "Úkryt je prázdný.",
        free: "Členové se znovu spojili dobrovolně.",
        deny: "Původní síť stále přijímá hlášení.",
      }[v[11]] ?? "Zavedl vás k pásce s předpověďmi.",
    ]);
  if (c >= 17)
    items.push(["Jon", c === 17 ? "Jeden ze sedmi zakladatelů." : "Navrhl zkoušku svobodné volby."]);
  if (c >= 18)
    items.push([
      "Leda",
      c >= 20 ? "Její poslední rozkaz spustil kolaps." : "Využila skutečné poruchy k vašemu setkání.",
    ]);
  if (c >= 19) for (const [name, value] of councilMembers.slice(2)) items.push([name, "Vyvolení · " + value]);
  return items;
}
// The map, the live cut and a later replay use the same public rescue outcome.
function supply(q) {
  const h = rescue(q), line = q.votes[20];
  return [
    line === "hospital" ? line : !h.hospital ? "off" : h.voss ? "voss" : "union",
    line === "relay" ? line : h.routes ? "volunteers" : "off",
    h.tram ? "evac" : "off",
  ];
}
function sceneFor(q, key) {
  const film = filmFor(key);
  if (!film || !["hospital", "evac", "relay"].includes(key)) return film;
  const feeds = supply(q);
  const [clinic, radio, tram] = feeds;
  const backup = {
    voss: "Technik otočil Vossovým klíčem. Na operačním sále se rozsvítilo.",
    union: "Lékařka zvedla palec. Generátor od Svazu klinik naskočil.",
    volunteers: "Z depa se ozvala Mira. „Rin drží anténu. Slyší nás i za mořem.“",
  };
  const lost = tram === "evac"
    ? "Za okny tramvaje zhasl sál i vysílač. V jednom okně někdo rozsvítil svíčku."
    : clinic === "hospital"
      ? "Vysílač ztichl. Lidé na zastávce si začali svítit na cestu domů."
      : "Sál zhasl. Rodiny z nástupiště pomáhají sestrám s nosítky.";
  return { ...film, feeds, lines: [film.lines[0], backup[clinic] ?? backup[radio] ?? lost] };
}

function project(r, i, admin, now) {
  const q = r.shore,
    c = q.ch,
    who = role(q)[i],
    p = q.personal[i],
    active = indices(q);
  const people = r.players.map((a, j) => ({
    name: a.name,
    deck: deck(q, j),
    avatar: q.roles[j],
    role: role(q)[j]?.name,
    ready: !!q.ready[j],
    online: isOnline(now, a.last, "lobby"),
    away: q.away.includes(j),
    route: q.route[j],
    passenger: c === 20 && !!q.personal[j].passenger && !reached(q, j),
    x: q.walkers[j].x,
    y: q.walkers[j].y,
    solved: !!q.solved[j],
    done: !q.casting && !!finished(q, j) && (!options(q) || !!result(q)),
  }));
  const view = {
    phase: "shore",
    solo: r.solo,
    me: i,
    admin,
    tvKey: admin ? r.tvKey : undefined,
    players: people,
    paused: q.paused,
    shore: { step: q.step, revision: q.revision, solved: locked(q) },
  };
  const ballot = options(q);
  const a = (view.arc = {
    ...chapter(q),
    deck: "city",
    zone: "city",
    casting: q.casting,
    clips: q.clips?.length ? [...q.clips] : undefined,
    cut: q.cut,
    filmScene: q.cut ? sceneFor(q, q.cut) : undefined,
    clipTitles: q.clips?.length ? q.clips.map(key => filmFor(key).title) : undefined,
    checkpoints: q.paused && (admin || r.solo) && c < 23 ? q.checkpoints : undefined,
    shared: q.shared,
    history: q.history,
    contest: q.contest,
    dedication: c === 0 || c === 23 ? q.dedication : undefined,
    ready: locked(q),
  });
  if (c > 0 && c < 23 && !q.casting) {
    a.bulletin = {};
    for (const [chapter, label] of [
      [7, "Spisy"],
      [9, "Správa města"],
      [11, "Odpor"],
      [14, "Záložní zdroj"],
      [21, "Jádro"],
    ]) {
      if (c > chapter && q.votes[chapter]) a.bulletin[label] = q.votes[chapter];
    }
    if (c >= 21 || (c === 20 && q.cut)) {
      a.feeds = supply(q);
      a.links = a.feeds.map((source) => (source === "off" ? "0" : "1")).join("");
    }
  }
  if (q.cut) {
    if (i >= 0 && (q.cut === "test" || q.cut === "voss")) {
      const who = cast[q.roles[i]];
      a.memory =
        q.cut === "test"
          ? [who.place, who.anomaly, who.excuse]
          : [
              who.name,
              who.life,
              {
                accept: "Moje volba · Přijmout ochranu",
                refuse: "Moje volba · Odmítnout",
                tell: "Moje volba · Říct to týmu",
              }[q.personal[i][4]],
            ];
    }
    a.deck = deck(q, i < 0 ? active[0] : i);
    a.zone = mapKey(a.deck, c);
    return view;
  }
  if (q.casting) {
    a.roles = cast.map(({ name, job, skill, life }, k) => ({
      name,
      job,
      skill,
      life,
      seat: q.roles.indexOf(k),
    }));
    return view;
  }
  if (q.live && active.length > 1 && (i < 0 || (active.includes(i) && finished(q, i))))
    a.live = liveView(q, i);
  if (c === 20 && q.dispatch) {
    a.jobs20 = jobs20;
    if (i >= 0 && q.route[i] != null && !q.solved[i] && q.personal[i].fixed)
      a.text = "Místní ovládání funguje. Spojte stanice nouzovým kódem. O napájení pak rozhodnete společně.";
    a.stations = paths(q).map(([name], k) => {
      const team = active.filter((j) => q.route[j] === k);
      return { name, total: team.length, done: team.filter((j) => q.personal[j].fixed).length };
    });
  }
  const restoring = q.reels && !q.reels.open;
  if (q.task || q.reels || (q.workplaces && c === 1))
    a.teamTask = { done: active.filter((j) => q.solved[j]).length, total: active.length };
  if (q.task?.sheets) {
    const found = complete(q);
    a.text = found
      ? "Všechny hlasy byly započítány. Na lístku bylo sedm jmen. HARMONY ale každé ulici týdny ukazovala jen pět tváří. Kdo teď má spravovat město?"
      : "„Moje sestra kandidovala. Jak to, že jsem její plakát viděl až dnes?“ Radní vám ukazuje dvě vydání stejného volebního přehledu.";
    a.bulletins = streets.map((street, k) => ({ street, readers: active.filter((j) => j % 2 === k) }));
  }
  if (q.task?.lines && active.length > 1) {
    const from = active.findIndex((j, k) => {
      const to = active[(k + 1) % active.length];
      return (
        reached(q, j) && reached(q, to) && !repairPending(q, j) && !repairPending(q, to) && !q.solved[to]
      );
    });
    if (from >= 0) a.signal = { from: active[from], to: active[(from + 1) % active.length] };
  }
  if (c === 2 && q.escortEnabled) a.escort = q.reunion ?? (q.guide != null ? "walking" : "deciding");
  if (c === 2 && q.guide != null) a.guide = r.players[q.guide].name;
  if (c === 0) a.frame = q.frame ?? 0;
  if (restoring) {
    a.text =
      active.length === 1
        ? "Srovnej záběr přístavu podle předlohy."
        : "Nejdřív srovnejte záběry přístavu. Každý má předlohu pro někoho jiného.";
    a.restoring = true;
  }
  if (q.reels?.open) {
    a.projection = projection(q, i >= 0 ? (p.screen ?? 0) : q.reels.screen);
    a.text = a.projection.text;
  }
  if (c === 6 && !restoring && (i < 0 || !q.reels || p.screen === 2)) {
    a.photo = q.photo;
    if (q.correlated)
      a.comparison =
        "Na pásce je stejný pokyn L–17 jako na kopii z prvního dne. Změny nabídek začaly 8. dubna. Máte nezávislý záznam i pro případ, že přijdete o archiv.";
    if (q.reflection)
      a.reflection =
        "Ve skle se vedle dvou cestujících odráží třetí osoba. Fotografii někdo upravil až po uložení originálu. Máte nezávislou kopii záznamu.";
  }
  a.contacts = contacts(q);
  if ([11, 12].includes(c) && complete(q)) a.discovery = manual(q, active[0]).result;
  if (c === 0)
    a.film = [
      ...introduction,
      ...role(q).map((who) => ["keys", who.name + " · " + who.place, who.life]),
      ["fork", "Na cestě domů", "HARMONY doporučuje jít podél vody. Dítě odbočí do kopce. „Přepočítávám.“"],
    ];
  if (routesOpen(q)) a.paths = paths(q).map((a) => a[0]);
  view.field = field(q, i);
  a.deck = view.field?.deck ?? deck(q, i < 0 ? 0 : i);
  a.zone = mapKey(a.deck, c);
  if (a.deck === "tunnels") a.resistance = q.votes[11];
  if (c === 20 && a.stations)
    a.links = a.stations.map(({ done, total }) => (!total ? "-" : done === total ? "1" : "0")).join("");

  if (a.deck === "city") {
    a.news = q.votes[7];
    a.ally = q.votes[9];
    a.bread = q.bread;
    const job = bakery(q);
    if (job && i >= 0 && view.field?.active) {
      const site = job.name && witnesses("city", c).find(([name]) => name === job.name);
      a.bakery = {
        ...job,
        target: site && point(site.slice(1)),
        canHelp: job.step === q.personal[i].breadTalk,
      };
    }
  }
  if (q.ping?.deck === a.deck) a.ping = q.ping;
  if (i >= 0 && !q.away.includes(i)) {
    const here = !a.paths && reached(q, i);
    const card = bonus(q);
    const item =
      c === 20 && q.legs[i] && !here
        ? "Náhradní článek"
        : c === 10 && q.legs[i] && !here
          ? "Léky pro Miru"
          : c === 6 && !here
            ? "Páska předpovědí"
            : c === 14 && !here
              ? "Záložní článek"
              : null;
    const entries = Object.entries(p).filter(([k]) => k.startsWith("note"));
    const notes = entries.map(([, v]) => v);
    const noteChapters = entries.map(([k]) => {
      const match = /^note(\d+)(-.*)?$/.exec(k);
      // Negative chapter numbers mark private conversations in the journal.
      if (!match) return 0;
      return match[2] ? -Number(match[1]) : Number(match[1]);
    });
    const choice = offer(q, i);
    const messages = [1, 2, 4, 6, 13]
      .filter((k) => k < c || (k === c && here))
      .flatMap((k) => {
        if (!p["note" + k] && !p[k]) return [];
        const msg = advice({ ...q, ch: k, reunion: null }, i);
        return msg ? [[k, msg]] : [];
      });
    const conversations = !here
      ? Object.fromEntries(
          witnesses(deck(q, i), c, q.votes[11])
            .map(([name]) => [name, p["note" + c + "-" + name]])
            .filter(([, line]) => line),
        )
      : undefined;
    a.mine = {
      name: who.name,
      job: who.job,
      skill: who.skill,
      insight: power(q, i),
      shortcut: canUse(q, i),
      divert:
        c === 20 && q.dispatch && q.legs[i] && !here && !p.passenger
          ? { active: !!p.divert, label: p.divert ? "Přenechat hlídce" : "Jít na pomoc" }
          : undefined,
      rescued: c === 20 && here ? p.rescued : undefined,
      item,
      messages,
      notes,
      noteChapters,
      neighbor: !here && !p.metNeighbor && a.deck === "city" ? neighbor(q, i)?.name : undefined,
      conversations,
      topics:
        conversations &&
        Object.fromEntries(
          Object.keys(conversations).map((name) => [
            name,
            questions(q, i, name).map(([id, label, , knocks]) => ({
              knocks,
              id,
              label,
              answer: p.follow?.[c + "-" + name + "-" + id]?.answer,
            })),
          ]),
        ),
      interviews: p.follow ? Object.values(p.follow) : undefined,
      secret: c >= 1 ? who.secret : null,
      letters: letters(q, i),
      log: c >= 6 && (!q.reels || p.note6) ? trace(q, i) : null,
      decisions: [1, 2, 4, 10, 14]
        .filter((k) => p[k])
        .map(
          (k) =>
            offer({ ...q, ch: k }, i)
              .slice(1)
              .find((x) => x[0] === p[k])[1],
        ),
      core: c === 21 && q.solved[i] ? lastTalk(q, i).filter((x) => !result(q) || x.answer) : undefined,
      epilogue:
        c === 23 && !q.finale ? (p[10] === "left" ? who.a : p[10] === "right" ? who.b : who.life) : null,
    };
    if (here && repairPending(q, i)) {
      a.mine.board = {
        ...p.board,
        neighbors: q.bread === 3 ? (p.neighborHelp?.step ?? "available") : undefined,
        ready: readyBoard(p.board),
        tip: q.skill[i] && !readyBoard(p.board) ? guidance(p.board) : undefined,
      };
    } else if (here && restoring) {
      a.mine.reel = reelView(q, i, active);
    } else if (here && working(q, i)) {
      a.mine.work = who.place;
    } else if (here && (!q.reels || p.screen === 2))
      Object.assign(a.mine, {
        replyTo:
          c === 6
            ? q.shared
                .filter((x) => x.i !== i && x.text === q.personal[x.i].noteMemory)
                .map((x) => ({ ...x, answers: q.personal[x.i].letters?.[i] == null ? replies : undefined }))
            : undefined,
        memory: c === 6 ? p.noteMemory : null,
        copy: c === 6 && p[1] === "copy" ? (p.compared ? "shared" : "private") : undefined,
        note: p["note" + c],
        advice: advice(q, i),
        choice,
        chosen: p[c],
        task: manual(q, i),
        tape: c === 5 && !q.solved[i] ? q.task.units?.[i] ?? transport() : undefined,
        solved: q.solved[i],
        extra: c === 1 ? q.keepsakes[i] : c === 3 ? q.posters[i % q.posters.length] : null,
        quiz: card ? { prompt: card.prompt, options: card.options, feedback: p["quiz" + c] } : null,
      });
  }
  if (ballot && complete(q)) {
    a.vote = {
      question: options(q)[0],
      options: options(q)
        .slice(1)
        .filter((x) => !q.tied || q.tied.includes(x[0])),
      round: q.round,
      delegate: delegate(q),
      sent: q.ballots[i],
      total: active.filter((j) => q.ballots[j]).length,
      result: result(q),
    };
  }
  if (c === 23) {
    if (q.finale) {
      a.closing = closing(q, i);
      if (q.sharedEnding) a.closing.shared = true;
      if (!a.closing.last) delete a.dedication;
    } else {
      a.ending = endings[q.votes[22]][0];
      a.outcomes = aftermath(q);
      a.last =
        { A: "Nová rada doporučuje cestu podél vody.", C: "Na tabuli zůstaly obě cesty." }[q.votes[22]] ??
        "Ukazatel mlčí.";
    }
    if (q.winner != null && (!q.finale || a.closing.last))
      a.award = {
        winner: q.winner,
        score: q.score[q.winner],
        gift: q.gifts[q.claim],
        pending: q.gifts.length > 0 && q.claim == null,
        options: i === q.winner ? q.gifts : [],
      };
  }
  return view;
}
export function odraz(r, b, now = Date.now()) {
  const { action, token } = b;
  const admin = r.host === token,
    i = r.players.findIndex((p) => p.token === token);
  check(
    typeof token === "string" &&
      /^[a-f0-9]{48}$/.test(token) &&
      (admin || i >= 0 || (r.tvKey === token && action === "sync")),
    "Připoj se znovu.",
  );
  if (action === "sail") {
    check(admin && r.offerShore && r.phase === "lobby" && !r.presentingGift && r.cinemaAt == null);
    check(
      r.players.length >= 4 &&
        r.players.length <= 7 &&
        r.players.every((p) => isOnline(now, p.last, "lobby")),
      "Připojte 4 až 7 hráčů.",
    );
    check(
      !b.contest || r.players.filter((p) => p.winnerEligible !== false).length >= 2,
      "Vyber alespoň dva soutěžící.",
    );
    begin(r, b.contest);
  }
  const q = r.shore;
  check(q?.odraz);
  if (!q.workplaces && !q.updatedMap) {
    ensureFooting(q);
    q.updatedMap = true;
  }
  if (q.casting && i >= 0 && q.away.includes(i) && action === "sync") {
    q.away = q.away.filter((seat) => seat !== i);
  }
  if (i >= 0 && now - r.players[i].last >= 3000) r.players[i].last = now;
  if (
    i >= 0 &&
    !q.paused &&
    !q.cut &&
    b.street === q.step &&
    !q.away.includes(i) &&
    !routesOpen(q) &&
    !reached(q, i) &&
    Array.isArray(b.inputs)
  )
    consume(q.walkers[i], b, now, true, walker(zone(q, i)));
  if (action === "shore") {
    check(typeof b.id === "string" && /^[a-f0-9]{24}$/.test(b.id));
    const key = i + ":" + b.id;
    if (!q.recent.includes(key)) {
      change(r, b, i, admin, now);
      q.recent.push(key);
      if (q.recent.length > 96) q.recent.shift();
    }
  } else check(["sync", "sail", "move"].includes(action) || (r.solo && action === "create"));
  const view = project(r, i, admin, now);
  if (action === "sync" && typeof b.replay === "string" && q.clips?.includes(b.replay))
    view.arc.replay = sceneFor(q, b.replay);
  return view;
}
