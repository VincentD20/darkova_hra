// Only public milestones from completed chapters belong on the shared display.
export function cityPhase(ch) {
  if (ch >= 22) return ["local", "Místní správa"];
  if (ch >= 20) return ["emergency", "Nouzový provoz"];
  if (ch >= 16) return ["founders", "Zakladatelský okruh"];
  if (ch >= 8) return ["split", "Rozpory v síti"];
  return ["calm", "HARMONY"];
}

const headlines = {
  public: "Na náměstí visí celé spisy včetně jmen.",
  rin: "Rin skryl jména. Z jeho zprávy teď citují politici.",
  inside: "Spisy zůstaly pod zámkem. Na tabulích svítí „Údržba“.",
  town: "Rady čtvrtí otevřely místní sklady.",
  union: "Svaz klinik drží spojení s lékaři.",
  voss: "Technici AUREONu poskytli servisní klíče.",
  free: "Rin vrátil seznam. V depu zůstali dobrovolníci.",
  leave: "Rin opustil depo. Úkryt je prázdný.",
  deny: "Odpor dál vede seznam. HARMONY k němu má přístup.",
  records: "Proud dostal archiv. Původní svědectví se zachovala.",
  grid: "Proud dostala rozvodna. Část nahrávek je ztracená.",
  tools: "Zůstaly návody k opravám. Předpovědi o lidech jsou pryč.",
  witness: "Zachovali jste výpovědi svědků. Technici obnovují postupy zpaměti.",
  none: "Jádro zhaslo i se záznamy. Opravy začínají od nuly.",
};

export function cityNews(a) {
  const events = [];
  for (const [label, key] of Object.entries(a.bulletin ?? {})) {
    if (headlines[key]) events.push([label, headlines[key]]);
  }
  return events.reverse();
}

export const services = ["Nemocnice", "Vysílač", "Tramvaje"];
export const feed = {
  hospital: "Volná linka pro operační sál",
  relay: "Volná linka pro spojení s regiony",
  evac: "Volná linka pro evakuaci",
  union: "Záloha od Svazu klinik",
  voss: "Servisní klíče AUREONu",
  volunteers: "Záloha od Miry a dobrovolníků z depa",
  off: "Bez napájení",
};
