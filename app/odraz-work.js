// The same rules drive instant feedback on a phone and verification by the room.
export const jobs = [
  {
    title: "Zkušební jízda",
    goal: "Posuvníkem najdi, kdy se poprvé zvedne každá křivka. Ulož čas pro motor nahoře i tlačítko dole.",
    hint: "Zastav na první vysoké hodnotě motoru a ulož ji. Pak totéž udělej pro tlačítko.",
    start: [-1, -1],
  },
  {
    title: "Čtvrť pod papírem",
    goal: "Posuň starý plán tak, aby oba zlaté křížky zapadly do bílých kruhů.",
    hint: "Od výchozí polohy posuň plán dvakrát doprava a jednou nahoru. Sleduj staré domy u řeky.",
    start: [-2, 1],
  },
  {
    title: "Cesta podpisu",
    goal: "Začni zápisem 17. Kód za šipkou vždy hledej na začátku dalšího řádku.",
    hint: "Začni číslem 17. To vede na složku B, z ní na pečeť 4. Čas v posledním řádku patří podpisu.",
    start: [-1, -1, -1],
  },
  {
    title: "Slovo od slova",
    goal: "Tři lidé se rozhodli zůstat. Označ v každé výpovědi úryvek, který všichni řekli úplně stejně.",
    hint: "Porovnej, jak všichni tři popisují vůni. Záleží na každém slově.",
    start: [-1, -1, -1],
  },
  {
    title: "Ulice po dešti",
    goal: "Dotykem otáčej čtyři části obrazu. Spoj obě cesty a vrať slunce nad střechy.",
    hint: "Zlatý rámeček patří na vnější okraj. Slunce je vlevo nahoře, cesty se rozdělují uprostřed.",
    start: [1, 3, 2, 1],
  },
  {
    title: "Minuta před zásahem",
    goal: "Ve spisu nech jen to, co se skutečně stalo. Vypni budoucí události a všechny odhady.",
    hint: "Teď je 8.15. Ponech jen starší záznamy kamery nebo hlídky. Model nic neviděl na vlastní oči.",
    start: [1, 1, 1, 1, 1],
  },
  {
    title: "S dědou k řece",
    goal: "Vyznač cestu od domu k řece po sousedních polích. Vyhni se schodům a stavbě.",
    hint: "Od domu jdi vpravo, dvakrát dolů, vpravo, dolů a vpravo. Krok vrátíš dotykem předchozího pole.",
    start: [0],
  },
];
export const motor = [0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0];
export const button = [0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0];
export const files = [
  [
    ["12", "C"],
    ["17", "B"],
    ["19", "A"],
  ],
  [
    ["B", "4"],
    ["A", "8"],
    ["C", "6"],
  ],
  [
    ["6", "10.20"],
    ["8", "10.05"],
    ["4", "08.00"],
  ],
];
export const transcripts = [
  ["Vrátím jízdenku.", "Zahrada voní po dešti.", "To mi stačí."],
  ["Zahrada voní po dešti.", "Možná tu zůstanu.", "Aspoň do léta."],
  ["Doma mi chybí sad.", "Ale tady?", "Zahrada voní po dešti."],
];
export const events = [
  [12, "Kamera", "Muž přichází k mostu."],
  [13, "Model", "Ukrývá něco pod kabátem."],
  [14, "Hlídka", "Nese složený deštník."],
  [16, "Kamera", "Vstoupí na náměstí."],
  [18, "Model", "Ohrozí dav."],
];
export const blocked = [2, 6, 8, 11, 13];
export function canStep(from, to) {
  return (
    Number.isInteger(to) &&
    to >= 0 &&
    to < 16 &&
    !blocked.includes(to) &&
    Math.abs((from % 4) - (to % 4)) + Math.abs(Math.floor(from / 4) - Math.floor(to / 4)) === 1
  );
}
export function validDraft(role, v) {
  if (!Array.isArray(v) || v.length > 16 || !v.every(Number.isInteger)) return false;
  if (role === 6)
    return v[0] === 0 && new Set(v).size === v.length && v.every((x, i) => !i || canStep(v[i - 1], x));
  if (v.length !== jobs[role].start.length) return false;
  const [min, max] = [
    [-1, 10],
    [-3, 3],
    [-1, 2],
    [-1, 2],
    [0, 3],
    [0, 1],
  ][role];
  return v.every((x) => x >= min && x <= max);
}
export function inspected(role, v) {
  if (!validDraft(role, v)) return false;
  switch (role) {
    case 0:
      return v[0] === motor.indexOf(1) && v[1] === button.indexOf(1);
    case 1:
    case 4:
      return v.every((x) => x === 0);
    case 2:
      return v.every(
        (x, row) => x >= 0 && files[row][x][0] === (row === 0 ? "17" : files[row - 1][v[row - 1]][1]),
      );
    case 3:
      return v.every((x, row) => x >= 0 && transcripts[row][x] === transcripts[0][v[0]]);
    case 5:
      return v.every((x, i) => Boolean(x) === (events[i][0] <= 15 && events[i][1] !== "Model"));
    case 6:
      return v.at(-1) === 15;
  }
}
