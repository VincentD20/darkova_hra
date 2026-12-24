export const rooms = [
  {
    name: "Studio 07",
    x: 208,
    y: 176,
    hint: "Na podlaze leží odstřižky filmu. Táhnou se až k místu, kde se film navíjí.",
    places: ["Křeslo", "Promítačka", "Skříňka"],
    find: 1,
    object: "Negativ",
    notes: [
      "V opěradle vězí půlka lístku. Řada sedm.",
      "Za cívkou je přilepený negativ. Čtyři políčka jsou označená červeně.",
      "Krabice od žárovek. Všechny prázdné.",
    ],
  },
  {
    name: "Radnice",
    x: 848,
    y: 208,
    hint: "Na desce stolu zůstal obrys kulatého podstavce. Pod ním vyčnívá růžek papíru.",
    places: ["Zásuvka", "Koš", "Razítko"],
    find: 2,
    object: "Šablona",
    notes: [
      "Seznam směn. U času 12:07 je propiskou otazník.",
      "Je tu jen šedý prach ze skartovačky.",
      "Pod razítkem je karton se čtyřmi průřezy. Přesně na šířku negativu.",
    ],
  },
];
export const receipt = [
  "Rowan",
  "Na rubu je vzkaz od promítače. „Ve 12:07 mi zmizela z monitoru. O minutu později mi přišel příkaz, ať vystřihnu prázdnou židli.“",
];
export function overlay([rotation, x, y]) {
  return [
    [0, 0],
    [2, 0],
    [0, 1],
    [1, 2],
  ]
    .map(([a, b]) => {
      for (let i = 0; i < rotation; i++) [a, b] = [2 - b, a];
      return 5 * (b + y) + a + x;
    })
    .sort((a, b) => a - b);
}
export function examine(p, f, b, near) {
  if (![5, 7].includes(f.scene) || p.complete || p.task) return;
  const bits = p.pieces ?? 0;
  if (b.action === "seek") {
    if (b.choice === -1) delete p.seek;
    else if ([0, 1].includes(b.choice) && !(bits & (1 << b.choice)))
      p.seek = b.choice;
    delete p.note;
  }
  if (
    b.action === "inspect" &&
    p.seek != null &&
    near() &&
    [0, 1, 2].includes(b.choice)
  ) {
    const room = rooms[p.seek];
    p.note = room.notes[b.choice];
    if (b.choice === room.find) {
      p.pieces = bits | (1 << p.seek);
      delete p.seek;
      if (p.pieces === 3)
        p.marks = overlay([
          1 + Math.floor(Math.random() * 3),
          Math.floor(Math.random() * 3),
          Math.floor(Math.random() * 3),
        ]);
    }
  }
  if (bits === 3 && !p.developed && b.action === "develop") {
    const v = b.position;
    if (
      Array.isArray(v) &&
      v.length === 3 &&
      v.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i ? 2 : 3)) &&
      overlay(v).every((n, i) => n === p.marks[i])
    )
      p.developed = true;
  }
  if (b.action === "sharePrint" && p.developed && !f.printShared) {
    f.printShared = true;
    f.truth = Math.min(5, f.truth + 1);
  }
}
