import test from "node:test";
import assert from "node:assert/strict";
import { shore } from "./app/api/shore.js";
import { verified } from "./app/api/valley.js";
import { dialPairs, amounts, owners, pipes, targets, medicine } from "./app/valley.js";

const plan=[0,2,0,1,1,3];

function party(n=4,trip="valley") {
  const token=i=>(i+2).toString().repeat(48);
  const r={phase:"lobby",offerShore:true,host:token(-1),tvKey:token(-2),
    players:Array.from({length:n},(_,i)=>({name:"P"+i, token:token(i), last:10}))};
  shore(r,{token:r.host,action:"sail",trip},10);
  let id=0;
  const sync=(i=-1)=>shore(r,{action:"sync",token:token(i)},10).shore;
  const cmd=(i,op,value,part)=>({
    token:token(i),action:"shore",op,part,value,step:r.shore.step,
    revision:r.shore.revision,version:r.shore.valley?.versions[part],
    id:String(++id).padStart(24,"0"),
  });
  const send=b=>shore(r,b,10).shore;
  const act=(...args)=>send(cmd(...args));
  function next(expected) {
    for(let i=0;i<n;i++) act(i,"read",true);
    assert.equal(act(-1,"next").step,expected);
  }
  function vote(topic,value,expected) {
    next("vote");
    assert.equal(sync().topic,topic);
    assert.equal(sync().counts,undefined);
    assert.equal(sync().speaker,undefined);
    for(let i=0;i<n;i++) act(i,"ballot",value);
    assert.equal(sync().step,expected);
  }
  function gardens() {
    next("valves");
    const assignment=owners(n);
    const moves=plan.map((to,k)=>cmd(assignment[k],"valve",to,k));
    for (const move of moves.reverse()) send(move);
    assert.ok(sync().solved);
    next("divert");
    assert.throws(()=>act(assignment[4],"valve",3,4));
    act(assignment[3],"valve",2,3);
    next("restore");
    act(assignment[3],"valve",1,3);
    next("ledger");
    const flip=cmd(1,"flip",null,1);
    act(0,"slide",1,0);
    send(flip);
    assert.throws(()=>act(-1,"next"));
    act(2,"slide",2,1);
    assert.ok(sync().valley.islandProof);
    assert.throws(()=>act(0,"flip",null,0));
  }
  function mines() {
    next("rings");
    assert.equal(sync().valley.notes.length,0);
    assert.equal(sync(-2).valley.notes.length,0);
    const ids=r.players.flatMap((_,i)=>sync(i).valley.notes.map(x=>x.label));
    assert.equal(ids.sort().join(""),"ABCDEF");
    const inner=cmd(1,"disc",6,1);
    if(sync().valley.islandProof) {
      assert.equal(sync().valley.discs[0],7);
      assert.throws(()=>act(0,"disc",5,0));
    } else act(0,"disc",7,0);
    assert.throws(()=>act(2,"inspect","7/6"));
    send(inner);
    assert.throws(()=>act(2,"inspect","7/0"));
    act(2,"inspect","7/6");
    assert.equal(sync().valley.stamp,"O2");
    assert.throws(()=>act(3,"disc",2,1));
    next("imprint");
  }
  return {r,sync,cmd,send,act,next,vote,gardens,mines};
}

test("Všech 64 rozvodů a 144 nastavení razidla mají jediné správné řešení",()=>{
  const flows=Array.from({length:64},(_,i)=>pipes.map((p,j)=>p[(i>>j)&1]));
  for(const [target,solution] of [[targets,plan],[medicine,[0,2,0,2,1,3]]]) {
    assert.deepEqual(flows.filter(f=>String(amounts(f))===String(target)),[solution]);
  }
  const rings=Array.from({length:144},(_,k)=>[k%12,Math.floor(k/12)]);
  assert.deepEqual(rings.filter(verified),[[7,6]]);
  assert.equal(dialPairs([0,0])[0],"K1");
  assert.equal(dialPairs([7,6]).join(" "),"O2 L3 V2 V1 K1 L3 O1 K2 V3 O3 L1 K2");
  assert.deepEqual(owners(4),[0,2,1,1,3,0]);
  assert.deepEqual(owners(5),[1,2,0,0,3,4]);
  assert.deepEqual(owners(6),[0,1,2,3,4,5]);
});

