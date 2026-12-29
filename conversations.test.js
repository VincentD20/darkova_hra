import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { shore } from "./app/api/shore.js";
import { converse, conversationView, followUp, reunionView } from "./app/api/conversations.js";
import { createContest } from "./app/api/contest.js";
import { voices, conversation, afterword } from "./app/voices.js";
import { reunion } from "./app/reunions.js";
import { finalShots, sleeveLine } from "./app/farewell.js";

function port(){
  const token=i=>(i+2).toString().repeat(48);
  const r={host:token(-1),tvKey:token(-2),offerShore:true,phase:"lobby",
    players:Array.from({length:4},(_,i)=>({name:"P"+i,token:token(i),last:100}))};
  const run=b=>shore(r,b,100);
  run({action:"sail",token:r.host,trip:"campaign",contest:true,album:true});
  const q=r.shore;
  let id=0;
  const view=(i=-1)=>run({action:"sync",token:token(i)});
  const cmd=(i,op,value)=>({action:"shore",step:q.step,revision:q.revision,token:token(i),
    op,value,id:String(++id).padStart(24,"0")});
  const act=(...args)=>run(cmd(...args));
  function next() {
    r.players.forEach((_,i)=>act(i,"read",true));
    act(-1,"next");
  }
  return {r,q,act,cmd,run,next,view};
}
test("Soukromý rozhovor nic nemění na TV, u hostitele ani u ostatních",()=>{
  const {q,act,cmd,run,next,view}=port();
  assert.throws(()=>act(0,"ask",0));
  while(q.step!=="iva") next();
  for(const i of [-1,-2]) assert.throws(()=>act(i,"ask",0));
  assert.throws(()=>act(0,"reply",0));
  for (const v of ["0",true,-1,null,{},2]) assert.throws(()=>act(0,"ask",v));
  act(2,"read",true);
  assert.throws(()=>act(2,"ask",0));
  const others=[-1,-2,1,2,3], before=others.map(i=>view(i));
  const first=cmd(0,"ask",0);
  run(first);run(first);
  assert.equal(view(0).shore.talk.iva.asked,1);
  assert.throws(()=>act(0,"ask",0));
  act(0,"ask",1);
  act(0,"reply",0);
  assert.throws(()=>act(0,"reply",1));
  assert.throws(()=>act(0,"ask",1));
  assert.deepEqual(view(0).shore.talk,{iva:{asked:3,reply:0}});
  assert.deepEqual(others.map(i=>view(i)),before);
  const stale=cmd(1,"ask",0);
  next();
  assert.equal(view(0).shore.talk,undefined);
  assert.throws(()=>run(stale));
});
test("Pauza odmítne rozpracovaný dotaz, potvrzené otázky uchová",()=>{
  const {q,act,run,cmd,next,view}=port();
  while(q.step!=="iva") next();
  act(0,"ask",1);
  const pending=cmd(0,"reply",1);
  act(-1,"pause",true);
  assert.throws(()=>act(0,"reply",1));
  act(-1,"pause",false);
  assert.throws(()=>run(pending));
  assert.deepEqual(view(0).shore.talk,{iva:{asked:2}});
  act(0,"reply",0);
  assert.equal(view(0).shore.talk.iva.reply,0);
});
test("Dvě otázky na jednu svědkyni nesmějí zdvojnásobit odměnu",()=>{
  const q={contest:createContest({players:[{}, {}, {}, {}]}),read:[]};
  const [a,b]=q.contest.members;
  b.eligible=false;
  for(const step of Object.keys(voices)) {
    q.step=step;
    for(const i of [0,1]) {
      converse(q,i,"ask",1);
      converse(q,i,"ask",0);
      converse(q,i,"reply",i);
      assert.deepEqual(conversationView(q,i),{[step]:{asked:3,reply:i}});
    }
  }
  assert.deepEqual(a.visits,[0,1]);
  assert.deepEqual(b.visits,[]);
  for(const step of ["table","credits"]) {
    q.step=step;
    assert.equal(conversationView(q,2),undefined);
    assert.equal(conversationView(q,-1),undefined);
    assert.equal(Object.keys(conversationView(q,1)).length,8);
    assert.equal(conversationView(q,0).office.reply,0);
    assert.equal(conversationView(q,1).office.reply,1);
  }
  q.step="exam";
  assert.equal(conversationView(q,0),undefined);
});
test("V obou verzích Alba mají všichni vlastní portrét a dva dotazy",()=>{
  for(const step of Object.keys(voices)){
    const file=readFileSync(new URL("./public/shore/faces/"+step+".svg",import.meta.url),"utf8");
    assert.ok(file.startsWith("<svg"));
    for(const album of [true,false]){
      const {ask,say}=conversation(step,album);
      assert.equal(ask.length,2);
      assert.equal(say.length,2);
      for(const pair of [...ask,...say]) assert.ok(pair.length===2 && pair.every(s=>s.length>0));
    }
  }
  assert.match(conversation("mine",true).ask[0][1],/spoušť/);
  assert.doesNotMatch(conversation("mine",false).ask.flat().join(" "),/spoušť/);
  assert.equal(conversation("bell"),undefined);
});
test("Vzkazy odpovídají rozhodnutí a neprozradí konec před večeří",()=>{
  for(const ending of ["A","B","C"]) {
    for(const train of ending==="B"?[null,"hills","delta"]:[null]){
      for(const decision of ["ferry","hearing"]) {
        for(const print of ["window","bulb"]){
          const q={step:"table",decision,council:{ending,train,metal:train?"bell":"melt"},delivery:"window",album:{print}};
          for(const who of Object.keys(voices)){
            assert.equal(afterword(q,who,null),undefined);
            assert.equal(afterword({...q,step:"chair"},who,1),undefined);
            const first=afterword(q,who,0),second=afterword(q,who,1);
            assert.ok(first && second && first!==second);
            assert.doesNotMatch(first+second,/undefined|null/);
          }
          if(train==="hills") assert.match(afterword(q,"mine",1),/Nová klika/);
          if(train==="delta") assert.doesNotMatch(afterword(q,"mine",1),/Nová klika/);
        }
      }
    }
  }
});
test("Šest zakončení fotografie a tři ilustrované osudy Miry",()=>{
  const lines=Object.keys(finalShots).flatMap(end=>["window","bulb"].map(print=>sleeveLine(end,print)));
  assert.equal(new Set(lines).size,6);
  assert.match(sleeveLine("A","bulb"),/všechny tři/);
  assert.match(sleeveLine("A","window"),/dvě tváře/);
  const shots=Object.values(finalShots);
  assert.equal(new Set(shots.map(s=>s.art)).size,3);
  for(const shot of shots){
    assert.ok(shot.line.includes("Mira"));
    const art=readFileSync(new URL("./public/shore/luma/"+shot.art+".svg",import.meta.url),"utf8");
    assert.doesNotMatch(art,/undefined|NaN/);
  }
});

