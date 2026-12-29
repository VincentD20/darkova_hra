import test from "node:test";
import assert from "node:assert/strict";
import { cityState, localNews, prints, readsMark } from "./app/windows.js";
import { inspectPrint, windowsView } from "./app/api/windows.js";

function journey() {
  return {step:"end",read:[],valley:{},decision:"hearing"};
}
test("Dům 12 se otevře jen na zastávkách celé výpravy a nezpřístupní budoucí stránky",()=>{
  const q=journey();
  for(const sample of [{step:"vote"},{step:"night"},{valley:null},{decision:null},{council:{practice:true}}]) {
    const other={...q,...sample};
    assert.equal(windowsView(other),undefined);
    assert.throws(()=>inspectPrint(other,0,0,prints[0].marks));
  }
  assert.deepEqual(windowsView(q).pages,[null]);
  assert.throws(()=>inspectPrint(q,1,1,prints[1].marks));
  inspectPrint(q,0,0,prints[0].marks);
  q.step="supply";
  assert.deepEqual(windowsView(q).pages.map(p=>p?.by),[0,undefined]);
  assert.throws(()=>inspectPrint(q,0,2,prints[2].marks));
  assert.equal(windowsView(q).letter,undefined);
  assert.equal(windowsView(q).after,undefined);
});
test("Lupa toleruje okraj kroužku, odmítá změnu pořadí a neplatné souřadnice",()=>{
  const q=journey(), [a,b,c]=prints[0].marks;
  assert.ok(readsMark(0,0,a[0]+26,a[1]));
  assert.ok(!readsMark(0,0,a[0]+27,a[1]));
  for(const points of [null,{},[],[c,b,a],[a,b,c,c],[a,a,a],[[String(a[0]),a[1]],b,c],[[Infinity,0],b,c],[a,b,null],prints[2].marks])
    assert.throws(()=>inspectPrint(q,0,0,points));
  for(const part of [-1,0.5,"0",null,undefined,3]) assert.throws(()=>inspectPrint(q,0,part,prints[0].marks));
  assert.equal(q.imprints,undefined);
});
test("Současné objevy zachovají prvního nálezce a nemění potvrzení ostatních",()=>{
  const q={...journey(),step:"debate",read:[2],council:{}};
  assert.throws(()=>inspectPrint(q,2,0,prints[0].marks));
  assert.throws(()=>inspectPrint(q,-1,0,prints[0].marks));
  for(const [id,player] of [[2,3],[0,0],[2,1],[1,1]]) inspectPrint(q,player,id,prints[id].marks);
  assert.deepEqual(q.imprints,[0,1,3]);
  assert.deepEqual(q.read,[2]);
  assert.match(windowsView(q).letter,/Ela/);
  assert.equal(windowsView(q).after,undefined);
  const versions=new Set();
  for(const ending of ["A","B","C"]) {
    q.council.ending=ending;
    for(const step of ["homecoming","table","credits"]) {
      q.step=step;
      versions.add(windowsView(JSON.parse(JSON.stringify(q))).after);
    }
  }
  assert.equal(versions.size,3);
  assert.ok(!versions.has(undefined));
});
test("Změněná volba vody, ztracený zvon a obě trasy vlaku mají různé následky",()=>{
  const q={...journey(),valley:{metal:"bell",water:"supply"},cinema:true,delivery:"bag"};
  const news=()=>localNews(cityState(q));
  assert.match(news()[0],/neporušená pečeť/);
  assert.match(news()[0],/promítá/);
  assert.match(news()[1],/cisteren/);
  q.valley.water="well";
  assert.match(news()[1],/prší/);
  q.decision="ferry";
  q.council={water:"supply",metal:"melt",ending:"A"};
  assert.match(news()[0],/úlomek/);
  assert.match(news()[1],/ložisko/);
  assert.doesNotMatch(news()[1],/hlas/);
  q.council={water:"supply",metal:"bell",ending:"B",train:"delta"};
  assert.match(news()[1],/sazenice/);
  q.council.train="hills";
  assert.match(news()[1],/Prázdné bedny/);
});
