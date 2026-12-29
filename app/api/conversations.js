import { recordVisit } from "./contest.js";

const scenes=["iva","seal","office","garden","mine","chair","debate","portrait"];

// Keep only the two question flags and one reply per player and scene.
// Changes never touch public readiness, ballots or the shared scene revision.
export function converse(q,i,op,choice) {
  if(!scenes.includes(q.step) || ![0,1].includes(choice) || !["ask","reply"].includes(op))
    throw Error("Tahle otázka sem nepatří.");
  if(q.read.includes(i)) throw Error("Nejdřív zruš své potvrzení.");
  const old=q.talk?.[i]?.[q.step];
  if(old?.reply!=null || (op==="reply" && !old) ||
    (op==="ask" && (old?.asked & (1<<choice)))) throw Error("Rozhovor se mezitím změnil.");
  if(op==="ask" && !old) recordVisit(q,i);
  q.talk??={};
  q.talk[i]??={};
  q.talk[i][q.step]=op==="reply" ? {...old,reply:choice} : {asked:(old?.asked??0)|(1<<choice)};
}

export function conversationView(q,i) {
  if(i<0) return;
  const mine=q.talk?.[i];
  if(["table","credits"].includes(q.step)) {
    if(mine) return Object.fromEntries(Object.entries(mine).map(([k,v])=>[k,{...v}]));
  } else if(mine?.[q.step]) return {[q.step]:{...mine[q.step]}};
}

// A later scene may revisit exactly one earlier exchange. No new points or
// shared flags. A reply is optional, and the original note still works alone.
const returns={
  end:"iva", road:"seal", delivered:"office", dam:"garden", hall:"mine",
  homecoming:"chair", verdictResult:"debate", sleeve:"portrait",
};

export function reunionView(q,i) {
  if(i<0) return;
  const from=returns[q.step], entry=q.talk?.[i]?.[from];
  if(entry?.reply==null) return;
  return {from,reply:entry.reply,follow:entry.follow};
}

export function followUp(q,i,choice) {
  const prior=reunionView(q,i);
  if(!prior || prior.follow!=null || ![0,1].includes(choice))
    throw Error("Tento rozhovor už nelze změnit.");
  if(q.read.includes(i)) throw Error("Nejdřív zruš své potvrzení.");
  q.talk[i][prior.from].follow=choice;
}
