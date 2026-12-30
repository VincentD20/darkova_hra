import test from "node:test";
import assert from "node:assert/strict";
import { soloRoom,soloView } from "./app/api/solo.js";
import { shore } from "./app/api/shore.js";
import { crewAtPier,streetView } from "./app/api/streets.js";
import { clear,route } from "./app/plan.js";

const token="f".repeat(48);
let seq=0;
function command(r,op,value,actor=0) {
  return {token,actor,action:"shore",step:r.shore.step,street:r.shore.step,
    revision:r.shore.revision,id:(++seq).toString(16).padStart(24,"0"),op,value};
}
test("Sólo má vlastníka, jeden souhlas stačí a opakovaný tah nepřeskočí mapu",()=>{
  const r=soloRoom(token);
  const start=command(r,"read",true);
  assert.throws(()=>soloView(r,{...start,token:r.players[1].token}),/Soukromá/);
  assert.throws(()=>soloView({...r,solo:false},start),/Soukromá/);
  assert.equal(soloView(r,start).shore.step,"iva");
  const field=soloView(r,start).field;
  assert.ok(field.active);
  assert.throws(()=>soloView(r,command(r,"read",true)),/dojdi/);
  assert.throws(()=>soloView(r,command(r,"streetVisit",0)),/blíž/);
  Object.assign(r.shore.walkers[0],field.sites[0]);
  assert.equal(soloView(r,command(r,"streetVisit",0)).field.active,false);
  const bell=soloView(r,command(r,"read",true));
  assert.equal(bell.shore.step,"bell");
  assert.deepEqual(bell.shore.cards,[]);
  Object.assign(r.shore.walkers[0],bell.field.sites[1]);
  assert.throws(()=>soloView(r,command(r,"streetVisit",1)),/jinému/);
  Object.assign(r.shore.walkers[0],bell.field.sites[0]);
  assert.equal(soloView(r,command(r,"streetVisit",0)).shore.cards.length,6);
});
test("Trasy, hlasy a fotografie lze dokončit za jednoho hráče",()=>{
  const r=soloRoom(token);
  const q=r.shore;
  q.step="paths";
  for (const [i,value] of [0,1,2,0].entries())
    soloView(r,{...command(r,"path",value,i),seatVersion:0});
  assert.equal(soloView(r,command(r,"read",true)).shore.step,"parcels");
  const visit=command(r,"streetVisit",0);
  Object.assign(q.walkers[0],streetView(q,0,4).sites[0]);
  assert.deepEqual(soloView(r,visit).field.arrived,[true,false,false,true]);
  q.step="vote";
  const vote=command(r,"ballot","ferry",1);
  assert.equal(soloView(r,vote).shore.decision,"ferry");
  assert.equal(soloView(r,vote).shore.step,"evidence");
  q.step="develop";
  const photo=soloView(r,{...command(r,"propose","window",3),version:null});
  assert.ok(photo.shore.solved);
});
test("Všechna nástupiště a cíle mají přístupnou cestu v původním městě",()=>{
  const walkers=crewAtPier(0);
  for (const p of walkers) {
    assert.ok(clear(p.x,p.y,true));
    for (const step of ["iva","bell","forms","mail","parcels","lock","hall","studio","lights"]) {
      for (const d of streetView({step,walkers,post:{routes:[0,1,2,0]}},0,4).sites) {
        assert.ok(clear(d.x,d.y,true),d.name);
        assert.ok(route(p,d,true).length,d.name);
      }
    }
  }
});
test("TV neřídí cizí postavu, zastavená hra a staré vstupy nehýbou hráčem",()=>{
  const r=soloRoom(token,0);
  delete r.solo;
  r.tvKey="e".repeat(48);
  r.shore.step="bell";
  const request={token:r.players[0].token,action:"move",street:"bell",inputs:[[1,0,100]]};
  assert.throws(()=>shore(r,{...request,token:r.tvKey},100));
  const start=r.shore.walkers[0].x;
  r.shore.paused=true;
  shore(r,request,100);
  r.shore.paused=false;
  shore(r,{...request,street:"iva"},200);
  assert.equal(r.shore.walkers[0].x,start);
  assert.ok(shore(r,request,300).players[0].x>start);
  const tv=shore(r,{token:r.tvKey,action:"sync"},300);
  assert.equal(tv.field.answer,undefined);
  assert.equal(tv.shore.cards.length,0);
  Object.assign(r.shore.walkers[0],tv.field.sites[0]);
  const a=shore(r,{...command(r,"streetVisit",0),token:request.token},400);
  assert.ok(a.shore.cards.length>0);
  assert.equal(shore(r,{action:"sync",token:r.players[1].token},450).shore.cards.length,0);
});
