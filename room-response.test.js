import test from "node:test";
import assert from "node:assert/strict";
import { roomResponse } from "./app/api/room-response.js";
import { refreshDelay } from "./app/connection.js";
const view={phase:"shore",shore:{step:"gift",solved:true},players:[{ready:false,online:true}]};
const req={action:"sync",token:"player-a"};
const render=(request=req,data=view,code="123456")=>roomResponse(request,data,code);
test("Stejný osobní pohled nepotřebuje další tělo odpovědi. Starý klient vždy dostane JSON.",async()=>{
  for(const phase of ["lobby","shore"]){
    const data={...view,phase};
    const result=render(req,data);
    assert.equal(result.status,200);
    const known=result.headers.get("x-room-view");
    assert.ok(known);
    assert.deepEqual(await result.json(),{...data,code:"123456",token:req.token});
    const same=render({...req,known},data);
    assert.equal(same.status,204);
    assert.equal(await same.text(),"");
    assert.match(same.headers.get("cache-control"),/no-store/);
  }
});
test("Obnovení relace, změna místnosti, přítomnosti nebo soukromé odpovědi vyžaduje aktuální pohled",()=>{
  const poll={...req,known:render().headers.get("x-room-view")};
  for(const res of [
    render({...poll,token:"player-b"}),render(poll,view,"123457"),
    render(poll,{...view,players:[{ready:false,online:false}]}),
    render(poll,{...view,shore:{...view.shore,talk:{iva:{asked:1}}}}),
    render({...poll,action:"shore"}),render({...poll,inputs:[1]}),
  ]) assert.equal(res.status,200);
  assert.equal(render(req,{phase:"play"}).headers.get("x-room-view"),null);
});
test("Klidná scéna šetří požadavky, potvrzení a společné úlohy obnoví rychlejší synchronizaci",()=>{
  assert.equal(refreshDelay(view,3,0),1250);
  assert.ok(refreshDelay(view,0,1)<800);
  assert.ok(refreshDelay({...view,players:[{ready:true}]},9,1)<800);
  assert.ok(refreshDelay({...view,shore:{solved:false}},9,1)<800);
  assert.equal(refreshDelay({...view,paused:true},0,0),1800);
  assert.equal(refreshDelay({phase:"lobby"},0,0),1150);
});
