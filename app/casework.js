function mix(values) {
  const copy = values.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Each set describes one complete, unambiguous reconstruction. The order
// used to validate a submission stays on the server in multiplayer.
export function makeCase(scene) {
  const [title, brief, rows, labels, hint] = {
    5: [
      "Kde zmizela Mira?",
      "Srovnej hodiny. Kamera je dvě minuty napřed, registr tři minuty pozadu. Přiřaď události ke skutečným časům.",
      [
        "Kamera 12.08 · odznak 417 v záběru",
        "Registr 12.04 · profil vymazán",
        "Kamera 12.10 · prázdné místo",
      ],
      ["12.06", "12.07", "12.08"],
      "U obou snímků odečti dvě minuty. U výmazu přičti tři.",
    ],
    7: [
      "Kdo předal rozkaz?",
      "Na každém přepojení se mění číslo zásilky. Podle protokolu přiřaď každému uzlu jeho odchozí zásilku. Podpis dostane HARMONY jako zásilku 31. ADMIN přebírá 84. Pokyn končí u LOCAL.",
      ["Podepsání příkazu", "Převod podpisu na pokyn", "Předání místnímu uzlu"],
      ["31 → příjem HARMONY", "84 → příjem ADMIN", "52 → příjem LOCAL"],
      "HARMONY překládá podpis na pokyn. ADMIN ho posílá dál.",
    ],
    8: [
      "Střižna bez časového kódu",
      "Najdi původní sled záběrů. Stav dveří i odznaku musí mezi sousedními střihy navazovat. Na začátku jsou dveře zavřené a odznak leží na stole.",
      ["První střih", "Druhý střih", "Třetí střih"],
      [
        "Mira si připíná odznak u zavřených dveří",
        "Mira s připnutým odznakem otevírá dveře",
        "Mira prochází otevřenými dveřmi s odznakem",
      ],
      "Dveře se otevřou jen jednou. Při otevírání už má Mira připnutý odznak.",
    ],
  }[scene];
  const order = mix([0, 1, 2]),
    options = mix(labels);
  return {
    title,
    brief,
    hint,
    rows: order.map((i) => rows[i]),
    options,
    answer: order.map((i) => options.indexOf(labels[i])),
  };
}
export function checkCase(task, picks) {
  const file = task.file;
  if (
    !file ||
    !Array.isArray(picks) ||
    picks.length !== 3 ||
    new Set(picks).size !== 3 ||
    picks.some((x) => !Number.isInteger(x) || x < 0 || x > 2)
  )
    return;
  if (file.answer.every((x, i) => x === picks[i])) delete task.file;
  else file.attempts = (file.attempts ?? 0) + 1;
}
