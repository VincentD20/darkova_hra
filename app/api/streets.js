import { point, inReach, walker } from "../plan.js";
import { consume } from "../motion.js";

// The pier, two bridges and all open buildings use the festival collision grid.
// Keep the answer and personal errand on the server, never in the TV projection.
const pier = [[65,18],[67,17],[63,19],[65,21],[69,18],[63,21]];
export function crewAtPier(now) {
  return pier.map(cell => ({...point(cell), moved:now}));
}
const site = (x,y,name,icon) => ({...point([x,y]),name,icon});
const gate = site(69,23,"Iva u přívozu","iva");
const clock = site(54,11,"Poštovní hodiny","clock");
const districts = [
  site(34,17,"Tržnice","stall"),site(69,28,"Loděnice","boat"),site(45,7,"Skleníky","leaf"),
];
const searches = {
  bell: {
    title:"Proč přívoz mlčí?", verb:"Prohledat",
    sites:[site(69,7,"Maják","light"),site(71,16,"Letní kino","film"),site(69,28,"Loděnice","boat")],
    hints:[
      "Část návodu odnesl strážce. Po setmění otáčí světlem nad řekou.",
      "Promítač si část návodu založil mezi kotouče. Kde promítá pod širým nebem?",
      "Tesař našel kus návodu pod kýlem. Kde vytahují čluny na břeh?",
    ],
    shared:"Návod ke zvonku se roztrhl. Podle stop v telefonech najděte všechny části.",
  },
  forms: {
    title:"Kdo změnil Ivin záznam?", verb:"Prozkoumat",
    sites:[site(53,7,"Výdejna lístků","ticket"),site(29,6,"Radniční archiv","book"),site(46,17,"Dispečink","radio")],
    hints:[
      "Potřebuješ původní doklad. Hledej tam, kde cestující platí za plavbu.",
      "Kdo změnil bydliště? Najdi místo, kde město uchovává staré zápisy.",
      "Najdi službu, která rádiem hlásí kapitánům zrušené spoje.",
    ],
    shared:"Porovnejte, co Iva podepsala, s tím, co o ní eviduje město.",
  },
};
const visits = {
  iva:[gate,"Promluvit s Ivou","Iva má lístek, ale přívoz neodjíždí. Zjistěte u branky, co se stalo."],
  mail:[clock,"Oslovit Martu","Pošťačka Marta čeká pod hodinami. Co má v brašně?"],
  lock:[clock,"Přiložit otisk","Vraťte se se třemi otisky k poštovní schránce pod hodinami."],
  hall:[site(33,6,"Sněmovna na radnici","book"),"Vstoupit do síně","Přineste doklady od hráze na jednání Sedmi."],
  studio:[site(9,6,"Fotografický ateliér","film"),"Vstoupit do ateliéru","V ateliéru ve Studiu 07 čeká Ema se starou fotografií."],
  lights:[site(67,28,"Přístavní světla","light"),"Rozsvítit bóje","Poslední lodě hledají cestu domů. Sejděte se v loděnici."],
};
function mission(q,i) {
  if (!q.walkers) return;
  const search=searches[q.step];
  if (search) return {...search, hint:search.hints[i%3], answer:i%3};
  if (q.step==="parcels") {
    const k=q.post.routes[i];
    return {title:"Tři cesty od hodin",sites:districts,answer:k,verb:"Doručit zásilku",
      hint:districts[k]?.name+" · Najdi svou čtvrť a předej zásilku.",
      shared:"Každá skupina nese zásilku do své čtvrti."};
  }
  const visit=visits[q.step];
  if (visit) {
    const [target,verb,shared]=visit;
    return {title:target.name,sites:[target],answer:0,verb,shared,hint:shared};
  }
}
export function streetView(q,i,n) {
  const task=mission(q,i);
  if (!task) return;
  const {title,sites,hint,verb,shared}=task;
  const arrived=q.walkers.slice(0,n).map(p=>p.visited===q.step);
  return {title,sites,verb,arrived,hint:i<0?shared:hint,
    active:i<0 ? !arrived.every(Boolean) : !arrived[i]};
}
export function onStreet(q,i) {
  return i>=0 && !!mission(q,i) && q.walkers[i].visited!==q.step;
}
export function travel(q,b,i,now) {
  if (!onStreet(q,i) || q.paused || b.street!==q.step) return;
  const p=q.walkers[i];
  if (Array.isArray(b.inputs)) consume(p,b,now,true,walker(9));
}
export function investigate(q,b,i) {
  if (!onStreet(q,i) || q.paused || b.step!==q.step) throw Error("Tahle zastávka už skončila.");
  const task=mission(q,i);
  const target=Number.isInteger(b.value) && task.sites[b.value];
  if (!target || !inReach(q.walkers[i],target,9)) throw Error("Přijdi blíž ke značce.");
  if (task.answer!==b.value) {
    throw Error(q.step==="parcels" ? "Tohle je jiná čtvrť. Zkontroluj svou zásilku." :
      "Tahle stopa patří někomu jinému. Porovnej nápovědu s dalšími místy.");
  }
  q.walkers[i].visited=q.step;
}
