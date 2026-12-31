import { localCircuit } from "../odraz-circuit.js";
import { randomInt } from "node:crypto";

// Physical order is scrambled once per chapter, never on sync or reconnect.
const sequences = {
  3: [
    "Kdy si lidé přestali vybírat staré knihy?",
    ["Spuštění služby", "Stažení starého vydání", "Pokles výpůjček", "Průzkum zájmu"],
    "Stejná služba změnila všechny nabídky ještě před měřením zájmu.",
  ],
  5: [
    "Vyjmi pásku. Každý krok vyžaduje výsledek toho předchozího.",
    ["Odpoj napájení", "Odšroubuj kryt bez napětí", "Uvolni cívku pod krytem", "Uzavři cívku do pouzdra"],
    "Na štítku jsou vaše jména. Páska vznikla před slavností.",
  ],
  11: [
    "Rin našel čtyři otisky. Kdo byl u založení sítě?",
    ["Pečeť správce", "Přidělení úkrytu", "Přihláška prvního člena", "Kopie seznamu pro centrálu"],
    "Odpor založila HARMONY, aby poznala lidi, kteří se jí nepřizpůsobí. Rin se o tom právě dozvěděl s vámi.",
  ],
  12: [
    "Které události přiměly obce ke spolupráci?",
    ["Odmlčení vlády", "Nálety bez velení", "Odstavení vodárny", "První konvoj s vodou", "Založení společné rady"],
    "Nikdo neví, kdo zaútočil první. V zápisu Vyvolených zůstala věta, kterou z učebnic vyškrtli. „Obnovit města nestačí. Musíme změnit i to, po čem lidé touží.“",
  ],
  21: [
    "Jádro řídí i zálohy. Zajisti jejich nezávislost před odpojením.",
    [
      "Spusť místní zdroj",
      "Ověř napětí místního zdroje",
      "Přepni vedení na ověřený zdroj",
      "Izoluj uvolněnou centrální linku",
      "Vypni autonomní řízení",
    ],
    "Centrální příkazy ustaly. Zbývá vybrat, co vyzvednete z odpojené paměti.",
  ],
};
const cases = {
  3: [
    "Knihovnice · V den stažení už služba běžela. Do průzkumu jsme opsali čísla z týdne, kdy výpůjčky klesly.",
    "Výkaz · Pokles přišel přesně týden po stažení. Každý týden se stala jedna událost.",
  ],
  11: [
    "Rin · Na první přihlášce už je adresa úkrytu. Její kopii poslali s celým seznamem do centrály.",
    "Domovník · Bez pečeti správce bych jim ten sklep nikdy nepřidělil.",
  ],
  12: [
    "Řidička · Radu jsme zvolili až po první cestě s cisternami. Vyjeli jsme kvůli poruše vodárny.",
    "Technik · Čerpadla zničil nálet. Když drony začaly létat samy, vláda už nevysílala.",
  ],
};

// Each role sees only a partial relation. The complete permutation stays on the server.
function evidence(q, i) {
  const notes = cases[q.ch];
  if (!notes || q.solved[i]) return;
  const order = q.task.order, at = n => order.indexOf(n), end = order.length - 1;
  const tools = [
    ["Přímá návaznost", [at(1), at(2)], "Tyto události jdou hned po sobě ve vyznačeném směru."],
    ["Nejstarší záznam", [at(0)], "Tímto záznamem časová osa začíná."],
    ["Ověřený zápis", [at(end)], "Tento doklad uzavírá spis."],
    ["Shoda výpovědí", [at(0), at(2)], "Mezi těmito událostmi chybí právě jedna."],
    ["Stejný papír", [at(end), at(end - 1)], "Tyto dvě karty sousedí. Směr urči podle stop."],
    ["Vyloučené možnosti", [at(1), at(end - 1)], "Ani jedna karta nepatří na okraj časové osy."],
    ["Trasa záznamu", [at(1), at(end)], "Z první karty vede cesta ke druhé přes " + (end === 3 ? "jednu událost." : "dvě události.")],
  ];
  return { notes, tool: q.skill[i] ? [...tools[q.roles[i]], q.roles[i]] : undefined };
}

