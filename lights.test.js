import test from "node:test";
import assert from "node:assert/strict";
import { shore } from "./app/api/shore.js";
import { createCouncil } from "./app/api/council.js";
import { shoreCue, locationSound } from "./app/shore-sound.js";
import { stops, districtCounts, objective } from "./app/shore-map.js";

function journey(n,trip="short",lights=true) {
  const token=i=>(i+2).toString().repeat(48);
  const r={host:token(-1),tvKey:token(-2),offerShore:true,phase:"lobby",
    players:Array.from({length:n},(_,i)=>({name:"P"+i,token:token(i),last:100}))};
  const run=b=>shore(r,b,100);
  const initial=run({action:"sail",token:r.host,trip,lights});
  assert.equal(initial.shore.lights,undefined);
  const q=r.shore;
  Object.assign(q,{step:"homecoming",decision:"hearing",proof:true,council:createCouncil()});
  q.council.ending="A";
  if(trip==="campaign") q.delivery="bag";
  let id=0;
  const view=(i=-1)=>run({action:"sync",token:token(i)});
  const cmd=(i,op,value)=>({action:"shore",step:q.step,revision:q.revision,token:token(i),
    version:q.lights?.versions[i],op,value,id:String(++id).padStart(24,"0")});
  const act=(...args)=>run(cmd(...args));
  const next=()=>{
    r.players.forEach((_,i)=>act(i,"read",true));
    return act(-1,"next").shore.step;
  };
  if(trip==="campaign") assert.equal(next(),"mailReturn");
  assert.equal(next(),lights?"lights":"table");
  return {r,q,act,cmd,run,next,view};
}
for(const n of [4,5,6]) test("Světla • "+n+" hráčů, dvě soukromé řady, doručení a opětovné připojení",()=>{
  const {q,act,cmd,run,next,view}=journey(n,n===5?"short":"campaign");
  const seats=q.lights.lamps.map((_,k)=>k);
  for(const i of [-1,-2]) {
    assert.deepEqual(view(i).shore.lights,{lamps:Array(n).fill(null),docked:false});
    assert.throws(()=>act(i,"sendRows"));
    assert.throws(()=>act(i,"light",4));
  }
  for(const i of seats) {
    const l=view(i).shore.lights;
    assert.equal(l.targets,undefined);
    assert.deepEqual(l.inbox,[]);
    assert.equal(l.clues.length,2);
    assert.equal(new Set(l.clues.map(c=>c.seat)).size,2);
    assert.ok(l.clues.every(c=>c.seat!==i));
  }
  const first=cmd(0,"sendRows");
  run(first);run(first);
  assert.throws(()=>act(0,"sendRows"));
  for (const i of seats) assert.equal(view(i).shore.lights.inbox.length,Number(i===1 || i===n-1));
  for (const i of seats.slice(1)) act(i,"sendRows");
  const targets=seats.map(i=>{
    const {inbox}=view(i).shore.lights;
    assert.equal(inbox.length,2);
    assert.deepEqual(inbox.map(c=>c.row),[0,1]);
    assert.notEqual(inbox[0].from,inbox[1].from);
    return inbox[0].bits+(inbox[1].bits<<2);
  });
  assert.equal(new Set(targets).size,n);
  assert.ok(targets.every(x=>x>=1 && x<=14));
  assert.equal(view(-2).shore.lights.inbox,undefined);
  const simultaneous=targets.map((mask,i)=>cmd(i,"light",i===0?mask^15:mask));
  simultaneous.reverse().forEach(run);
  assert.equal(view(0).shore.lights.recheck,true);
  assert.equal(view(1).shore.lights.recheck,false);
  assert.equal(view(-1).shore.lights.recheck,undefined);
  assert.throws(()=>act(1,"read",true));
  assert.throws(()=>act(-1,"next"));
  const before=view(-2);
  act(0,"light",targets[0]);
  const after=view(-2);
  assert.equal(shoreCue(before,after),"wake");
  assert.equal(locationSound(after.shore),"river");
  assert.equal(after.shore.solved,true);
  assert.equal(view(0).shore.lights.clues,undefined);
  assert.throws(()=>act(0,"light",3));
  assert.equal(next(),"table");
  assert.deepEqual(view().shore.lights,{docked:true});
  assert.equal(next(),"credits");
});
test("Světla • zastaralý tah, opakování, pauza a změna cizí bóje",()=>{
  const {q,act,cmd,run}=journey(4);
  for(const v of [0,15,16,-1,1.5,null,"4",{}]) assert.throws(()=>act(0,"light",v));
  const first=cmd(0,"light",6),old=cmd(0,"light",2);
  run({...first,part:2});
  run(first);
  assert.deepEqual(q.lights.lamps,[6,null,null,null]);
  assert.equal(q.lights.versions[0],1);
  assert.throws(()=>run(old));
  const pending=cmd(2,"light",7);
  act(-1,"pause",true);
  assert.throws(()=>act(1,"sendRows"));
  act(-1,"pause",false);
  assert.throws(()=>run(pending));
  act(2,"light",7);
});
test("Vypnutá světla nemění dřívější cestu ke stolu",()=>{
  for(const trip of ["campaign","short"]) {
    const {q,next}=journey(4,trip,false);
    assert.equal(q.lights,undefined);
    assert.equal(next(),"credits");
  }
});
test("Mapa ukazuje aktuální místo a počty na cestách bez předčasných odhalení",()=>{
  assert.equal(stops({step:"gift"}).length,1);
  assert.equal(stops({step:"valves"})[0].name,"Solné zahrady");
  assert.equal(stops({step:"vote",topic:"metal"})[0].name,"Měděné doly");
  assert.equal(stops({step:"hall"})[0].name,"Sněmovna sedmi");
  const q={step:"parcels",post:{routes:[2,1,1,0,2],returned:[true,false,false]}};
  assert.deepEqual(districtCounts(q,0).map(g=>g.count),[1,2,2]);
  assert.ok(districtCounts(q,0)[2].active);
  assert.equal(districtCounts(q,-1).some(g=>g.active),false);
  assert.deepEqual(districtCounts({...q,step:"office"},-1),[]);
  assert.match(objective({step:"lights",solved:true}),/přístavu/);
});
