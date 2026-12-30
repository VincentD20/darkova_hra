import { randomInt } from "node:crypto";

// The detour is optional. No particular profession is needed to run a station.
const calls = [
  [
    "Servisní výtah",
    33,
    26,
    "Diagnostika našla zablokovaný výtah. Uvolni dveře a vyveď opraváře.",
    "Opravář přemostil poškozený kontakt. Táta mu půjčil svoje nářadí.",
  ],
  [
    "Spisovna",
    37,
    8,
    "Na starém plánu je boční vchod. Vyveď tudy archivářku.",
    "Archivářka vynesla poslední výtisk plánů i s ručními opravami.",
  ],
  [
    "Vrátnice AUREON",
    50,
    19,
    "Odemkni turniket servisní kartou. Za ním čeká technik.",
    "Technik rozdal lidem náhradní klíče, ještě než si pro ně přišla ochranka.",
  ],
  [
    "Čekárna VITRA",
    14,
    18,
    "Sestra do vysílačky tvrdí, že je v pořádku. Podle dechu poznáváš paniku. Dojdi pro ni.",
    "Sestra už zase klidně dýchá. Sedla si k dětem a počítají spolu okna, ve kterých zbývá světlo.",
  ],
  [
    "Ateliér",
    43,
    7,
    "V odrazu okna rozeznáváš mávání. Najdi uvězněného osvětlovače.",
    "Osvětlovač postavil z reflektorů řadu světel pro pěší.",
  ],
  [
    "Strážnice",
    24,
    17,
    "Zkontroluj falešný poplach. Za závorou zůstal člen hlídky.",
    "Strážný odložil vysílačku a otevřel pěší koridor.",
  ],
  [
    "Starý podchod",
    30,
    26,
    "V plánu chybí podchod pro pěší. Najdi v něm dispečerku.",
    "Dispečerka zakreslila podchod do ručních map. První kopii dostal děda.",
  ],
];
export const jobs20 = ["Vyrovnat tlak vody", "Naladit nouzovou vlnu", "Přestavit výhybky"];
export function helpSite(q, i) {
  return calls[q.roles[i]];
}
export function onDetour(q, i) {
  return q.ch === 20 && q.dispatch && q.personal[i].divert && !q.personal[i].passenger;
}
export function repairPending(q, i) {
  return q.ch === 20 && q.dispatch && q.visited[i] && !q.personal[i].fixed;
}
const switches = [3, 6, 12, 8];
export function newBoard(kind) {
  const seed = randomInt(1, 5);
  const value =
    kind === 0
      ? [6, seed - 1, 4 - seed]
      : kind === 1
        ? [seed === 3 ? 5 : seed, randomInt(1, 8)]
        : randomInt(1, 16);
  return { kind, value, version: 0 };
}
export function readyBoard({ kind, value: v }) {
  return kind === 0 ? v.every((x) => x === 3) : kind === 1 ? v[0] === 3 && v[1] === 0 : v === 0;
}
export function adjust(board, move) {
  if (!Number.isInteger(move) || move < 0 || move > 3) return false;
  const { kind, value: v } = board;
  if (kind === 0) {
    const a = [0, 1, 1, 2][move],
      b = [1, 0, 2, 1][move];
    if (!v[a] || v[b] >= 6) return false;
    v[a]--;
    v[b]++;
  } else if (kind === 1) {
    if (move < 2) v[0] = ((v[0] - 1 + (move ? 1 : 4)) % 5) + 1;
    else v[1] = (v[1] + (move === 2 ? 7 : 1)) % 8;
  } else board.value ^= switches[move];
  board.version++;
  return true;
}
export function guidance({ kind, value: v }) {
  if (kind === 0) {
    if (v[0] > 3 && v[1] < 6) return 0;
    if (v[0] < 3 && v[1] > 0) return 1;
    return v[2] < 3 ? 2 : 3;
  }
  if (kind === 1) return v[0] !== 3 ? (v[0] > 3 ? 0 : 1) : v[1] <= 4 ? 2 : 3;
  return switches.findIndex((_, i) => v & (1 << i));
}
export function savePassenger(q, i) {
  const p = q.personal[i];
  p.passenger = true;
  p.rescued = helpSite(q, i)[4];
}