const circuits = {
  2: ["Branka přívozu", "Po ručním přepnutí se branka otevírá. U vody čeká Ada.", 3],
  8: ["Náhradní spoj", "Tramvaj míjí uzavřené náměstí. Cestující vystupují před radnicí.", 4],
  14: ["Záložní okruh", "Zdroj je připojený. Rozhodněte, co dostane proud.", 4],
  20: ["Nouzový rozvod", "Volná linka je připravená. O dalším provozu rozhodnou i místní zálohy.", 5],
};
const glyphs = ["◆", "☀", "☂", "▲", "✚", "☾", "◎"];
// These relays use two different phones. Keep saved boards and solo controls intact.
const relays = {
  8: {
    labels: ["Stůj", "Zatoč", "Zazvoň", "Otevři dveře", "Zavři dveře", "Ukaž jízdenku", "Sedni si"],
    count: 2,
    send: "V kabině přes sklo není nic slyšet. Vsedě předveď oba pokyny beze slov a ve správném pořadí.",
    receive: "odkoukej dvě gesta a vyber odpovídající pokyny.",
  },
  14: {
    labels: ["Nemocnice", "Vodárna", "Přístav", "Archiv", "Škola", "Nádraží", "Rozhlas"],
    count: 2,
    send: "Z rozvaděče zmizely štítky. Vysvětli, k čemu obě místa slouží. Nepoužij jejich názvy ani slova se stejným kořenem.",
    receive: "si poslechni popisy a označ obě místa ve správném pořadí.",
  },
  20: {
    labels: ["1", "2", "3", "4"],
    count: 3,
    send: "Hlasové spojení vypadlo. Až se na tebe spoluhráč soustředí, vyťukej kód prstem do stolu. Mezi skupinami udělej pauzu.",
    receive: "zachyť tři skupiny klepnutí. Zadej jejich počty. Kód jde ukázat i na prstech.",
  },
};
function shuffled(n) {
  const ids = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  if (ids.every((x, i) => x === i)) ids.push(ids.shift());
  return ids;
}
const candidates = [
  ["Sára Vale", "učitelka"],
  ["Ivo Dorn", "lodník"],
  ["Uma Ko", "lékařka"],
  ["Otis Mar", "kuchař"],
  ["Nela Tor", "strojařka"],
  ["Jan Karel", "pekař"],
  ["Eva Sun", "zahradnice"],
];
export const streets = ["U Kanálu", "Pod Hodinami"];
function notices() {
  const ids = shuffled(candidates.length);
  // Two neighbourhood feeds, three shared profiles and two unique to each.
  return [0, 1].map((side) => shuffled(5).map((k) => ids[k < 3 ? k : k + side * 2]));
}
function bulletin(q, i) {
  const side = i % 2,
    other = 1 - side;
  const peers = q.roles.map((_, j) => j).filter((j) => !q.away.includes(j) && j % 2 === other);
  const { sheets } = q.task;
  const copy = !peers.length || q.skill[i];
  return {
    title: "Porovnejte volební přehledy",
    street: streets[side],
    opposite: streets[other],
    peers,
    profiles: sheets[side].map((id) => ({ id, name: candidates[id][0], job: candidates[id][1] })),
    copy: copy ? sheets[other].map((id) => candidates[id][0]) : undefined,
    count: 2,
  };
}
export function taskFor(ch, n, hall = false) {
  if (ch === 9 && hall) return { sheets: notices() };
  if (sequences[ch]) return { order: shuffled(sequences[ch][1].length) };
  if (circuits[ch]) {
    const relay = n > 1 && relays[ch];
    const count = relay ? relay.count : circuits[ch][2];
    return {
      physical: !!relay,
      lines: Array.from({ length: n }, () =>
        shuffled(relay ? relay.labels.length : glyphs.length).slice(0, count),
      ),
    };
  }
}
function relayTool(role, line, labels) {
  const absent = labels.findIndex((_, k) => !line.includes(k));
  const middle = Math.floor(line.length / 2);
  return [
    { text: "Diagnostika vstupu · první impulz", mark: line[0] },
    { text: "Poslední zápis v protokolu", mark: line.at(-1) },
    { text: "Povolené vstupy · pořadí ověř s týmem", allow: [...line].sort((a,b) => a-b) },
    { text: "Zachycený záměr · druhý pokyn", mark: line[1] },
    { text: "Stopy na panelu · použitá dvojice bez pořadí", allow: line.slice(0,2).sort((a,b) => a-b) },
    { text: "Rušivý signál · vynech tento vstup", exclude: absent },
    { text: "Kontrolní bod na trase · pozice " + (middle + 1), mark: line[middle] },
  ][role];
}

