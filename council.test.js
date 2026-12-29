import test from "node:test";
import assert from "node:assert/strict";
import { shore } from "./app/api/shore.js";
import { trace } from "./app/council.js";

const cells=[1,3,2,5,6,4], turns=[0,1,0,0,0,1];
function room(n=4,dry=false) {
  const token=i=>(i+2).toString().repeat(48);
  const r={host:token(-1),tvKey:token(-2),offerShore:true,phase:"lobby",
    players:Array.from({length:n},(_,i)=>({name:"P"+i,token:token(i),last:100}))};
  const run=b=>shore(r,b,100);
  run({action:"sail",token:r.host,trip:dry?"councilDry":"council"});
  const q=r.shore,c=q.council;
  let id=0;
  const view=(i=-1)=>run({action:"sync",token:token(i)}).shore;
  const cmd=(i,op,value,part)=>({
    action:"shore",step:q.step,revision:q.revision,token:token(i),op,value,part,
    id:String(++id).padStart(24,"0"),
    version:q.step==="wiring"?q.council.tiles[part]?.version:q.step==="objection"?q.council.argument.join(""):q.council?.cut??"",
  });
  const act=(...args)=>run(cmd(...args));
  function next(step) {
    r.players.forEach((_,i)=>act(i,"read",true));
    act(-1,"next");
    assert.equal(q.step,step);
  }
  function vote(list) {
    assert.equal(q.step,"vote");
    r.players.forEach((_,i)=>act(i,"ballot",list[i%list.length]));
  }
  function toMachine(){
    next("minutes");
    for(const key of "ABD") act("ABCDEF".indexOf(key)%n,"present",key);
    next("summon");
    for(const key of "FEC"){
      act(1,"call",key);
      act("ABCDEF".indexOf(key)%n,"present",key);
    }
    next("objection");
    for(const key of "FCE") act(0,"cite",key);
    next("ruling");
    next("chair");
    next("wiring");
  }
  function toVerdict(){
    toMachine();
    cells.forEach((cell,k)=>{
      if(turns[k]) act(k%n,"rotate",1,k);
      act(k%n,"place",cell,k);
    });
    next("cord");
    act(3,"cut","4/5");
    next("debate");
    next("vote");
  }
  return {r,q,c,view,cmd,run,act,next,vote,toMachine,toVerdict};
}

test("Listiny vlastní jen držitelé, hostitel ani TV je nemohou předložit",()=>{
  const {act,view,cmd,run,next}=room();
  assert.throws(()=>act(-1,"next"));
  next("minutes");
  for (const i of [-2,-1]) {
    assert.ok(view(i).council.documents.every(t=>!t));
    assert.throws(()=>act(i,"present","A"));
  }
  assert.equal(view(0).council.documents.filter(Boolean).length,2);
  assert.throws(()=>act(1,"present","A"));
  assert.throws(()=>act(2,"present","C"));
  const request=cmd(0,"present","A");
  run(request); run(request);
  assert.deepEqual(view(-2).council.opened,["A"]);
  assert.match(view(2).council.documents[0],/šest podpisů/);
  act(1,"present","B"); act(3,"present","D");
  next("summon");
  assert.throws(()=>act(1,"present","F"));
  act(0,"call","C");
  assert.throws(()=>act(2,"call","E"));
  assert.throws(()=>act(1,"present","F"));
  act(2,"present","C");
  act(1,"call","E"); act(0,"present","E");
  act(2,"call","F"); act(1,"present","F");
  next("objection");
  const stale=cmd(2,"cite","E");
  act(0,"cite","B");
  assert.throws(()=>run(stale),/změnila/);
  assert.throws(()=>act(3,"cite","D"));
  for (const key of "CE") act(2,"cite",key);
  assert.equal(view().solved,false);
  assert.throws(()=>act(0,"read",true));
  for (const key of "BCEFCE") act(1,"cite",key);
  assert.equal(view().solved,true);
  assert.throws(()=>act(2,"cite","F"));
});

test("Strojovna chrání vlastnictví, souběžné tahy i hráče po návratu z pauzy",()=>{
  const {act,cmd,run,toMachine,view}=room(5);
  toMachine();
  const stale=cmd(0,"place",1,0), other=cmd(1,"place",2,1);
  assert.throws(()=>act(0,"place",3,1));
  assert.throws(()=>act(0,"place",0,0));
  assert.throws(()=>act(0,"rotate",2,0));
  act(0,"rotate",1,0);
  assert.throws(()=>run(stale),/změnila/);
  run(other);
  assert.throws(()=>act(0,"place",2,0),/obsadil/);
  act(0,"place",5,5);
  act(0,"place",null,5);
  const paused=cmd(1,"place",4,1);
  act(-1,"pause",true);
  assert.throws(()=>act(0,"place",1,0));
  act(-1,"pause",false);
  assert.throws(()=>run(paused));
  assert.equal(view(-2).council.tiles[1].cell,2);
});

test("Proud musí dojít ke správným svorkám, proud ve všech polích sám nestačí",()=>{
  const board=cells.map((cell,k)=>({cell,turn:turns[k]}));
  const live=trace(board);
  assert.equal(live.connected,true);
  assert.deepEqual(live.faults,[]);
  for(const [cut,bell,pump] of [["5/6",false,false],["2/5",true,false],["4/5",false,true]]) {
    const status=trace(board,cut);
    assert.deepEqual([status.bell,status.pump],[bell,pump]);
  }
  board[0].turn=3;
  const broken=trace(board);
  assert.equal(broken.connected,false);
  assert.ok(broken.faults.length);
});

