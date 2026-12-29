// Local Chromium test: a held sync must never hold a player's action hostage.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const url="http://127.0.0.1:"+Number(process.env.PORT||3000);
async function request(action,data={}) {
  const res=await fetch(url+"/api",{method:"POST",body:JSON.stringify({action,...data})});
  assert.equal(res.status,200,action);
  return res.json();
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium"});
try {
  const {code,token}=await request("create");
  const [seat]=await Promise.all([1,2,3,4].map(i=>request("join",{code,name:"Test "+i})));
  await request("sail",{code,token,trip:"campaign"});
  const p=await browser.newPage({viewport:{width:360,height:720}});
  p.setDefaultTimeout(15000);
  await p.addInitScript(session=>sessionStorage.setItem("game",JSON.stringify(session)),{code,token:seat.token});
  const held=Promise.withResolvers(),release=Promise.withResolvers();
  let delayed=false, writes=0, idle=0;
  await p.route("**/api",async route=>{
    const data=route.request().postDataJSON();
    if(data.action==="shore") writes++;
    if(data.action==="sync" && data.known && !delayed){
      delayed=true;
      held.resolve();
      await release.promise;
      return route.abort().catch(()=>{});
    }
    await route.continue();
  });
  p.on("response",response=>{if(response.status()===204 && response.url().endsWith("/api")) idle++;});
  await p.goto(url);
  const ready=p.getByRole("button",{name:"Můžeme dál"});
  await ready.waitFor();
  await Promise.race([held.promise,p.waitForTimeout(6000)]);
  assert.ok(delayed);
  const t=performance.now();
  try {
    await ready.click();
    await p.getByRole("button",{name:"✓ Čekám • zrušit"}).waitFor({timeout:4500});
    console.log("Confirmation while a poll was held:",Math.round(performance.now()-t),"ms");
  } finally {release.resolve();}
  await p.waitForResponse(r=>r.status()===204 && r.url().endsWith("/api"));
  assert.equal(writes,1);
  assert.ok(idle>0);
  assert.ok((await request("sync",{code,token})).players[seat.me].ready);
  assert.equal(await p.locator('.shore [role="alert"]').count(),0);
  console.log("PASS priority, unchanged response and single write");
} finally { await browser.close(); }
