import { districts } from "./post.js";

const stages={
  mine:["mine","rings","imprint","metalResult"],
  garden:["garden","valves","divert","restore","ledger","waterResult"],
  hall:["hall","minutes","summon","objection","ruling","chair","wiring","cord","debate","verdictResult","trainResult"],
};
const points={
  port:[420,308,"Metropolis"],mine:[256,99,"Měděné doly"],garden:[790,510,"Solné zahrady"],
  hall:[647,145,"Sněmovna sedmi"],dam:[867,206,"Hráz"],
};
export function stops(q) {
  const phase=Object.keys(stages).find(key=>stages[key].includes(q.step)) ??
    ({metal:"mine",water:"garden",verdict:"hall",train:"hall"}[q.topic]) ??
    (["dam","supply"].includes(q.step)?"dam":"port");
  const v=q.valley??q.council;
  const visited=[
    q.decision && "port", v?.metal && "mine", v?.water && "garden", q.council?.ending && "hall",
  ].filter(Boolean);
  return [...new Set([phase,...visited])].map((key,i)=>{
    const [x,y,name]=points[key];
    return {x,y,name,active:i===0};
  });
}
export function districtCounts(q,me) {
  if(!["paths","parcels"].includes(q.step)) return [];
  return [[186,117],[225,403],[786,118]].map(([x,y],k)=>({
    x,y,name:districts[k],active:q.post.routes[me]===k,
    count:q.post.routes.filter(id=>id===k).length,done:q.post.returned[k],
  }));
}

export function objective(q,fallback) {
  if(q.walking && q.step==="gift") return "Najděte u přívozu Ivu s lístkem číslo 41.";
  if(["gift","night","boat","keys","today"].includes(q.step)) return "Poslechněte si vzpomínky na město před obnovou.";
  if(q.step==="lights") return q.solved?"Loď je v přístavu.":"Vyměňte si zprávy a rozsviťte každou bóji podle obou řad.";
  if(q.step==="parcels") return "Na každé cestě najděte adresáta a společně mu vyberte dárek.";
  if(q.topic==="mail" && !q.delivery) return "Rozhodněte, jak má Marta doručovat zásilky.";
  if(q.step==="vote" || q.step==="speaker") return "Proberte důsledky každé volby. Na telefonu hlasujte každý za sebe.";
  if(q.step==="evidence") return q.proof?"Doklad řeky máte uložený.":"Ověřte odjezd Terenu z druhého zdroje.";
  if(["portrait","sleeve"].includes(q.step)) return "Prohlédněte si společný portrét a vzkaz v obálce.";
  return {
    bell:"Podle stop poskládejte sedm destiček zvonku.",forms:"Obnovte sled zpráv o lístku 41 a označte dvě, které si odporují.",
    lock:"Spojte tři otisky u hodin a otevřete schránku.",office:"Zjistěte, proč se zásilky vracely.",delivered:"Podívejte se, jak pošta po vašem rozhodnutí funguje.",
    road:"Rozhodněte, kterou zastávkou začnete. Navštívíte obě.",dam:"Porovnejte oba doklady a zkontrolujte zálohu vody.",
    wiring:"Sestavte obvod, který napájí zvon i pumpu.",cord:"Zkuste umlčet zvon tak, aby dál tekla voda.",
    photo:"Spojte útržky do jedné fotografie.",develop:"Dohodněte se, který nový snímek Ema pořídí.",
    exam:"Dokončete poslední zápisy na telefonech.",awards:"Předejte výherci dárek.",credits:"Děkujeme za společnou cestu.",
  }[q.step]??fallback;
}
