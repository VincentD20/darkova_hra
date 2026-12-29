import test from "node:test";
import assert from "node:assert/strict";
import { shore } from "./app/api/shore.js";
import { createCouncil } from "./app/api/council.js";

function journey(n=4,trip="album",contest=false,album=true,family) {
  const token=i=>(i+2).toString().repeat(48);
  const r={host:token(-1),tvKey:token(-2),offerShore:true,phase:"lobby",family,
    players:Array.from({length:n},(_,i)=>({name:"P"+i,token:token(i),last:100,familyProfileId:i}))};
  const run=b=>shore(r,b,100).shore;
  run({action:"sail",token:r.host,trip,contest,album});
  const q=r.shore;
  let id=0;
  const view=(i=-1)=>run({action:"sync",token:token(i)});
  const cmd=(i,op,value,part)=>({
    action:"shore",step:q.step,revision:q.revision,token:token(i),op,value,part,
    id:String(++id).padStart(24,"0"),
    version:q.step==="photo"?q.album.pieces[part]?.version:q.album?.votes[i],
  });
  const act=(...args)=>run(cmd(...args));
  function next(step) {
    r.players.forEach((_,i)=>act(i,"read",true));
    act(-1,"next");
    assert.equal(q.step,step);
  }
  const answer=(i,k)=>q.contest.members[i].orders[k].slice(1).map((_,index)=>q.contest.members[i].orders[k].indexOf(index));
  return {r,q,run,view,cmd,act,next,answer};
}
for(const n of [4,5,6]) test("Album · "+n+" držitelů, oprava, shoda a oba návrhy",()=>{
  const {q,run,view,cmd,act,next}=journey(n);
  next("photo");
  for(const i of [-2,-1]) {
    assert.ok(view(i).album.pieces.every(p=>p===null));
    assert.throws(()=>act(i,"mount",0,0));
  }
  const count=Array.from({length:n},(_,i)=>view(i).album.pieces.filter(Boolean).length);
  assert.equal(count.reduce((a,b)=>a+b),6);
  assert.ok(count.every(k=>k>=1));
  assert.throws(()=>act(1,"mount",0,0));
  for (const slot of [6,-1,"0",.5]) assert.throws(()=>act(0,"mount",slot,0));
  const pending=cmd(0,"mount",1,0);
  act(0,"mount",0,0);
  assert.throws(()=>run(pending),/už je jinde/);
  assert.throws(()=>act(1,"mount",0,1),/položil/);
  act(0,"mount",null,0);
  assert.equal(view(-2).album.pieces[0],null);
  const fill=q.album.pieces.map((p,id)=>cmd(id%n,"mount",p.image,id));
  fill.reverse().forEach(b=>run(b));
  assert.ok(view().solved);
  assert.throws(()=>act(0,"mount",null,0));
  next("reflection");
  for (const point of [[.2,.3],[.7,2],[".7",.2],null]) assert.throws(()=>act(2,"detail",point));
  act(0,"detail",[.92,.36]);
  next("develop");
  const proposals=Array.from({length:n},(_,i)=>cmd(i,"propose",i?"window":"bulb"));
  proposals.forEach(b=>run(b));
  assert.equal(view().album.mine,undefined);
  assert.deepEqual(view().album.totals,[n-1,1]);
  assert.throws(()=>act(2,"read",true));
  act(0,"propose","window");
  act(1,"read",true);
  const old=cmd(3,"read",true);
  act(0,"propose","bulb");
  assert.deepEqual(q.read,[]);
  for(let i=1;i<n;i++) act(i,"propose","bulb");
  assert.throws(()=>run(old));
  next("portrait");
  assert.equal(view().album.print,"bulb");
  assert.throws(()=>act(1,"propose","window"));
  next("sleeve");next("homecoming");next("table");next("credits");
  assert.equal(view().council.ending,"C");
  assert.equal(view().contest,undefined);
});

test("Album přichází po obou variantách Sněmovny i po vlaku, Pošta je nezávislá",()=>{
  for(const withMail of [true,false]) for(const album of [true,false]) {
    const {q,view,next,act}=journey(4,withMail?"campaign":"short",false,album);
    q.step=withMail?"delivered":"end";
    q.decision="ferry";
    q.proof=true;
    q.delivery=withMail?"bag":undefined;
    if(album) next("scraps");
    next("road");
    q.council=createCouncil();
    q.council.ending="B";
    q.valley.metal="bell";
    q.valley.water="supply";
    q.step="verdictResult";
    next("vote");
    assert.equal(q.topic,"train");
    for(let i=0;i<4;i++) act(i,"ballot","delta");
    assert.equal(view().step,"trainResult");
    next(album?"studio":"homecoming");
    assert.equal(view().council.train,"delta");
    assert.equal(view().council.ending,"B");
  }
});

