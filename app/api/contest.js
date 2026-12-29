import { randomInt } from "node:crypto";
import { shuffle } from "./edition.js";

export const finishSteps=["exam","tiebreak","awards"];
const questions=[
  ["Dolož Ivinu cestu od jízdenky přes poukaz až k uzavřené žádosti.",["Lístek 41","Poukaz 81","Žádost 63","Poukaz 18"]],
  ["Sleduj vodu při druhé zkoušce. Odkud šla, přes který ventil a kam?",["Sady","Ventil D","Lékárna","Ventil F"]],
  ["Spoj Jonův hlas s platným souhlasem. Nejdřív rok, potom událost a doba.",["Rok 7","Povodeň","Jedna noc","Rok 28"]],
  ["Obnov první čtyři destičky zvonku zleva doprava.",["Vlna","Klíč","Měsíc","List","Zvon"]],
  ["Projdi od zdroje k pumpě po vypnutí zvonu. Začni polem u zdroje.",["Pole 6","Pole 5","Pole 2","Pole 3","Pole 4"]],
  ["Která čtyři pole spojí zvon se zdrojem? Začni u zvonu a vrať dočasně vyjmutý spoj.",["Pole 1","Pole 4","Pole 5","Pole 6","Pole 2"]],
];
const stages={
  end:[0], waterResult:[1], ruling:[2], exam:[3,4], tiebreak:[5],
};
const handoffs={bell:0,forms:1,rings:2};
const discovery={garden:0,mine:1};
const ids=[0,1,2];
function requireMove(ok,msg="Tohle teď nelze odevzdat.") {
  if (!ok) throw Error(msg);
}
export function createContest(r) {
  const members=r.players.map(p=>({
    eligible:!r.family || r.family.profiles.some(x=>x.id===p.familyProfileId && x.eligible),
    answers:{}, shared:[], visits:[],
    orders:questions.map(([,items])=>shuffle(items.map((_,k)=>k))),
  }));
  requireMove(members.filter(m=>m.eligible).length>=2,"Pro soutěž jsou potřeba aspoň dva soutěžící.");
  return {members,gifts:[...(r.family?.gifts??[])],finalists:null,winner:null,claim:null};
}
function allowed(q,i) {
  const c=q.contest;
  if (!c?.members[i]?.eligible) return [];
  if (q.step==="tiebreak" && !c.finalists.includes(i)) return [];
  return stages[q.step]??[];
}
function correct(m,k) {
  const order=m.answers[k];
  return Array.isArray(order) && order.every((v,pos)=>m.orders[k][v]===pos);
}
function tally(m) {
  const points=[ids.filter(k=>correct(m,k)).length,m.shared.length,m.visits.length,
    [3,4].filter(k=>correct(m,k)).length].map(v=>10*v);
  return {points,total:points.reduce((a,b)=>a+b,0)};
}
function available(q) {
  return q.step==="debate"?ids:handoffs[q.step]===undefined?[]:[handoffs[q.step]];
}
export function finishReady(q) {
  const c=q.contest;
  if (q.step==="awards") return !c.gifts.length || c.claim!=null;
  return c.members.every((m,i)=>allowed(q,i).every(k=>Object.hasOwn(m.answers,k)));
}
export function finishNext(q) {
  const c=q.contest;
  if (q.step==="awards") return "credits";
  requireMove(c.winner===null);
  if (q.step==="exam") {
    const scores=c.members.map(m=>m.eligible?tally(m).total:-1);
    const top=Math.max(...scores);
    c.finalists=scores.flatMap((s,i)=>s===top?[i]:[]);
    if (c.finalists.length>1) return "tiebreak";
  }
  const leaders=c.finalists.filter(i=>correct(c.members[i],5));
  const pool=leaders.length?leaders:c.finalists;
  c.draw=pool.length>1;
  c.winner=pool[c.draw?randomInt(pool.length):0];
  return "awards";
}
// Both the old discovery button and the first question use the same award.
export function recordVisit(q,i) {
  const m=q.contest?.members[i], k=discovery[q.step];
  if(!m?.eligible || k===undefined || m.visits.includes(k)) return false;
  m.visits.push(k);
  return true;
}
export function contestMove(q,b,i) {
  const c=q.contest,m=c?.members[i];
  requireMove(m?.eligible);
  const {op,value,part}=b;
  if (op==="share") {
    requireMove(available(q).includes(value) && !m.shared.includes(value));
    m.shared.push(value);
  } else if (op==="discover") {
    requireMove(recordVisit(q,i));
  } else if (op==="submit") {
    requireMove(allowed(q,i).includes(part) && !Object.hasOwn(m.answers,part));
    const order=m.orders[part];
    requireMove(value===null || (Array.isArray(value) && value.length===order.length-1 &&
      new Set(value).size===value.length && value.every(v=>Number.isInteger(v) && v>=0 && v<order.length)));
    m.answers[part]=value;
  } else {
    requireMove(op==="claim" && q.step==="awards" && i===c.winner && c.claim===null &&
      Number.isInteger(value) && value>=0 && value<c.gifts.length);
    c.claim=value;
  }
}
export function contestView(q,i,decks) {
  const c=q.contest;
  if (!c) return;
  const m=c.members[i], n=c.members.length, reveal=c.winner!=null;
  const relay=available(q).map(k=>{
    const clue=j=>decks[k][k===1?(j+n-1)%n:j];
    return {k, own:m?.eligible && !m.shared.includes(k)?clue(i):undefined,
      shared:c.members.flatMap((a,j)=>a.shared.includes(k)?[clue(j)]:[])};
  });
  const quizzes=allowed(q,i).map(k=>({
    k,prompt:questions[k][0],options:m.orders[k].map(pos=>questions[k][1][pos]),
    submitted:Object.hasOwn(m.answers,k),
  }));
  return {
    eligible:c.members.map(x=>x.eligible), count:c.gifts.length, relay, quizzes,
    visited:m?.eligible && m.visits.includes(discovery[q.step]),
    outstanding:finishSteps.includes(q.step)?c.members.filter((x,j)=>allowed(q,j).some(k=>!Object.hasOwn(x.answers,k))).length:undefined,
    finalists:c.finalists??undefined, winner:c.winner??undefined, draw:c.draw,
    scores:reveal?c.members.map(x=>x.eligible?tally(x):null):undefined,
    options:q.step==="awards" && c.winner===i && c.claim===null?c.gifts:undefined,
    gift:c.claim!=null?c.gifts[c.claim]:undefined,
  };
}
