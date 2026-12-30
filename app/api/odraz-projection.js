import { randomInt } from "node:crypto";

// Index 0 is the mooring, index 1 is a bit for each of the four quay lamps.
export function reels(count) {
  const pool = Array.from({ length: 42 }, (_, i) => [Math.floor(i / 14), 1 + (i % 14)]);
  const slates = Array.from({ length: count }, () => pool.splice(randomInt(pool.length), 1)[0]);
  return { slates, sent: {}, screen: 0, open: false };
}
export function finishReels(q, active) {
  if (!q.reels || q.reels.open || !active.every((i) => q.solved[i])) return;
  q.reels.open = true;
  q.skill = {};
}
export function reelView(q, i, active) {
  const index = active.indexOf(i);
  const other = active[(index + 1) % active.length];
  const source = active[(index + active.length - 1) % active.length];
  const { slates, sent } = q.reels;
  return {
    other,
    source,
    solved: !!q.solved[i],
    clue: other !== i && !q.solved[other] ? slates[other] : undefined,
    sent: !!sent[other],
    reference: other === i || sent[i] ? slates[i] : undefined,
  };
}
export function projection(q, page) {
  const home = q.reunion === "family";
  const shots = [
    [
      "Den obnovy · Kamera přívozu",
      home
        ? "Poznáváte žlutou stužku. U branky vás Ada bere za ruku. Přívoz odjíždí bez ní i bez Miry."
        : "Ada čeká u branky. Přívoz odjíždí prázdný. Teprve pak si pro ni přichází hlídka.",
    ],
    [
      "Tentýž okamžik · Záznam města",
      "„Obě na palubě.“ Tohle hlášení už znáte. Ale podívejte se, kdy ho HARMONY připravila. Dva dny před slavností.",
    ],
    [
      "Rinova páska · Dva dny před slavností",
      "Na další stránce jste vy. Vedle každé předpovědi je pokyn, které možnosti vám má HARMONY zatajit. Rin zastaví obraz. „Takhle bych vám budoucnost uhodl i já.“",
    ],
  ];
  return { page, title: shots[page][0], text: shots[page][1], last: page === shots.length - 1 };
}
export const replies = [
  "Díky za důvěru. Jestli chceš, projdeme spolu i zbytek pásky.",
  "Ještě nevím, co si o tom mám myslet. Nechám si to projít hlavou.",
  "Zítra se mnou pojď za těmi, kterých se to dotklo. Ve dvou se nám bude začínat líp.",
];
export function letters(q, i) {
  return Object.entries(q.personal[i].letters ?? {}).map(([from, id]) => ({
    from: Number(from),
    text: replies[id],
  }));
}
