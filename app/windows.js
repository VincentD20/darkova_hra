// The same print coordinates drive touch, keyboard and server validation.
// Each print has three perforations. The lens reveals the ink between them.
export const prints=[
  {place:"Molo", start:[84,77], marks:[[147,180],[306,236],[428,117]],
    path:"M84 77V130H147V180Q170 236 306 236H372V117H428",
    hint:"Od hodin dolů ke zdi, pak podél vody a nahoru k lampě."},
  {place:"Studna", start:[444,268], marks:[[368,164],[219,93],[106,223]],
    path:"M444 268H368V164Q368 93 219 93H156V223H106",
    hint:"Od schodů doleva, pak přes střechu k levé zdi."},
  {place:"Věž", start:[427,72], marks:[[352,134],[197,208],[111,102]],
    path:"M427 72H352V134H260V208H197Q111 208 111 102",
    hint:"Od horního okna přes most až k levé věži."},
];
export function readsMark(id,index,x,y) {
  const mark=prints[id]?.marks[index];
  return !!mark && Number.isFinite(x) && Number.isFinite(y) && Math.hypot(x-mark[0],y-mark[1])<=26;
}

// City changes reflect the current public record, including a revised water vote.
export function cityState(q) {
  const v=q.council??q.valley??{};
  return {
    ferry:q.decision==="ferry", water:v.water, metal:v.metal, ending:v.ending,
    train:v.train, mail:q.delivery, cinema:!!q.cinema,
  };
}
export function localNews({ferry,water,metal,ending,train,mail,cinema}) {
  const dock=ferry?"U mola schne prádlo převoznice. Na knize zbyl jen úlomek pečeti.":
    "Na přepážce leží neporušená pečeť. "+(ending?"Po přezkumu se přívoz vrátil do jízdního řádu.":"Iva pořád čeká na spoj.");
  const news=mail==="window"?"Marta má otevřené okénko.":mail==="bag"?"Marta roznáší poštu po městě.":"";
  const gardens=train==="hills"?"Prázdné bedny zůstaly v přístavu. Náhradní klika dojela do hor.":
    train==="delta"?"Rin nese na břeh zachráněné sazenice. V horách pořád chybí klika.":
    water==="well"?"Do tržnice pořád prší. Na studně přibyl rozpis sousedských služeb.":
    "Střecha už nezatéká. Po dlažbě duní kola cisteren.";
  const bell=metal==="melt"?"Po zvonu zbyl hák. Nové ložisko v pumpě tiše přede.":"Na zvonu se uchoval hlas Oliny sestry.";
  const tower={
    A:"Z věže svítí jediné modré oko. O smíření dál rozhoduje HARMONY.",
    B:"Okna svítí jedno po druhém. Lidé si na radnici předávají službu.",
    C:"Modrý okruh hlídá pumpy. V léčebně se rozsvítí až na přání pacienta.",
  };
  return [[dock,news,cinema?"Pod hodinami se dnes promítá.":""].filter(Boolean).join(" "),
    gardens+" "+bell,tower[ending]??"V léčebně ztichl zkušební zvon. Voda na modelu teče dál."];
}