for (const n of [4,5,6]) for(const first of ["garden","mine"]) {
  test("Obě návštěvy a čtyři kombinace zásobování • "+n+" • "+first,()=>{
    for(const water of ["well","supply"]) for(const metal of ["bell","melt"]) {
      const {vote,gardens,mines,next,sync,act}=party(n);
      vote("order",first,first);
      for(const location of first==="garden"?["garden","mine"]:["mine","garden"]) {
        if(location==="garden") {
          gardens();
          vote("water",water,"waterResult");
        } else {
          mines();
          vote("metal",metal,"metalResult");
        }
        next(location!==first?"supply":first==="garden"?"mine":"garden");
      }
      const v=sync().valley;
      assert.equal(v.water,water);
      assert.equal(v.metal,metal);
      assert.equal(v.backup,water==="well" || metal==="melt");
      assert.equal(v.first,first);
      assert.equal(v.islandProof,true);
      assert.equal(v.stamp,"O2");
      next("dam");
      assert.throws(()=>act(0,"reconsider"));
      assert.throws(()=>act(0,"ballot","well"));
      assert.throws(()=>act(-1,"next"));
      assert.equal(sync().valley.water,water);
    }
  });
}

test("Vlastník ventilu, konflikt na jednom dílu, obnovení a pauza",()=>{
  const {r,cmd,send,act,vote,next,sync}=party();
  vote("order","garden","garden");
  next("valves");
  assert.throws(()=>act(1,"valve",0,0));
  assert.throws(()=>act(0,"valve",3,0));
  assert.throws(()=>act(-1,"valve",0,0));
  assert.throws(()=>act(-2,"valve",0,0));
  assert.throws(()=>act(0,"read",true));
  const first=cmd(0,"valve",0,0), late=cmd(0,"valve",1,0);
  send(first);
  send(first);
  assert.throws(()=>send(late));
  const pending=cmd(1,"valve",1,3);
  act(-1,"pause",true);
  assert.throws(()=>act(1,"valve",1,3));
  r.shore=JSON.parse(JSON.stringify(r.shore));
  act(-1,"pause",false);
  assert.throws(()=>send(pending));
  assert.deepEqual(sync().valley.flow,[0,null,null,null,null,null]);
});
test("Nové hlasování zruší potvrzení, mění pouze vodu a ponechá tavbu",()=>{
  const {act,cmd,send,next,vote,gardens,mines,sync}=party(5);
  vote("order","mine","mine");
  mines();
  vote("metal","melt","metalResult");
  next("garden");
  gardens();
  vote("water","supply","waterResult");
  next("supply");
  const stale=cmd(-1,"next");
  act(0,"read",true);
  act(1,"reconsider");
  assert.throws(()=>send(stale));
  next("vote");
  assert.throws(()=>act(0,"ballot","bell"));
  assert.equal(sync().topic,"water");
  for(let i=0;i<5;i++) act(i,"ballot",i===4?"skip":"well");
  next("supply");
  assert.equal(sync().valley.water,"well");
  assert.equal(sync().valley.metal,"melt");
  assert.throws(()=>act(2,"reconsider"));
  next("dam");
});
test("Přechod k hrázi bez Pošty zachová doklad řeky a pořadí neurčí remíza",()=>{
  const {r,act,next,sync}=party(4,"short");
  assert.ok(!r.shore.post);
  r.shore.step="end";
  r.shore.decision="hearing";
  r.shore.proof=true;
  next("road");
  next("vote");
  for(let round=0;round<2;round++) {
    for(let i=0;i<4;i++) act(i,"ballot",i%2?"garden":"mine");
    assert.equal(sync().valley.first,undefined);
  }
  for(let i=0;i<4;i++) act(i,"delegate",1);
  assert.throws(()=>act(2,"decide","garden"));
  act(1,"decide","garden");
  assert.equal(sync().step,"garden");
  assert.equal(sync().proof,true);
});
