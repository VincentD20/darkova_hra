import { randomInt } from "node:crypto";

const products = [
  "neviditelný deštník",
  "nekonečný pořadník",
  "samočinná lžička",
  "osobní mrak",
  "chytrá ponožka",
  "mluvící budík bez hodin",
  "přenosné ticho",
];
const mime = [
  "Hledání ovladače",
  "Vyklízení myčky",
  "Čekání na jídlo",
  "Komentování fotbalu",
  "Zalévání zahrady",
  "Chytání ryb",
  "Stavění věže z kostek",
];
const disputes = [
  ["fotbal", "film"],
  ["pizza", "losos"],
  ["větší obrazovka", "víc místa ve skříni"],
];
const scenes = {
  1: [
    "Prodej nesmysl",
    "HARMONY shání hlas pro novou reklamu. Vezměte to po řadě. Každý zkuste přesvědčit ostatní, že bez vašeho výrobku se nedá žít.",
  ],
  3: [
    "Pantomima",
    "LUMEN ztratil zvuk u domácích záběrů. Jeden z vás vsedě předvede scénu beze slov. Ostatní hádají nahlas.",
  ],
  5: [
    "Slovní fotbal",
    "Rin zkouší heslo, které se pokaždé změní. Začněte slovem „myčka“. Po řadě řekněte nové slovo na poslední písmeno toho předchozího. Zvládnete celé kolo bez opakování?",
  ],
  9: [
    "Obhaj cizí názor",
    "Než se rada pustí do hlasování, zkuste malou výměnu rolí. Dva lidé si vyberou, čemu dávají přednost. Každý pak obhájí opačnou možnost.",
  ],
  10: [
    "Co umí ten druhý",
    "Ada se ptá, kdo doma zařídí věci, kterých si nikdo nevšimne. Kdo chce, může někomu u stolu za jednu takovou věc poděkovat.",
  ],
};
function deck(custom, defaults) {
  const all = [...new Set([...(custom ?? []), ...defaults])];
  // Give imported topics priority. Fill missing seats without repeating a card.
  const first = custom?.length ?? 0;
  for (let i = 0; i < all.length; i++) {
    const j = randomInt(i, i < first ? Math.min(all.length, first) : all.length);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}
export function livePack(pack) {
  const cards = pack.live ?? [];
  return {
    products: deck(cards.find((c) => c.products)?.products, products),
    mime: deck(cards.find((c) => c.mime)?.mime, mime),
    debate: disputes[randomInt(disputes.length)],
  };
}
export function liveRound(q, ch) {
  if (!q.livePack || !scenes[ch]) return null;
  return { round: 0, turns: [], open: false };
}
export function withdraw(q, i) {
  const live = q.live;
  if (!live || live.open) return;
  if (live.turns.includes(i)) {
    if (q.ch === 9 && live.turns[0] === i && live.turns.length === 2) live.side = 1 - live.side;
    live.turns = live.turns.filter((j) => j !== i);
    if (q.ch === 3) live.round++;
  }
}
export function playLive(q, i, move) {
  const live = q.live;
  if (!live || ![3, 9].includes(q.ch) || !Array.isArray(move) || move.length !== 2 || live.round !== move[0])
    return false;
  const cmd = move[1],
    seated = live.turns.includes(i);
  if (q.ch === 3) {
    if (live.open) {
      if (cmd !== "again" || live.round + 1 >= q.livePack.mime.length) return false;
      live.turns = [];
      live.round++;
      live.open = false;
      return true;
    }
    if (live.round >= q.livePack.mime.length) return false;
    if (cmd === "act" && !live.turns.length) {
      live.turns.push(i);
      return true;
    }
    if (cmd === "show" && seated) {
      live.open = true;
      return true;
    }
  } else if (!seated && live.turns.length < 2 && (cmd === 0 || cmd === 1)) {
    if (live.turns.length && live.side === cmd) return false;
    live.turns.push(i);
    if (live.turns.length === 1) live.side = cmd;
    return true;
  }
  if (cmd === "leave" && seated) {
    withdraw(q, i);
    return true;
  }
  return false;
}
export function liveView(q, i) {
  const { round, turns, open, side } = q.live;
  const [title, rules] = scenes[q.ch];
  const view = { title, rules, round, turns, open };
  if (q.ch === 1 && i >= 0) view.card = q.livePack.products[i];
  if (q.ch === 3) {
    const deck = q.livePack.mime;
    if (open || turns[0] === i) view.card = deck[round];
    view.more = round + 1 < deck.length;
    view.empty = round >= deck.length;
  }
  if (q.ch === 9) {
    view.topics = q.livePack.debate;
    view.sides = turns.map((_, k) => view.topics[k === 0 ? 1 - side : side]);
    if (turns.length === 1) view.available = 1 - side;
  }
  return view;
}