test("Soukromá karta se ukáže pouze svému hráči. Odmítnutí nevytvoří falešný závěr",()=>{
  const {q,act,view}=journey(6,"campaign");
  q.valley.original=[0,2,0,1,1,3];
  assert.equal(new Set(q.personal.map(p=>p.id)).size,6);
  assert.throws(()=>act(1,"task",0));
  for(const [i,p] of q.personal.entries()){
    q.step=["echo","seal","restore","imprint","ruling","chair"][p.id];
    const own=view(i).personal;
    assert.equal(own.options.length,2);
    assert.equal(view((i+1)%6).personal,undefined);
    assert.equal(view(-2).personal,undefined);
    assert.equal(view(-1).personal,undefined);
    assert.throws(()=>act(i,"task",2));
    act(i,"task",i%3-1);
    assert.throws(()=>act(i,"task",0));
  }
  q.step="table";
  for(let i=0;i<6;i++) assert.equal(!!view(i).personal.ending,i%3!==0);
  assert.equal(view(-2).personal,undefined);
});

function family(){
  return {profiles:[0,1,2,3].map(id=>({id,eligible:id!==3})),gifts:["Společný výlet","Kniha"]};
}
test("D10 · 100 bodů, soukromí, žádné dvojí body ani dvojí výhra",()=>{
  const pack=family();
  pack.dedication="Rodinné věnování";
  const {q,view,run,act,cmd,next,answer}=journey(4,"short",true,false,pack);
  pack.gifts[0]="Pozdější změna";
  pack.profiles[3].eligible=true;
  assert.equal(view(3).contest.eligible[3],false);
  for(const [k,step] of ["bell","forms","rings"].entries()) {
    q.step=step;
    const clue=view(0).contest.relay[0].own;
    assert.ok(clue);
    assert.equal(view(-2).contest.relay[0].own,undefined);
    assert.throws(()=>act(3,"share",k));
    const b=cmd(0,"share",k);
    run(b);run(b);
    assert.deepEqual(view(-2).contest.relay[0].shared,[clue]);
    assert.throws(()=>act(0,"share",k));
  }
  for(const step of ["garden","mine"]){
    q.step=step;
    act(0,"discover");
    assert.throws(()=>act(0,"discover"));
    assert.equal(view(1).contest.visited,false);
  }
  for(const [k,step] of ["end","waterResult","ruling"].entries()){
    q.step=step;
    assert.throws(()=>act(0,"submit",[0,0,1],k));
    assert.throws(()=>act(0,"submit",answer(0,k),k+1));
    act(0,"submit",answer(0,k),k);
    assert.throws(()=>act(0,"submit",answer(0,k),k));
    assert.equal(view(1).contest.quizzes[0].submitted,false);
    assert.equal(view(-2).contest.scores,undefined);
  }
  q.step="debate";
  assert.throws(()=>act(0,"share",0));
  act(1,"share",0);
  q.step="table";
  next("exam");
  assert.throws(()=>act(0,"read",true));
  assert.throws(()=>act(3,"submit",null,3));
  for(const i of [0,1,2]) for(const k of [3,4]) act(i,"submit",i===0?answer(i,k):null,k);
  next("awards");
  assert.deepEqual(view().contest.scores.map(s=>s?.total),[100,10,0,undefined]);
  assert.equal(view().contest.winner,0);
  assert.equal(view(-2).dedication,undefined);
  assert.equal(view().solved,false);
  assert.equal(view(0).contest.options[0],"Společný výlet");
  for(const i of [-2,-1,1,2,3]){
    assert.equal(view(i).contest.options,undefined);
    assert.throws(()=>act(i,"claim",0));
  }
  assert.throws(()=>act(0,"claim",2));
  const claim=cmd(0,"claim",1);
  run(claim);run(claim);
  assert.throws(()=>act(0,"claim",0));
  assert.equal(view(-2).contest.gift,"Kniha");
  next("credits");
  assert.equal(view().contest.gift,"Kniha");
  assert.equal(view(-2).dedication,"Rodinné věnování");
});

for(const draw of [false,true]) test("Rozstřel pouze mezi nejlepšími · los "+draw,()=>{
  const {q,r,view,act,cmd,run,next,answer}=journey(4,"campaign",true);
  q.step="exam";
  for(let i=0;i<4;i++){
    act(i,"submit",i===3?null:answer(i,3),3);
    act(i,"submit",null,4);
  }
  next("tiebreak");
  assert.deepEqual(view().contest.finalists,[0,1,2]);
  assert.throws(()=>act(3,"submit",answer(3,5),5));
  act(0,"submit",answer(0,5),5);
  act(1,"submit",draw?answer(1,5):null,5);
  act(2,"submit",null,5);
  for(let i=0;i<4;i++) act(i,"read",true);
  const b=cmd(-1,"next");
  const winner=run(b).contest.winner;
  assert.ok(winner===0 || (draw && winner===1));
  assert.equal(view().contest.draw,draw);
  r.shore=JSON.parse(JSON.stringify(q));
  assert.equal(run(b).contest.winner,winner);
  assert.equal(view(-2).contest.winner,winner);
  assert.ok(view().solved);
});
test("Soutěž nelze vnutit zkoušce, rozehrané hře ani jedinému způsobilému hráči",()=>{
  assert.throws(()=>journey(4,"album",true));
  const pack=family();
  pack.profiles.forEach(p=>p.eligible=p.id===0);
  assert.throws(()=>journey(4,"short",true,true,pack));
  const {r,run,view}=journey(4,"short",false,false);
  run({action:"sail",token:r.host,trip:"campaign",contest:true,album:true});
  assert.equal(view().contest,undefined);
  assert.equal(view().album,undefined);
});
