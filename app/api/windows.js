import { readsMark } from "../windows.js";

// Only full trips visit all three districts. No record is manufactured in rehearsals.
const stops={end:1,supply:2,debate:3,homecoming:3,table:3,credits:3};
const testimony=[
  "Na rubu jízdního řádu dětskou rukou. „Tati, žárovka praskla. Kdyby přijela loď, jsme nahoře. Dům 12.“",
  "Noční služba u studny. „Z domu 12 se ozývaly tři rány, znovu a znovu. Do potrubí někdo ťukal lžičkou.“",
  "HARMONY · Hlášení po povodni. „Dům 12 vyřazen ze seznamu čekajících. Okna nesvítí. Klepání předáno údržbě.“",
];
const replies={
  A:"Podle HARMONY se pořád nikdo neozval. Ela proto u mola rozdává náhradní žárovky. První si vezme její táta.",
  B:"Na dveřích radnice visí nová směna. Ela s tátou mají dnes obejít i domy, kde se nesvítí.",
  C:"U domu 12 se na mapě objevila otázka. „Je tam někdo?“ Ela si vyžádala i tlačítko pro odpověď souseda.",
};
function available(q) {
  return q.valley && q.decision && !q.council?.practice ? stops[q.step]??0 : 0;
}
export function inspectPrint(q,i,id,points) {
  if(i<0 || q.read.includes(i) || !Number.isInteger(id) || id<0 || id>=available(q))
    throw Error("Tento otisk teď nemůžeš odevzdat.");
  if(!Array.isArray(points) || points.length!==3 ||
    !points.every((p,j)=>Array.isArray(p) && p.length===2 && readsMark(id,j,p[0],p[1])))
    throw Error("Na průsvitce chybí některá ze tří značek.");
  // Two players may discover the same page simultaneously. Keep the first finder.
  q.imprints??=[null,null,null];
  q.imprints[id]??=i;
}
export function windowsView(q) {
  const count=available(q);
  if(!count) return;
  const pages=Array.from({length:count},(_,j)=>{
    const by=q.imprints?.[j];
    return by==null?null:{by,text:testimony[j]};
  });
  const complete=count===3 && pages.every(Boolean);
  return {
    pages,
    letter:complete?"„Opravář mi třikrát zaťukal zpátky. Teprve pak jsem pustila lžičku. Když mě nesl k lodi, měla jsem ji pořád otisknutou v dlani.“ — Ela, tehdy osm let":undefined,
    after:complete?replies[q.council?.ending]:undefined,
  };
}
