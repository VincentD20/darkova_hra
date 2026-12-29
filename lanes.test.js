import test from "node:test";
import assert from "node:assert/strict";
import { compactLog, initialMirrors, moorings, replay, restored, slide, traceLight } from "./app/lanes.js";

test("Závora má jednu polohu vyvážení se dvěma různými háčky",()=>{
  const answers=[];
  for(let i=1;i<=5;i++) for(let j=1;j<=5;j++) if(restored(0,[i,j])) answers.push([i,j]);
  assert.deepEqual(answers,[[4,2]]);
  for(const d of [null,{},[],[4,2,1],[1,6],["4",2],[2.5,4]]) assert.equal(restored(0,d),false);
});
test("Lodě nesmí proplout přes sebe, zmizet přes okraj ani se přeskočit",()=>{
  assert.equal(slide(moorings,0,1),null);
  assert.equal(slide(moorings,1,-1),null);
  assert.equal(slide(moorings,2,2),null);
  for(const seq of [[1],[0],[7],["2"],[2.1],Array(130).fill(2)]) assert.equal(restored(1,seq),false);
  const route=[2,3,3,2,2,1,1,-5,-5,-4,-4,1,1];
  const long=[...Array(140).fill([2,-2]).flat(),...route];
  assert.equal(restored(1,long),false);
  assert.deepEqual(compactLog(long),route);
  assert.equal(restored(1,route),true);
  assert.equal(restored(1,route.slice(0,-1)),false);
  assert.deepEqual(replay(route),[4,3,3,0,1,3]);
  assert.deepEqual(replay([2,-2]),moorings);
});
test("Paprsek se odráží podle skutečného natočení všech sedmi zrcadel",()=>{
  assert.equal(traceLight(initialMirrors).lit,false);
  assert.equal(restored(2,[1,1,0,0]),false);
  assert.equal(restored(2,[1,1,0,0,2,1,1]),false);
  // The short route goes down first. The upper route skips mirror 2.
  for(let i=0;i<128;i++) {
    const turns=initialMirrors.map((_,bit)=>i>>bit&1);
    assert.equal(restored(2,turns),i%16===3 || i===36 || i===38);
  }
  assert.deepEqual(traceLight([1,1,0,0,0,1,1]).points,[[-.5,1],[1,1],[1,4],[3,4],[3,2],[6,2]]);
});
