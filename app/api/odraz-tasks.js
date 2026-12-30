import { localCircuit } from "../odraz-circuit.js";
import { randomInt } from "node:crypto";

// Physical order is scrambled once per chapter, never on sync or reconnect.
const sequences = {
  3: [
    "Obnov průběh změny podle času vydání, od nejstarší.",
    ["8. 4. · Zavedení služby", "9. 4. · Úprava nabídky", "12. 4. · Změna chování", "15. 4. · Vyhodnocení"],
    "Stejná služba změnila všechny nabídky ještě před měřením zájmu.",
  ],
  5: [
    "Vyjmi pásku. Každý krok vyžaduje výsledek toho předchozího.",
    ["Odpoj napájení", "Odšroubuj kryt bez napětí", "Uvolni cívku pod krytem", "Uzavři cívku do pouzdra"],
    "Na štítku jsou vaše jména. Páska vznikla před slavností.",
  ],
  11: [
    "Slož útržky listiny. Stejné značky patří k sobě.",
    [
      "Začátek · Zakládá se ◇",
      "◇ síť pro nesouhlas ⊕",
      "⊕ k evidenci odpůrců △",
      "△ Podpis správce pod pečetí",
    ],
    "Odpor založila HARMONY, aby poznala lidi, kteří se jí nepřizpůsobí. Rin se o tom právě dozvěděl s vámi.",
  ],
  12: [
    "Propoj svědectví podle následků. Začni výpadkem spojení.",
    [
      "Vypadlo spojení s vládou",
      "Bez velení pokračují útoky dronů",
      "Drony přerušují dodávky vody",
      "Pro vodu se obce spojily",
      "Aliance obcí zakládá společnou správu",
    ],
    "Zprávy si odporují v tom, kdo zaútočil první. Pohromu způsobila celá řada selhání.",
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
const circuits = {
  2: ["Branka přívozu", "Po ručním přepnutí se branka otevírá. U vody čeká Ada.", 3],
  8: ["Náhradní spoj", "Tramvaj míjí uzavřené náměstí. Cestující vystupují před radnicí.", 4],
  14: ["Záložní okruh", "Zdroj je připojený. Rozhodněte, co dostane proud.", 4],
  20: ["Nouzový rozvod", "Volná linka je připravená. O dalším provozu rozhodnou i místní zálohy.", 5],
};
const glyphs = ["◆", "☀", "☂", "▲", "✚", "☾", "◎"];
function shuffled(n) {
  const ids = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  if (ids.every((x, i) => x === i)) ids.push(ids.shift());
  return ids;
}
export function taskFor(ch, n) {
  if (sequences[ch]) return { order: shuffled(sequences[ch][1].length) };
  if (circuits[ch]) return { lines: Array.from({ length: n }, () => shuffled(7).slice(0, circuits[ch][2])) };
}
export function manual(q, i) {
  if (!q.task || i < 0) return;
  const { ch, task } = q,
    line = task.lines?.[i];
  if (line) {
    const active = q.roles.map((_, k) => k).filter((k) => !q.away.includes(k));
    const other = active[(active.indexOf(i) + 1) % active.length];
    const source = active[(active.indexOf(i) + active.length - 1) % active.length];
    const local = q.away.includes(i);
    return {
      title: circuits[ch][0],
      result: q.solved[i] ? circuits[ch][1] : undefined,
      other,
      source,
      pattern: task.lines[other].map((k) => glyphs[k]),
      labels: glyphs,
      count: line.length,
      fallback: active.length === 1 || local ? line.map((k) => glyphs[k]) : null,
    };
  }
  const [title, labels, result] = sequences[ch];
  return {
    title,
    result: q.solved[i] ? result : undefined,
    count: labels.length,
    labels: task.order.map((k) => labels[k]),
  };
}
export function solve(q, i, picks) {
  if (q.ch === 21 && picks?.bypass) return !!localCircuit(picks.bypass)?.connected;
  const game = manual(q, i);
  if (!game || !Array.isArray(picks) || picks.length !== game.count || !picks.every(Number.isInteger))
    return false;
  const prefix = picks.findIndex((k, j) => (q.task.lines ? q.task.lines[i][j] !== k : q.task.order[k] !== j));
  if (prefix >= 0) {
    throw Error("Spojení nesedí na pozici " + (prefix + 1) + ". Oprav řadu od tohoto místa.");
  }
  return true;
}
export function hint(q, i) {
  const game = manual(q, i);
  if (!game) return;
  if (q.task.lines) return "Ruční odečet · " + q.task.lines[i].map((k) => glyphs[k]).join(" ");
  return "První krok · " + game.labels[q.task.order.indexOf(0)];
}
