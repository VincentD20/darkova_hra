// One synthetic table. Explicit opt-in for the linked production deployment.
// Keep invitations, session tokens, recovery keys and room codes out of logs.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
const live=process.argv.includes("--production");
const url=live?"https://darkova-hra.vercel.app":"http://127.0.0.1:"+Number(process.env.PORT||3000);
const samples=new Map();
async function request(payload,label,expected=200) {
  const started=performance.now();
  const response=await fetch(url+"/api",{
    method:"POST",body:JSON.stringify(payload),redirect:"error",signal:AbortSignal.timeout(15000),
  });
  const raw=await response.text();
  const ms=Math.round(performance.now()-started);
  assert.equal(response.status,expected,label+" HTTP "+response.status+" after "+ms+" ms");
  const tag=response.headers.get("x-room-view");
  if(!samples.has(label)) samples.set(label,[]);
  samples.get(label).push({ms,bytes:Buffer.byteLength(raw)});
  return {view:raw?JSON.parse(raw):null,tag};
}
const {view:host,tag}=await request({action:"create",story:true},"create");
assert.ok(tag,"Server must support per-view sync.");
const {code,token,tvKey}=host;
const players=await Promise.all(Array.from({length:6},async(_,i)=>{
  const {view}=await request({action:"join",code,name:"Test "+(i+1),joinKey:randomBytes(24).toString("hex")},"join");
  return view;
}));
players.sort((a,b)=>a.me-b.me);
assert.deepEqual(players.map(p=>p.me),[0,1,2,3,4,5]);
const peers=[host,{token:tvKey},...players];
function check(view) {
  assert.equal(view.players.length,6);
  assert.ok(view.players.every(p=>p.online));
}
const sync=(user,label,known)=>request({action:"sync",code,token:user.token,known},label);
const all=label=>Promise.all(peers.map(async user=>{
  const result=await sync(user,label);
  check(result.view);
  return result;
}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function idle(label,views) {
  await wait(1400);
  await Promise.all(peers.map((user,i)=>request({action:"sync",code,token:user.token,known:views[i].tag},label,204)));
}
const lobby=await all("lobby");
await idle("lobby idle",lobby);
const {view:start}=await request({action:"sail",code,token,trip:"campaign",album:true,lights:true,contest:true},"sail");
assert.equal(start.shore.step,"gift");
const views=await all("game");
await idle("game idle",views);
const act=(user,q,op,value)=>({action:"shore",code,token:user.token,step:q.step,revision:q.revision,op,value,id:randomBytes(12).toString("hex")});
const reads=players.map(p=>act(p,start.shore,"read",true));
await Promise.all(reads.map(body=>request(body,"confirm")));
const {view:again}=await request(reads[0],"retry");
assert.ok(again.players.every(p=>p.ready));
const {view:advanced}=await request(act(host,start.shore,"next"),"advance");
assert.equal(advanced.shore.step,"night");
const {view:recovered}=await request({action:"recover",code,key:players[0].recovery},"recover");
assert.equal(recovered.me,0);
assert.equal(recovered.shore.step,"night");
players[0].token=recovered.token;
const after=await all("after recovery");
assert.ok(after.every(x=>x.view.shore.step==="night" && x.view.players.every(p=>!p.ready)));
for(const [label,rows] of samples) {
  const sorted=rows.map(r=>r.ms).sort((a,b)=>a-b);
  console.log(label,rows.length,"requests, median",sorted[Math.floor(sorted.length/2)],"ms, max",sorted.at(-1),"ms, JSON bytes",rows.reduce((n,r)=>n+r.bytes,0));
}
console.log("PASS host + TV + 6 players, concurrent confirmations, retry and recovery");
