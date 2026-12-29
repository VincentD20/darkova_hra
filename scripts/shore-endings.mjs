import { inspect, letter, postcard } from "./windows.mjs";
import { prints } from "../app/windows.js";
// Exercise each ending through the room API, with simulated phone and TV views at the end.
import {mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
import {chromium} from "playwright-core";
const url="http://127.0.0.1:"+Number(process.env.PORT||3000);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium"});
if(process.env.SHOTS) await mkdir(process.env.SHOTS,{recursive:true});
try {
  for(const end of ["A","B","C"]){
    const req=async(action,params,status=200)=>{
     const res=await fetch(url+"/api",{method:'POST',redirect:'error',body:JSON.stringify({action,...params})})
     assert.equal(res.status,status,action)
     return res.json()
    }
    const host=await req("create",{story:true})
    const {code,invite,token,tvKey}=host
    const players=await Promise.all(["Ada","Běta","Cyril","Dana","Eva","Fanda"].map(name=>req("join",{code,invite,name})))
    await req("sail",{code,token,trip:"short",lights:true,album:true,contest:true})
    let id=0
    async function act(who,op,value,part) {
     const t=who<0?token:players[who].token
     const {shore:q}=await req("sync",{code,token:t})
     return req("shore",{op,value,code,token:t,step:q.step,revision:q.revision,part,version:q.step==="wiring"?q.council.tiles[part]?.version:q.step==="objection"?q.council.argument.join(""):q.valley?.versions?.[part]??q.council?.cut??"",id:String(++id).padStart(24,"0")})
    }
    async function advance(){
     await Promise.all(players.map((_,i)=>act(i,"read",true)))
     return act(-1,"next")
    }
    async function recover(index) {
     const p=players[index]
     const user=await req("recover",{code,key:p.recovery})
     assert.equal(p.me,user.me)
     p.token=user.token
     return user
    }

    players.sort((a,b)=>a.me-b.me)
    const tv=async()=>req("sync",{token:tvKey,code})
    const me=async i=>(await req("sync",{token:players[i].token,code})).shore
    const vote=async key=>Promise.all(players.map((_,i)=>act(i,"ballot",key)))
    async function to(step){
     for(let k=0;k<12;k++) {
      if((await tv()).shore.step===step) return
      await advance()
     }
     throw Error("not reached "+step)
    }

    async function talk(step){
     await to(step)
     await act(0,"ask",0)
     await act(0,"ask",1)
     await act(0,"reply",1)
     assert.equal((await me(1)).talk,undefined)
     assert.equal((await tv()).shore.talk,undefined)
    }
    await talk("iva")
    await to("bell")
    await act(0,"share",0)
    for(const [k,symbol] of [..."VKMLZOS"].entries()){
     const j=(await me(1)).tiles.indexOf(symbol)
     if(k!==j) await act(1,"swap",[k,j])
    }
    await to("forms")
    for(const key of "BDCE") await act(2,"files",key)
    for(const key of "CD") await act(3,"conflict",key)
    await talk("seal")
    await to("vote")
    await vote("hearing")
    await to("end")
    const windows=process.env.WINDOWS==="1";
    if(windows && end!=="C") {
      assert.deepEqual((await tv()).shore.windows.pages,[null]);
      await act(1,"imprint",prints[0].marks,0);
    }
    const task=(await me(0)).contest.quizzes[0]
    const labels=["Lístek 41","Poukaz 81","Žádost 63"]
    await act(0,"submit",labels.map(x=>task.options.indexOf(x)),0)
    assert.ok((await recover(0)).shore.contest.quizzes[0].submitted)
    await to("vote")
    await vote("garden")
    await talk("garden")
    await to("valves")
    await Promise.all([0,2,0,1,1,3].map((v,i)=>act(i,"valve",v,i)))
    await advance()
    await act(3,"valve",2,3)
    await advance()
    await act(3,"valve",1,3)
    await advance()
    await act(1,"slide",1,0)
    await act(2,"flip",null,1)
    await act(3,"slide",2,1)
    await to("vote")
    await vote(end==="C"?"well":"supply")
    await talk("mine")
    await to("rings")
    await act(0,"disc",6,1)
    await act(2,"inspect","7/6")
    await to("vote")
    await vote("bell")
    if(windows && end!=="C"){
      await to("supply")
      await act(2,"imprint",prints[1].marks,1)
    }
    await to("hall")
    await advance()
    assert.ok((await tv()).shore.council.documents.every(t=>!t))
    const owner=await recover(2)
    assert.ok(owner.shore.council.documents[2])
    await Promise.all([0,1,3].map(i=>act(i,"present","ABCDEF"[i])))
    await advance()
    for(const i of [4,5,2]){
     await act(0,"call","ABCDEF"[i])
     await act(i,"present","ABCDEF"[i])
    }
    await advance()
    for(const [i,key] of [..."FCE"].entries()) await act(i,"cite",key)
    await talk("chair")
    await advance()
    await Promise.all([1,5].map(i=>act(i,"rotate",1,i)))
    await Promise.all([1,3,2,5,6,4].map((cell,i)=>act(i,"place",cell,i)))
    assert.ok((await recover(5)).shore.solved)
    await advance()
    await act(2,"cut","4/5")
    await talk("debate")
    if(windows && end!=="C") {
      await act(0,"imprint",prints[2].marks,2);
      assert.equal((await tv()).shore.windows.after,undefined);
    }
    await advance()
    await vote(end)
    if(end==="B"){
     await advance()
     await vote("delta")
    }
    await to("photo")
    const move=async (i,op,value,part,version)=> {
     const q=await me(i)
     return req("shore",{op,value,code,token:players[i].token,step:q.step,revision:q.revision,part,version,id:String(++id).padStart(24,"0")})
    }
    await Promise.all(players.map(async(_,i)=>{
     const t=(await me(i)).album.pieces[i]
     await move(i,"mount",t.image,i,t.version)
    }))
    await to("reflection")
    await act(1,"detail",[.75,.3])
    await advance()
    await Promise.all(players.map((_,i)=>move(i,"propose",end==="C"?"window":"bulb",null,null)))

    await talk("portrait")
    await to("lights")
    await Promise.all(players.map((_,i)=>act(i,"sendRows")))
    const rows=await Promise.all(players.map(async(_,i)=>(await me(i)).lights.inbox))
    for(const [i,[top,bottom]] of rows.entries()) await move(i,"light",top.bits+(bottom.bits<<2),null,0)
    await advance()
    const mine=(await recover(0)).shore
    assert.equal(mine.step,"table")
    assert.equal(Object.keys(mine.talk).length,7)
    assert.equal((await me(1)).talk,undefined)
    assert.equal((await tv()).shore.talk,undefined)
    await to("exam")
    for(const k of [3,4]) await Promise.all(players.map((_,i)=>act(i,"submit",null,k)))
    await to("awards")
    await to("credits")
    const credits=(await tv()).shore
    assert.equal(credits.council.ending,end)
    assert.equal(credits.contest.scores[0].points[2],20)
    assert.equal(credits.contest.winner,0)
    assert.equal(credits.talk,undefined)
    const errors=[]
    async function open(width,height,player=false) {
     const p=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"})
     p.setDefaultTimeout(10000)
     p.on("pageerror",e=>errors.push(e.message))
     if(player) await p.addInitScript(s=>sessionStorage.setItem("game",JSON.stringify(s)),{code,token:players[0].token})
     await p.goto(player?url:url+"/tv#"+code+"-"+tvKey)
     await p.locator(".shore[data-step=credits]").waitFor()
     await p.locator(".lmVista img").evaluate(img=>img.decode())
     return p
    }
    async function shot(p,kind){
     await p.evaluate(()=>document.fonts.ready)
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     if(process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+"/"+end+"-"+kind+".png",fullPage:true})
    }
    const [screen,phone]=await Promise.all([open(1366,768),open(360,780,true)])
    assert.equal(await screen.locator(".twPrivate").count(),0)
    assert.equal(await screen.locator(".lmVista img").getAttribute("src"),"/shore/luma/"+({A:"quiet",B:"shift",C:"wait"}[end])+".svg")
    await shot(screen,"tv")
    await shot(phone,"phone")
    if(windows) {
      if(end==="C"){
        assert.deepEqual(credits.windows.pages,[null,null,null]);
        await postcard(phone,"before");
        for(let i=0;i<3;i++) await inspect(phone,i,{prefix:end,refresh:i===0,touch:i===1});
      } else {
        assert.deepEqual(credits.windows.pages.map(p=>p.by),[1,2,0]);
      }
      await letter(screen,end);
      await postcard(screen,end);
      await letter(phone,end+"-phone");
      assert.equal((await tv()).shore.contest.winner,0);
    }
    await phone.getByRole("button",{name:"Moje rozhovory a vzkazy"}).click()
    const list=phone.locator(".twList button")
    assert.equal(await list.count(),7)
    for(const person of await list.all()) {
     await person.click()
     await phone.locator(".twLetter blockquote").waitFor()
    }
    await phone.getByRole("button",{name:"Mira",exact:true}).click()
    await shot(phone,"letters")
    assert.deepEqual(errors,[])
    await Promise.all([screen.close(),phone.close()])
    console.log("PASS ending",end,"TV, recovered phone, private conversations and contest")
  }
} finally { await browser.close() }
