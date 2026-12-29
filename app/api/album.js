import { shuffle } from "./edition.js";

export const photoSteps = ["scraps","studio","photo","reflection","develop","portrait","sleeve"];
export function createAlbum(n) {
  return {
    pieces:shuffle([0,1,2,3,4,5]).map(image=>({image,slot:null,version:0})),
    votes:Array(n).fill(null), found:false, print:null,
  };
}
function check(ok,msg="Tenhle tah už není dostupný.") {
  if (!ok) throw Error(msg);
}
export function photoReady(q) {
  const a=q.album;
  if (q.step==="photo") return a.pieces.every(p=>p.image===p.slot);
  if (q.step==="reflection") return a.found;
  if (q.step==="develop") return a.votes[0]!=null && a.votes.every(v=>v===a.votes[0]);
  return true;
}
export function nextPhoto(q) {
  if (q.step==="scraps") return "road";
  if (q.step==="develop") q.album.print=q.album.votes[0];
  return photoSteps[photoSteps.indexOf(q.step)+1] ?? "homecoming";
}
export function playPhoto(q,b,i,n) {
  const a=q.album, {op,value,part}=b;
  if (q.step==="photo") {
    check(op==="mount" && !photoReady(q) && Number.isInteger(part) && part>=0 && part<6 && part%n===i);
    const piece=a.pieces[part];
    check(piece.version===b.version,"Útržek už je jinde. Zkontroluj rámeček.");
    check(value===null || (Number.isInteger(value) && value>=0 && value<6));
    check(value===null || !a.pieces.some(p=>p.slot===value),"Tady už někdo položil vlastní útržek.");
    piece.slot=value;
    piece.version++;
    return;
  }
  if (q.step==="reflection") {
    check(op==="detail" && !a.found && Array.isArray(value) && value.length===2 &&
      value.every(x=>Number.isFinite(x) && x>=0 && x<=1));
    const [x,y]=value;
    // Position on the uncropped 1200 x 720 photograph, independent of display size.
    check((x>=.66 && x<=.91 && y>=.11 && y<=.73) ||
      (x>=.89 && x<=.97 && y>=.18 && y<=.43),"Tady čtečka nikoho dalšího nevidí. Podívej se, co se odráží ve skle.");
    a.found=true;
    return;
  }
  check(q.step==="develop" && op==="propose" && !a.print && ["window","bulb"].includes(value));
  check(b.version===a.votes[i],"Tvůj návrh se mezitím změnil.");
  if (a.votes[i]!==value) {
    if (photoReady(q)) { q.revision++; a.changed=true; }
    a.votes[i]=value;
    q.read=[];
    // Invalidate confirmations even if the group returns to its first choice.
  }
}
export function albumView(q,i,n) {
  const a=q.album;
  if (!a) return;
  return {
    print:a.print,
    pieces:q.step==="photo"?a.pieces.map((p,id)=>p.slot!==null || id%n===i ? p:null):undefined,
    found:q.step==="reflection"?a.found:undefined,
    mine:q.step==="develop" && i>=0?a.votes[i]:undefined,
    changed:q.step==="develop" && a.changed || undefined,
    totals:q.step==="develop"?["window","bulb"].map(key=>a.votes.filter(v=>v===key).length):undefined,
  };
}

const cards = [
  ["echo","Z okna do okna","Odpověz Adě přes stůl.","Dvakrát klepnu","Dvakrát zamávám","Ada učí sousedy tvůj signál.","V okně přibyla druhá lampa."],
  ["seal","Přes přepážku","Načrtni cestu od branky k čekárně. Komu plánek dáš?","Miře pro všechny","Soukromě Ivě","Kopie visí u každé branky.","Iva připsala místo pro Adu."],
  ["restore","Pekařská služba","Pro koho dáš v pekárně poslední bochník stranou?","Pro službu v lékárně","Pro děti od přístaviště","Vrátil se čistý ubrousek. Noční směna děkuje.","Nela našla jen pytlík drobků."],
  ["imprint","Dopis bez jmen","Kam doručíš otisk bez jmen dětí?","Do Sněmovny","Přímo Ole","Ola ti svěřuje další dopis.","Ola se u dveří zastaví. „Zařídila jsem to. Díky.“"],
  ["ruling","Na okraji zápisu","Co vyznačíš v zápisu pro příštího čtenáře?","Rok původní otázky","Trvání souhlasu","Archiv teď tiskne obě data.","U podpisu je nově i lhůta."],
  ["chair","Služba u pumpy","Kterou cestu budeš na modelu hlídat prstem?","Jak umlčet jen zvon","Co zastaví oba přístroje","Mira si vzala kus šňůrky.","U zdroje visí výstražný štít."],
];
export function deal(n) {
  return shuffle([0,1,2,3,4,5]).slice(0,n).map(id=>({id,choice:null}));
}
export function personal(q,i) {
  const own=q.personal?.[i];
  if (!own) return;
  const [step,title,task,a,b,first,second]=cards[own.id];
  if (q.step===step) return {title,task,options:[a,b],choice:own.choice};
  if (q.step==="gift") return {title};
  if (q.step==="credits" || q.step==="table") return {
    title, ending:[first,second][own.choice] ?? null,
  };
}
export function doTask(q,i,value) {
  const card=q.personal?.[i];
  check(card && cards[card.id][0]===q.step && card.choice===null && [0,1,-1].includes(value));
  card.choice=value;
}