test("Třístranná remíza, užší volba a jednomyslné předání hlasu",()=>{
  const {act,vote,view,toVerdict,q}=room(6);
  toVerdict();
  vote(["skip"]);
  assert.equal(q.ties,0);
  vote(["A","B","C"]);
  assert.deepEqual(view().candidates,["A","B","C"]);
  vote(["B","C","skip"]);
  assert.deepEqual(view().candidates,["B","C"]);
  assert.throws(()=>act(3,"ballot","A"));
  for(let i=0;i<6;i++) act(i,"delegate",1);
  assert.equal(q.step,"speaker");
  assert.throws(()=>act(1,"decide","A"));
  assert.throws(()=>act(2,"decide","B"));
  act(1,"decide","C");
  assert.equal(view(-2).council.ending,"C");
});

test("Soukromí lístků a výhra nejvyšším počtem hlasů",()=>{
  const {act,view,toVerdict}=room(4);
  toVerdict();
  act(0,"ballot","C");
  assert.equal(view(0).ballot,"C");
  for(const i of [-2,-1,1]) {
    assert.equal(view(i).ballot,undefined);
    assert.equal(view(i).counts,undefined);
  }
  assert.throws(()=>act(0,"ballot","B"));
  act(1,"ballot","A");act(2,"ballot","B");act(3,"ballot","C");
  assert.equal(view().council.ending,"C");
  assert.deepEqual(view().counts,{A:1,B:1,C:2,skip:0});
});

for(const [n,dry,ending,train] of [
  [4,false,"C"],[5,false,"B"],[6,true,"A"],[4,true,"B","delta"],[6,true,"B","hills"],
]) test("Konec "+ending+" · "+n+" hráčů · "+(train || "bez vlaku"),()=>{
  const {q,act,vote,view,next,toVerdict,run,r}=room(n,dry);
  toVerdict();
  if(dry){
    run({action:"sail",trip:"council",token:r.host});
    assert.deepEqual(view().candidates,["A","B"]);
    assert.throws(()=>act(0,"ballot","C"));
  }
  vote([ending]);
  assert.equal(q.step,"verdictResult");
  assert.equal(view().council.lastTrain,!!train);
  if(train){
    next("vote");
    assert.equal(q.topic,"train");
    assert.equal(view().counts,undefined);
    assert.throws(()=>act(1,"ballot","A"));
    vote([train]);
    assert.equal(q.step,"trainResult");
  }
  next("homecoming"); next("table"); next("credits");
  assert.equal(view().council.ending,ending);
  assert.equal(view(-2).council.train,train);
  assert.throws(()=>act(0,"read",true));
  assert.throws(()=>act(-1,"next"));
});

test("Výprava uložená na hrázi pokračuje se skutečnými zásilkami a zálohou z tavby",()=>{
  const {q,view,next,toVerdict,vote}=room(4);
  delete q.council;
  Object.assign(q,{
    step:"dam", decision:"hearing", delivery:"window",
    valley:{departed:true,water:"supply",metal:"melt",islandProof:true,stamp:"K2"},
    post:{teams:[{gift:1},{gift:0},{gift:1}]},
  });
  assert.equal(view().solved,true);
  next("hall");
  assert.equal(view().council.practice,false);
  toVerdict();
  assert.ok(view().candidates.includes("C"));
  vote(["C"]);
  next("homecoming");
  assert.equal(view().decision,"hearing");
  assert.equal(view().council.metal,"melt");
  next("mailReturn");
  assert.equal(view(-2).delivery,"window");
  assert.deepEqual(view(-2).council.gifts,[1,0,1]);
  next("table");
  next("credits");
});

test("Zkouška spojů nepustí dál bez pumpy a odmítne opožděné přepnutí",()=>{
  const {act,view,cmd,run,toMachine,next}=room();
  toMachine();
  cells.forEach((v,k)=>{
    if(turns[k]) act(k%4,"rotate",1,k);
    act(k%4,"place",v,k);
  });
  assert.throws(()=>act(1,"rotate",1,1));
  next("cord");
  const pending=cmd(2,"cut","4/5");
  assert.throws(()=>act(0,"cut","1/2"));
  act(0,"cut","5/6");
  assert.throws(()=>run(pending),/změnilo/);
  assert.throws(()=>act(1,"read",true));
  act(0,"cut","2/5");
  assert.equal(view().solved,false);
  act(1,"cut","4/5");
  assert.equal(view().solved,true);
  assert.throws(()=>act(0,"cut","5/6"));
});

test("Chybí-li kterýkoli doklad nebo zkouška, server nepřijme rozdělení",()=>{
  for (const missing of ["proof","islandProof","cut"]) {
    const {q,act,view,toVerdict}=room();
    toVerdict();
    if (missing==="proof") q.proof=false;
    if (missing==="islandProof") q.valley.islandProof=false;
    if (missing==="cut") q.council.cut=null;
    assert.deepEqual(view().candidates,["A","B"]);
    assert.throws(()=>act(0,"ballot","C"));
  }
});
