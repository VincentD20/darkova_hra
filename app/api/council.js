import { cuts, seals, trace } from "../council.js";
import { backup } from "../valley.js";

const records = [
  "Rok 28. Na listině je šest podpisů. Sedmý hlas byl připojen ze záznamu J–7.",
  "Rok 28. Smí město trvale rozhodovat o náhradách bez dalšího přezkumu?",
  "Nahradí-li podpis záznam, smí se použít jen s otázkou, na kterou hlas odpověděl.",
  "Původní záznam J–7. Jonův hlas. Krátké zakašlání. „Ano.“",
  "Jon převzal klíč Hlas v roce 1. Zemřel v roce 26. Nástupce dosud nebyl jmenován.",
  "Rok 7. Telegram J–7. Smíme rodiny kvůli dnešní povodni přemístit na jednu noc?",
];
export const councilSteps = [
  "hall","minutes","summon","objection","ruling","chair","wiring","cord",
  "debate","verdictResult","trainResult","homecoming","mailReturn","table","credits",
];
export function createCouncil(practice=false) {
  return {
    practice, opened:[], called:null, argument:[], cut:null,
    tiles:seals.map(()=>({cell:null,turn:0,version:0})),
  };
}
function check(ok,msg="Tohle teď nelze udělat.") {
  if (!ok) throw Error(msg);
}
function objection(c) {
  return c.argument.join("")==="FCE";
}
function separated(c) {
  if (!cuts.includes(c.cut) || !trace(c.tiles).connected) return false;
  const {pump,bell}=trace(c.tiles,c.cut);
  return pump && !bell;
}
export function eligible(q) {
  return !!(q.proof && q.valley.islandProof && backup(q.valley) && separated(q.council));
}
export function lastTrain(q) {
  return q.council.ending==="B" && !backup(q.valley);
}
export function councilReady(q) {
  const c=q.council;
  switch(q.step) {
    case "minutes": return ["A","B","D"].every(x=>c.opened.includes(x));
    case "summon": return c.opened.length===6;
    case "objection": return objection(c);
    case "wiring": return trace(c.tiles).connected;
    case "cord": return separated(c);
    case "credits": return false;
    default: return true;
  }
}
export function afterCouncilStep(q) {
  switch(q.step) {
    case "debate": return {topic:"verdict"};
    case "verdictResult": return lastTrain(q)?{topic:"train"}:{step:"homecoming"};
    case "homecoming": return {step:q.delivery?"mailReturn":"table"};
    default: {
      const index=councilSteps.indexOf(q.step);
      check(index>=0 && index<councilSteps.length-1);
      return {step:councilSteps[index+1]};
    }
  }
}
export function resolveCouncilVote(q,result) {
  const c=q.council;
  if (q.topic==="verdict") {
    check(!c.ending && (result==="A" || result==="B" || (result==="C" && eligible(q))));
    c.ending=result;
    return "verdictResult";
  }
  check(q.topic==="train" && lastTrain(q) && !c.train && ["delta","hills"].includes(result));
  c.train=result;
  return "trainResult";
}
export function playCouncil(q,b,i,n) {
  const c=q.council, {op,value,part}=b;
  check(!councilReady(q));
  if (q.step==="minutes" || q.step==="summon") {
    const id=seals.indexOf(value);
    check(id>=0 && !c.opened.includes(value));
    if (op==="call") {
      check(q.step==="summon" && !c.called && ["C","E","F"].includes(value));
      c.called=value;
      return;
    }
    check(op==="present" && id%n===i);
    check(q.step==="minutes" ? ["A","B","D"].includes(value) : c.called===value);
    c.opened.push(value);
    c.called=null;
    return;
  }
  if (q.step==="objection") {
    check(op==="cite" && ["F","B","C","E","A"].includes(value));
    check(b.version===c.argument.join(""),"Námitka se změnila. Přečtěte si ji znovu.");
    if (c.argument.includes(value)) c.argument=c.argument.filter(x=>x!==value);
    else {
      check(c.argument.length<3,"Nejprve odeber jednu listinu.");
      c.argument.push(value);
    }
    return;
  }
  if (q.step==="wiring") {
    check(Number.isInteger(part) && part>=0 && part<6 && part%n===i);
    const tile=c.tiles[part];
    check(tile.version===b.version,"Poloha dílu se změnila. Zkontroluj zapojení.");
    if (op==="rotate") {
      check(value===1 || value===-1);
      tile.turn=(tile.turn+value+4)%4;
    } else {
      check(op==="place" && (value===null || (Number.isInteger(value) && value>=1 && value<=6)));
      check(value===null || !c.tiles.some(t=>t.cell===value),"Pole už někdo obsadil. Vyber jiné.");
      tile.cell=value;
    }
    tile.version++;
    return;
  }
  if (q.step==="cord") {
    check(op==="cut" && cuts.includes(value) && trace(c.tiles).connected);
    check((c.cut ?? "")===b.version,"Zapojení se změnilo. Zkontroluj oba přístroje.");
    c.cut=value;
    return;
  }
  check(false);
}
export function councilView(q,i,n) {
  const c=q.council;
  const archive=["minutes","summon","objection"].includes(q.step);
  const board=["wiring","cord"].includes(q.step);
  return {
    practice:c.practice, ending:c.ending, train:c.train,
    backup:backup(q.valley), water:q.valley.water, metal:q.valley.metal,
    island:!!q.valley.islandProof, separated:separated(c), eligible:eligible(q), lastTrain:lastTrain(q),
    documents:archive ? records.map((text,k)=>c.opened.includes(seals[k]) || k%n===i ? text:null) : undefined,
    opened:archive ? c.opened : undefined, called:archive ? c.called : undefined,
    argument:q.step==="objection" ? c.argument : undefined,
    tiles:board ? c.tiles : undefined, cut:q.step==="cord" ? c.cut : undefined,
    gifts:q.step==="mailReturn" ? q.post.teams.map(t=>t.gift) : undefined,
  };
}
