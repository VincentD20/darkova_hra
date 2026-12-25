import { isOnline } from "./connection.js";
import { point, inReach } from "./plan.js";

const hints = {
  5: "Porovnej čas všech zdrojů. Odznak potvrzuje přítomnost, ne osud nositelky.",
  7: "Podpisy jsou v různých časech. Rozliš odeslání od schválení.",
  8: "Drž se údajů přímo v dokumentu. Bez jména nelze určit člověka.",
  11: "Zkontroluj každý požadavek zvlášť, včetně posledního.",
  13: "Hledej nezávislé ověření a zachovej životně důležité služby.",
};
export const feed = point([13, 3]);
export const alternate = point([29, 18]);
export function special(p, i, r, b, time) {
  const f = r.festival,
    n = f.scene;
  if (!hints[n] || p.complete) return;
  const hint =
    r.family && n === 7
      ? "Začni u zdroje oprávnění. Poslední v řadě příkaz provádí."
      : r.family && n === 5
        ? "Porovnej původní záznam s kopií. Rozpor sám neprozradí viníka."
        : hints[n];
  if (
    b.action === "blackout" &&
    n === 11 &&
    !p.task &&
    p.jobs?.[11] != null &&
    !p.blackout &&
    !(f.offlineUntil > time) &&
    inReach(p, feed, n)
  ) {
    if (!f.offlineUntil) f.autonomy = Math.min(5, f.autonomy + 1);
    f.offlineUntil = time + 10000;
    p.blackout = true;
  }
  if (b.action !== "ability" || p.used) return;
  if (i === 2 && !p.task && (![11, 13].includes(n) || p.jobs?.[n] != null))
    p.detour = n;
  else if (i === 5 && Number.isInteger(b.recipient)) {
    const other = r.players[b.recipient];
    if (
      !other?.task ||
      other === p ||
      other.complete ||
      !isOnline(time, other.last)
    )
      return;
    other.task.relay = hint;
  } else if (!p.task) return;
  else if (i === 0) p.task.hint = hint;
  else if (i === 3 && [5, 7].includes(n))
    p.task.hint =
      "Audit · Místní registr pouze přijal změnu. Souhlas vlády následoval až po odeslání HARMONY.";
  else if (
    i === 4 &&
    p.task.order.length === 4 &&
    Array.isArray(b.picks) &&
    b.picks.length === 4 &&
    new Set(b.picks).size === 4 &&
    b.picks.every((j) => Number.isInteger(j) && j >= 0 && j < 4)
  ) {
    const wrong = b.picks.findIndex((j, k) => p.task.order[j] !== k);
    p.task.hint =
      wrong < 0
        ? "Diagnostika nenašla chybu."
        : "Zkontroluj pozici " + (wrong + 1) + ".";
  } else return;
  p.used = true;
}
export function abilityView(p, i, n) {
  if (!p || p.used || p.complete || !hints[n]) return null;
  return [
    "Druhý pohled",
    "Druhý pokus",
    "Terminál na náměstí",
    [5, 7].includes(n) ? "Audit původu" : null,
    n === 7 ? "Diagnostika" : null,
    "Předat nápovědu",
  ][i];
}