test("Navázání patří jen hráči, který se s postavou rozloučil. Nikomu nemění hlas ani skóre.",()=>{
  const {q,act,run,cmd,next,view}=port();
  while(q.step!=="iva") next();
  act(0,"ask",0);
  act(0,"reply",0);
  act(1,"ask",1);
  act(1,"reply",1);
  act(2,"ask",1);
  assert.throws(()=>act(0,"follow",1));
  Object.assign(q,{step:"end",decision:"hearing",proof:true});
  assert.equal(view(0).shore.reunion.reply,0);
  assert.equal(view(1).shore.reunion.reply,1);
  for(const i of [-2,-1,2,3]){
    assert.equal(view(i).shore.reunion,undefined);
    assert.throws(()=>act(i,"follow",1));
  }
  for(const value of ["0",true,2,-1,null,[]]) assert.throws(()=>act(0,"follow",value));
  act(0,"read",true);
  assert.throws(()=>act(0,"follow",0));
  act(0,"read",false);
  const old=cmd(0,"follow",1);
  act(-1,"pause",true);
  assert.throws(()=>act(0,"follow",0));
  act(-1,"pause",false);
  assert.throws(()=>run(old));
  const others=()=>[-2,-1,1,2,3].map(i=>view(i));
  const before=others(), contest=structuredClone(q.contest);
  const first=cmd(0,"follow",0);
  run(first);run(first);
  assert.throws(()=>act(0,"follow",1));
  assert.deepEqual(others(),before);
  assert.equal(view(0).shore.reunion.follow,0);
  assert.equal(view(1).shore.reunion.follow,undefined);
  assert.deepEqual(q.contest,contest);
  const late=cmd(1,"follow",0);
  next();
  assert.throws(()=>run(late));
  assert.equal(view(0).shore.reunion,undefined);
});

test("Každé ze osmi setkání má dvě návaznosti a dvě osobní odpovědi v archivu",()=>{
  const steps={iva:"end",seal:"road",office:"delivered",garden:"dam",mine:"hall",
    chair:"homecoming",debate:"verdictResult",portrait:"sleeve"};
  assert.deepEqual(Object.keys(steps),Object.keys(voices));
  for(const [from,step] of Object.entries(steps)) {
    for(const choice of [0,1]) {
      const q={step:from,read:[],decision:choice?"ferry":"hearing",delivery:choice?"bag":"window",
        valley:{water:choice?"supply":"well",metal:choice?"melt":"bell"},album:{print:choice?"window":"bulb"}};
      converse(q,0,"ask",0);
      converse(q,0,"reply",choice);
      q.step=step;
      assert.equal(reunionView(q,0).from,from);
      assert.equal(reunionView(q,1),undefined);
      if(["homecoming","verdictResult","sleeve","hall"].includes(step)) q.council={...q.valley,ending:"B"};
      const exchange=reunion(q,from,choice);
      assert.notEqual(exchange.line,reunion(q,from,1-choice).line);
      assert.ok(exchange.where && exchange.choices.length===2);
      assert.notEqual(exchange.choices[0][2],exchange.choices[1][2]);
      for(const row of exchange.choices) assert.ok(row.length===3 && row.every(line=>line.length>4));
      followUp(q,0,choice);
      q.step="credits";
      q.council={...q.valley,ending:"B"};
      const saved=conversationView(JSON.parse(JSON.stringify(q)),0)[from];
      assert.equal(saved.follow,choice);
      assert.deepEqual(reunion(q,from,saved.reply),exchange);
      assert.equal(conversationView(q,-1),undefined);
      assert.equal(conversationView(q,1),undefined);
    }
  }
});
