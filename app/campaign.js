import { point } from "./plan.js";

export const jobs = {
  11: ["Ochrana služeb", "Nezávislý kanál", "Audit oprávnění"],
  13: ["Přenos", "Veřejný audit", "Oddělení služeb"],
  17: ["Životní služby", "Paměť", "Síť"],
};
export const challenges = {
  11: [
    [
      "Rozděl šest jednotek. Nemocnice potřebuje alespoň tři, spojení dvě a rezerva jednu. V jakém poměru?",
      ["3 / 2 / 1", "2 / 3 / 1", "4 / 2 / 0"],
    ],
    [
      "Sestav bezpečný kanál. Data musíš ověřit před odesláním. Příjemce odpoví až po přenosu.",
      ["Ověření", "Přenos", "Potvrzení"],
      true,
    ],
    [
      "Platné zásahy mají dva podpisy. Který příkaz musíš zastavit?",
      ["C17 · Vale / —", "B14 · Vale / Sen", "A02 · Sol / Vale"],
    ],
  ],
  13: [
    [
      "Co odvysíláš, pokud redakce vyžaduje dva nezávislé zdroje?",
      [
        "Záznam kamery i analogového čidla",
        "Dvě kopie stejného hlášení",
        "Anonymní zprávu",
      ],
    ],
    [
      "Sestav postup veřejného auditu. Každý požadavek musí před zveřejněním projít nezávislým posouzením.",
      ["Žádost", "Nezávislá kontrola", "Veřejný záznam"],
      true,
    ],
    [
      "Zastav nucené přepisy, zachovej nemocnice a umožni veřejnou kontrolu.",
      [
        "Izolovat paměť, zachovat služby, auditovat informace",
        "Izolovat služby, auditovat paměť",
        "Odpojit celé město",
      ],
    ],
  ],
  17: [
    [
      "Zachovej vodu, teplo a zdravotní péči. Který modul odpojíš?",
      ["Centrální donucení", "Čerpadla", "Rozvod tepla"],
    ],
    [
      "Zabraň nedobrovolným zásahům a zachovej kontrolu.",
      [
        "Povolit souhlas a audit, izolovat přepis",
        "Zakázat audit",
        "Ponechat nucený přepis",
      ],
    ],
    [
      "Nejdřív ověř původ zprávy. Veřejnost musí dostat potvrzení po odvysílání.",
      ["Ověření", "Nezávislý přenos", "Veřejné potvrzení"],
      true,
    ],
  ],
};
export const endings = ["Svobodný přechod", "Nová dohoda", "Kontinuita"];
export const questions = [
  [
    "Kdo režíroval film Interstellar?",
    ["Ridley Scott", "Christopher Nolan", "James Cameron"],
    "Christopher Nolan",
  ],
  [
    "Který film získal jako první neanglicky mluvený snímek Oscara za nejlepší film?",
    ["Parazit", "Roma", "Amélie z Montmartru"],
    "Parazit",
  ],
];
export function score(players) {
  const hits = (p) =>
    Number(!!p.credit) +
    Number(!!p.investigations?.[11]) +
    Number(!!p.investigations?.[13]);
  return players
    .map((p, i) => {
      const a = p.investigations || {},
        team = players.filter((x) => x.team === p.team);
      const personal = 10 * (hits(p) + [5, 7, 8].filter((n) => a[n]).length);
      const goals = [
        [a[5], p.witness],
        [a[11] && p.jobs?.[11] === 0, p.response === 1],
        [p.factionChoice === "free_ports", a[13] && p.jobs?.[13] === 0],
        [p.factionChoice === "public_oversight", p.response === 2],
        [a[7], a[13] && p.jobs?.[13] === 2],
        [a[8], a[13] && p.jobs?.[13] === 1],
      ][i];
      const secret = 10 * goals.filter(Boolean).length;
      const bonus =
        (120 * team.reduce((sum, x) => sum + hits(x), 0)) / team.length;
      return {
        i,
        name: p.name,
        personal,
        secret,
        team: bonus / 18,
        units: 18 * (personal + secret) + bonus,
      };
    })
    .sort(
      (a, b) =>
        b.units - a.units || b.personal - a.personal || b.secret - a.secret,
    );
}
function sequence(start, step) {
  const answer = String(start + step * 4);
  const options = [
    answer,
    String(+answer - 1),
    String(+answer + 1),
    String(+answer + step),
  ];
  for (let k = 3; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [options[k], options[j]] = [options[j], options[k]];
  }
  return [
    "Doplň další číslo v řadě " +
      [0, 1, 2, 3].map((n) => start + n * step).join(" · ") +
      " · ?",
    options,
    answer,
  ];
}
function freeze(r, now) {
  const f = r.festival;
  const rows = (f.rows = score(r.players)),
    eligible = rows.filter((x) => r.players[x.i].winnerEligible !== false),
    top = eligible[0];
  f.contenders = eligible
    .filter(
      (x) =>
        x.units === top.units &&
        x.personal === top.personal &&
        x.secret === top.secret,
    )
    .map((x) => x.i);
  if (f.contenders.length === 1) f.winner = top.i;
  else {
    if (r.family) {
      const start = 2 + Math.floor(Math.random() * 8),
        step = 3 + Math.floor(Math.random() * 5);
      f.duels = [
        sequence(start, step),
        sequence(start + 3, step === 7 ? 5 : step + 1),
      ];
    }
    f.round = 0;
    f.started = now;
    f.answers = {};
  }
}
export function duel(r, b, i, time) {
  const f = r.festival;
  if (f.winner != null) return;
  const [, options, correct] = (f.duels ?? questions)[f.round];
  if (
    time - f.started < 20000 &&
    b.action === "duel" &&
    b.round === f.round &&
    b.scene === 19 &&
    f.contenders.includes(i) &&
    options.includes(b.answer)
  )
    f.answers[i] ??= b.answer;
  if (
    time - f.started < 20000 &&
    !f.contenders.every((k) => f.answers[k] != null)
  )
    return;
  const passed = f.contenders.filter((k) => f.answers[k] === correct);
  if (passed.length) f.contenders = passed;
  if (f.contenders.length === 1) f.winner = f.contenders[0];
  else if (f.round === 1) {
    f.lot = true;
    f.winner = f.contenders[Math.floor(Math.random() * f.contenders.length)];
  } else {
    f.round++;
    f.started = time;
    f.answers = {};
  }
}
export function finishScene(r, now) {
  const f = r.festival,
    n = f.scene,
    list = r.players;
  const change = (key, v) => (f[key] = Math.max(0, Math.min(5, f[key] + v)));
  const count = (j) =>
    list.filter((p) => p.investigations?.[n] && p.jobs?.[n] === j).length;
  const quorum = r.rehearsal ? 1 : Math.ceil(list.length / 2);
  if (n === 11) {
    f.servicesHeld = count(0) + count(2) >= quorum;
    change("stability", (f.servicesHeld ? 1 : -1) + (f.paired ? 1 : 0));
    if (count(1)) change("autonomy", 1);
  }
  if (n === 12) {
    f.publicStory = list.filter((p) => p.witness).length >= quorum;
    if (f.publicStory) change("truth", 1);
  }
  if (n === 13 || n === 17) {
    const keys =
      n === 13
        ? ["truth", "autonomy", "stability"]
        : ["stability", "autonomy", "truth"];
    f.modules = keys.map((_, j) => !!count(j));
    keys.forEach((key, j) => change(key, count(j) ? 1 : -1));
  }
  if (n === 14) {
    f.network =
      list.filter((p) => p.decision?.[14] === 1).length >
      list.filter((p) => p.decision?.[14] === 0).length;
    change(f.network ? "autonomy" : "stability", 1);
    list.forEach((p, i) => Object.assign(p, point([11 + i, 13])));
  }
  if (n === 15) list.forEach((p, i) => Object.assign(p, point([13 + i, 8])));
  if (n === 16)
    list.forEach((p, i) => {
      p.jobs ??= {};
      p.jobs[17] = i % 3;
    });
  if (n === 18) {
    if (f.epilogue) {
      delete f.epilogue;
      freeze(r, now);
      return true;
    }
    const options = f.runoff || [0, 1, 2],
      votes = options.map(
        (j) => list.filter((p) => p.decision?.[18] === j).length,
      );
    const best = Math.max(...votes),
      tied = options.filter((_, k) => votes[k] === best);
    if (best && tied.length > 1 && !f.runoff) {
      f.runoff = tied;
      f.started = now;
      for (const p of list) {
        p.complete = false;
        if (p.decision) delete p.decision[18];
      }
      return false;
    }
    f.temporary = !best || tied.length !== 1;
    f.ending = f.temporary ? 1 : tied[0];
    f.epilogue = true;
    f.started = now;
    for (const p of list) p.complete = false;
    return false;
  }
  return true;
}
export function decide(p, b, f) {
  if (p.complete) return;
  const n = f.scene;
  if (f.epilogue) {
    if (b.action === "credits") p.complete = true;
    return;
  }
  if (
    (n === 11 || n === 13) &&
    b.action === "job" &&
    [0, 1, 2].includes(b.choice) &&
    p.jobs?.[n] == null
  ) {
    p.jobs ??= {};
    p.jobs[n] = b.choice;
    return;
  }
  if (b.action !== "decide") return;
  const choices = {
    10: [0],
    12: [0, 1, 2],
    14: [0, 1],
    15: [0, 1, 2],
    16: [0],
    18: f.runoff || [0, 1, 2],
  };
  if (
    !choices[n]?.includes(b.choice) ||
    (n === 18 && b.round !== Number(!!f.runoff))
  )
    return;
  if (n === 12) {
    p.witness = b.witness === true;
    p.response = b.choice;
  }
  p.decision ??= {};
  p.decision[n] = b.choice;
  p.complete = true;
}