export function manual(q, i) {
  if (!q.task || i < 0) return;
  const { ch, task } = q,
    line = task.lines?.[i];
  if (task.sheets) return bulletin(q, i);
  if (line) {
    const active = q.roles.map((_, k) => k).filter((k) => !q.away.includes(k));
    const other = active[(active.indexOf(i) + 1) % active.length];
    const source = active[(active.indexOf(i) + active.length - 1) % active.length];
    const local = q.away.includes(i);
    const method = task.physical ? relays[ch] : null;
    const labels = method?.labels ?? glyphs;
    return {
      title: circuits[ch][0],
      result: q.solved[i] ? circuits[ch][1] : undefined,
      other,
      source,
      repeat: task.repeat?.[i] === source,
      requested: task.repeat?.[other] === i && !q.solved[other],
      tool: q.skill[i] && !q.solved[i] ? relayTool(q.roles[i], line, labels) : undefined,
      pattern: task.lines[other].map((k) => labels[k]),
      labels,
      method: method ? { send: method.send, receive: method.receive } : undefined,
      count: line.length,
      fallback: active.length === 1 || local || task.transcript?.[i] ? line.map((k) => labels[k]) : null,
    };
  }
  const [title, labels, result] = sequences[ch];
  return {
    title,
    result: q.solved[i] ? result : undefined,
    evidence: evidence(q, i),
    count: labels.length,
    labels: task.order.map((k) => labels[k]),
  };
}
export function solve(q, i, picks) {
  if (q.ch === 21 && picks?.bypass) return !!localCircuit(picks.bypass)?.connected;
  const game = manual(q, i);
  if (!game || !Array.isArray(picks) || picks.length !== game.count || !picks.every(Number.isInteger))
    return false;
  if (q.task.sheets) {
    const mine = q.task.sheets[i % 2],
      other = q.task.sheets[1 - (i % 2)];
    if (
      new Set(picks).size !== 2 ||
      !picks.every((k) => k >= 0 && k < mine.length && !other.includes(mine[k]))
    )
      throw Error("Hledejte dvě jména, která na druhém přehledu chybí. Pořadí se může lišit.");
    return true;
  }
  const prefix = picks.findIndex((k, j) => (q.task.lines ? q.task.lines[i][j] !== k : q.task.order[k] !== j));
  if (prefix >= 0) {
    if (game.evidence) {
      const earlier = q.task.order.indexOf(prefix);
      const later = picks.indexOf(earlier);
      if (later > prefix && game.labels[picks[prefix]])
        throw Error("Zkontroluj pořadí. „" + game.labels[earlier] + "“ předchází události „" + game.labels[picks[prefix]] + "“.");
    }
    throw Error("Spojení nesedí na pozici " + (prefix + 1) + ". Oprav řadu od tohoto místa.");
  }
  return true;
}
export function hint(q, i) {
  const game = manual(q, i);
  if (!game) return;
  if (q.task.sheets) return;
  if (q.task.lines) return "Ruční odečet · " + q.task.lines[i].map((k) => game.labels[k]).join(" ");
  return "První krok · " + game.labels[q.task.order.indexOf(0)];
}
