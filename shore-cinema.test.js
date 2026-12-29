import test from "node:test";
import assert from "node:assert/strict";
import { shoreCue, locationSound } from "./app/shore-sound.js";
import { memoriesFor, scenes } from "./app/shore-story.js";

const state=(step,solved=false)=>({me:0,code:"LUMA",shore:{step,solved}});

test("No audio on entry, reconnect, pause, seat or room changes",()=>{
  const a=state("night"), b=state("boat");
  for (const [prev,next] of [
    [null,b],[a,null],[{},b],[a,{...b,shore:null}],[a,{...b,paused:true}],
    [{...a,paused:true},b],[a,{...b,code:"NEW"}],[a,{...b,me:1}],
  ]) assert.equal(shoreCue(prev,next),undefined);
});

test("Ballots, private clues and readiness never produce a cue",()=>{
  for (const step of ["vote","bell","speaker","develop","exam"]) {
    const prev=state(step);
    const next={...prev,players:[{ready:true}],shore:{...prev.shore,ballot:"A",cards:[1],revision:4}};
    assert.equal(shoreCue(prev,next),undefined);
    assert.equal(shoreCue(next,next),undefined);
  }
});

test("Public entrances and solved boards play once, even with repeated snapshots",()=>{
  const entrances={boat:"wake",keys:"chain",seal:"stamp",mail:"paper",scraps:"paper",paths:"paper",
    minutes:"paper",ruling:"stamp",trainResult:"train",studio:"paper",portrait:"shutter",
    mailReturn:"paper",table:"china",awards:"bell"};
  const solved={bell:"bell",forms:"stamp",lock:"chain",valves:"water",restore:"water",
    ledger:"paper",rings:"chain",objection:"stamp",wiring:"switch",cord:"switch",photo:"paper",reflection:"glass"};
  for (const [step,key] of Object.entries({...entrances,...solved})) {
    const next=state(step,true);
    assert.equal(shoreCue(state(step in solved?step:"previous"),next),key,step);
    assert.equal(shoreCue(next,structuredClone(next)),undefined);
    assert.equal(shoreCue(next,state(step)),undefined);
  }
});

test("Location follows the scene, including the return from the council",()=>{
  for(const [step,expected] of Object.entries({night:"river",valves:"stream",mine:"works",hall:"inside",
    chair:"works",trainResult:"river",homecoming:"river",credits:"quiet",exam:"quiet",awards:"quiet"})) {
    assert.equal(locationSound({step,council:!["night","valves","mine"].includes(step)?{}:null}),expected);
  }
  assert.equal(locationSound({step:"vote",topic:"metal"}),"works");
});

test("Journal reconstructs only previously seen memories after rejoining",()=>{
  const chapters=["night","boat","keys","today"];
  for (const [i,step] of chapters.entries()) {
    assert.deepEqual(memoriesFor({step}),chapters.slice(0,i+1));
    assert.ok(scenes[step][3]);
  }
  for(const q of [{step:"iva"},{step:"vote"},{step:"mail",decision:"hearing"},
    {step:"credits",decision:"ferry",council:{practice:false}}]) assert.deepEqual(memoriesFor(q),chapters);
  for(const q of [{step:"gift"},{step:"mail"},{step:"vote",mailVote:true},{step:"vote",valley:{}},
    {step:"studio",decision:"ferry",council:{practice:true}},{step:"hall",decision:"ferry",council:{practice:true}}])
    assert.deepEqual(memoriesFor(q),[]);
});
