import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const url="http://127.0.0.1:"+Number(process.env.PORT||3000);
const api=async body=>{
  const res=await fetch(url+"/api",{method:"POST",body:JSON.stringify(body)});
  const data=await res.json();
  assert.equal(res.status,200,data.error);
  return data;
};
const host=await api({action:"create",story:true});
const {code,token,tvKey}=host;
const players=[];
for(const name of ["Ada","Běta","Cyril","Dana"]) players.push(await api({action:"join",code,name}));
let q=(await api({action:"sail",code,token,trip:"campaign",album:true})).shore, id=1;
function play(token,op,value){
  return api({action:"shore",code,token,op,value,step:q.step,revision:q.revision,id:String(id++).padStart(24,"0")});
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium"});
const errors=[];
const testVoice=process.env.VOICE_STUB==="1";
const button=(p,name)=>p.getByRole("button",{name,exact:true});
async function open(width,height,viewer=false) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:viewer?"no-preference":"reduce"});
  page.setDefaultTimeout(15000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=400)errors.push(r.url().split("#")[0]);});
  if(!viewer) await page.addInitScript(s=>sessionStorage.setItem("game",JSON.stringify(s)),{code,token:players[0].token});
  await page.addInitScript(()=>{
    window.channels=[];
    const Audio=window.AudioContext;
    window.AudioContext=class extends Audio{
      constructor(){super();window.channels.push(this);}
    };
  });
  if(testVoice) await page.addInitScript(viewer=>{
    // A user with only a remote Czech voice must not send text to it.
    const engine=new EventTarget();
    window.lines=[];
    window.cancellations=0;
    engine.getVoices=()=>[{lang:"cs-CZ",localService:false},{lang:"sk",localService:true},
      ...(!viewer?[{lang:"cs_CZ",localService:true}]:[])];
    engine.speak=({lang,text,voice})=>lines.push({lang,text,voice});
    engine.cancel=()=>window.cancellations++;
    Object.defineProperty(window,"speechSynthesis",{value:engine});
    window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
  },viewer);
  await page.goto(viewer?url+"/tv#"+code+"-"+tvKey:url);
  await page.locator(".shore[data-step=gift]").waitFor();
  return page;
}
async function shot(p,filename){
  const scene=p.locator(".lmVista img");
  if(await scene.count()) await scene.evaluate(img=>img.decode());
  await p.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all(document.getAnimations().filter(a=>a.animationName==="lmArrive").map(a=>a.finished));
  });
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),filename);
  if(process.env.SHOTS) {
    await mkdir(process.env.SHOTS,{recursive:true});
    await p.screenshot({path:process.env.SHOTS+"/"+filename+".png",fullPage:true});
  }
}
try {
  const [tv,phone]=await Promise.all([open(1366,768,true),open(320,720)]);
  const all=[tv,phone];
  const see=async step=>Promise.all(all.map(p=>p.locator(".shore[data-step="+step+"]").waitFor()));
  const next=async step=>{
    await Promise.all(players.map(p=>play(p.token,"read",true)));
    q=(await play(token,"next")).shore;
    assert.equal(q.step,step);
    await see(step);
    await shot(tv,step);
  };
  await shot(tv,"gift");await shot(phone,"phone");
  const ready=await button(phone,"Můžeme dál").boundingBox();
  assert.ok(ready.y+ready.height<=720,"Ready must fit at 320×720");
  assert.equal(await phone.evaluate(()=>document.getAnimations().some(a=>a.animationName==="lmDrift")),false);
  assert.equal(await tv.evaluate(()=>channels.length),0);
  await button(tv,"Zvuk a obraz").click();
  if(testVoice) assert.equal(await button(tv,"Přečíst scénu česky").count(),0);
  await button(tv,"Zapnout zvuk").click();
  await button(tv,"Vypnout zvuk").waitFor();
  await tv.waitForFunction(()=>channels[0]?.state==="running");
  assert.equal(await phone.evaluate(()=>channels.length),0);
  await tv.getByLabel("Omezit pohyb a přechody").check();
  await tv.waitForFunction(()=>!document.getAnimations().some(a=>a.animationName==="lmDrift"));
  await shot(tv,"settings");
  await tv.getByLabel("Omezit pohyb a přechody").uncheck();
  await button(tv,"Zavřít").click();
  await button(phone,"Mapa a deník").click();
  await button(phone,"Ulice přístavu").click();
  await button(phone,"Přiblížit").click();
  await phone.locator(".lmMap img").evaluate(img=>img.decode());
  assert.ok(await phone.locator(".lmMap").evaluate(el=>el.scrollWidth>el.clientWidth));
  await button(phone,"Oddálit").click();
  await phone.keyboard.press("Escape");
  await phone.locator("dialog").waitFor({state:"hidden"});
  await button(tv,"Mapa a deník").click();
  await shot(tv,"map");
  q=(await play(token,"pause",true)).shore;
  await tv.waitForFunction(()=>channels[0].state==="suspended" && !document.querySelector("dialog").open);
  q=(await play(token,"pause",false)).shore;
  await tv.waitForFunction(()=>channels[0].state==="running" && document.querySelector(".lmVista"));
  await button(tv,"Zvuk a obraz").click();
  await button(tv,"Vypnout zvuk").click();
  await tv.waitForFunction(()=>channels[0].state==="closed");
  await button(tv,"Zavřít").click();
  if(testVoice) {
    await button(phone,"Zvuk a obraz").click();
    await button(phone,"Přečíst scénu česky").click();
    const lines=await phone.evaluate(()=>window.lines);
    assert.equal(lines.length,1);
    assert.deepEqual(lines[0].voice,{lang:"cs_CZ",localService:true});
    assert.equal(lines[0].lang,"cs-CZ");
    assert.equal(lines[0].text,"Druhý břeh Jak tenhle dárek dopadne, nevím ani já. Rozhodneme o tom spolu. Až všichni potvrdíte na telefonu, hostitel otočí stránku. Času máte dost.");
  }
  for(const step of ["night","boat","keys","today","iva"]) await next(step);
  const talk=phone.locator(".twTalk");
  assert.equal(await tv.locator(".twPrivate").count(),0);
  assert.ok(!await talk.isVisible());
  await button(phone,"Promluvit s Ivou").click();
  assert.equal(await talk.locator("blockquote").count(),0);
  await button(phone,"Kdo vám svítí v okně?").click();
  await talk.getByText(/spát na parapetu/).waitFor();
  await shot(phone,"iva-talk");
  const sync=async token=>(await api({action:"sync",code,token})).shore;
  assert.equal((await sync(players[1].token)).talk,undefined);
  assert.equal((await sync(tvKey)).talk,undefined);
  assert.equal((await sync(token)).talk,undefined);
  assert.equal((await sync(players[0].token)).talk.iva.asked,1);
  await phone.reload();
  await button(phone,"Promluvit s Ivou").click();
  await talk.getByText(/spát na parapetu/).waitFor();
  await button(phone,"Počkám tu s vámi.").click();
  await talk.getByText(/Rozhovor je uložený/).waitFor();
  await shot(phone,"iva-reply");
  await button(phone,"Zavřít").click();
  assert.equal((await sync(players[0].token)).talk.iva.reply,1);
  if(testVoice) {
    await button(phone,"Zvuk a obraz").click();
    await button(phone,"Přečíst scénu česky").click();
    const text=await phone.evaluate(()=>lines.at(-1).text);
    assert.ok(text.includes("Iva u branky"));
    assert.doesNotMatch(text,/parapetu|kuchyně|Počkám/);
  }
  await next("bell");
  if(testVoice) {
    assert.equal(await phone.evaluate(()=>window.cancellations),1);
    assert.equal(await phone.evaluate(()=>lines.length),1);
    assert.equal(await tv.evaluate(()=>lines.length),0);
    await button(phone,"Zvuk a obraz").click();
    assert.ok(await button(phone,"Přečíst scénu česky").isDisabled());
    await button(phone,"Zavřít").click();
    console.log("PASS simulated local Czech speech, remote voice excluded, private clues excluded");
  }
  await shot(phone,"tiles-phone");
  await button(phone,"Mapa a deník").click();
  await button(phone,"Připomenout vyprávění").click();
  assert.equal(await phone.locator(".lmMemories section").count(),4);
  await button(phone,"Zavřít").click();
  const tiles=[...q.tiles];
  for(const [i,tile] of [..."VKMLZOS"].entries()){
    const k=tiles.indexOf(tile);
    if(k===i)continue;
    q=(await play(players[0].token,"swap",[i,k])).shore;
    [tiles[i],tiles[k]]=[tiles[k],tiles[i]];
  }
  await button(phone,"Můžeme dál").waitFor();
  await next("echo");
  await next("forms");
  assert.deepEqual(errors,[]);
  console.log("PASS local audio, pause, map zoom, reduced motion and prologue on TV and narrow phone");
} finally{await browser.close();}
