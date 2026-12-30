import { inspect, letter, postcard } from "./windows.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const url = "http://127.0.0.1:" + Number(process.env.PORT || 3000);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" });
const errors = [];
const trip = process.env.TRIP || "campaign";
const campaign=["short","campaign"].includes(trip);
const album=trip==="album" || (campaign && process.env.ALBUM!=="0");
const lights=campaign && process.env.LIGHTS!=="0";
const contest=campaign && process.env.CONTEST==="1";
const n = Number(process.env.PLAYERS || 4);
assert.ok([4,5,6].includes(n));
async function open(width, height, path) {
  const page = await browser.newPage({viewport: {width, height},hasTouch:width<600 && process.env.TOUCH==="1"});
  page.setDefaultTimeout(13000);
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(url + path);
  return page;
}
const button = (p,name) => p.getByRole("button", {name, exact:true});
const title = (p,t) => p.getByRole("heading",{name:t, exact:true}).waitFor();
async function capture(p,name) {
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name);
  if (!process.env.SHOTS) return;
  await mkdir(process.env.SHOTS, {recursive:true});
  await p.screenshot({path: process.env.SHOTS+"/"+name+".png",fullPage:true});
}
try {
  const host = await open(1280,800,"/");
  await host.locator(".menu button").getByText(/HRÁT BEZ PROFILŮ/i).click();
  const code = await host.locator(".invite h2").innerText();
  const tv = await open(1366,768,await host.getByText(/Otevřít TV/).getAttribute("href"));
  const players = await Promise.all(Array.from({length:n},async (_,i) => {
    const p = await open(320+i*25,720,"/?room="+code);
    await p.getByPlaceholder("Tvoje přezdívka").fill(["Ada","Běta","Cyril","Dana","Eva","Fanda"][i]);
    await p.getByText(/Vstoupit do hry/).click();
    await button(p,"Jsem připraven").waitFor();
    return p;
  }));
  const [a,b] = players;
  const windows=process.env.WINDOWS==="1" && campaign;
  const all = [host,tv,...players];
  const destinations={
    "Iva u branky":"iva","Opravte zvonek":"bell","Čí je to podpis?":"forms",
    "Tři nedoručené obálky":"mail","Dvířka pod hodinami":"lock","Šest podpisů":"hall",
    "Poslední políčko":"studio","Světla na řece":"lights",
  };
  async function visit(step) {
    await Promise.all(all.map(p=>p.locator(`[data-step="${step}"] .streets`).waitFor()));
    if (step==="iva") {
      await capture(a,"streets-phone");
      await capture(tv,"streets-tv");
      await button(host,"Pauza").click();
      await see("Pauza u řeky");
      await button(host,"Obnovit").click();
      await Promise.all(all.map(p=>p.locator(".streets").waitFor()));
    }
    await Promise.all(players.map(async (p,i)=>{
      const pins=p.locator(".streetPins button");
      if (step==="parcels") await pins.nth(i===n-1?2:i%2).click();
      if (step==="bell" || step==="forms") {
        const hint=await p.locator(".streetGoal p").innerText();
        await pins.nth(/strážce|doklad/.test(hint)?0:/Promítač|bydliště/.test(hint)?1:2).click();
      }
      const action=p.locator(".streetPad .interact");
      if (await action.innerText()==="Dojít ke značce") await action.click();
      await p.locator(".streetPad").getByText("Jsi na místě").waitFor({timeout:30000});
      await action.click();
      await p.locator(".streets").waitFor({state:"detached"}).catch(async e=>{
        console.error(step,i,await p.locator(".streetGoal").innerText()); throw e;
      });
    }));
    console.log("OK walk",step);
  }
  const see = async t => {
    if(destinations[t]) await visit(destinations[t]);
    await Promise.all(all.map(p=>title(p,t)));
    for(const p of all) assert.equal(await p.locator(".shore h1").count(),1,t);
    console.log("OK", t);
  };
  async function next(t) {
    await Promise.all(players.map(p=>button(p,"Můžeme dál").click()));
    await button(host,"Pokračovat →").click();
    await see(t);
  }
  await host.locator(".present").nth(n-1).waitFor();
  await host.getByText("Archiv · Druhý břeh").click();
  await host.locator(".shoreInvite select").selectOption(trip);
  if(campaign) {
    await host.getByLabel(/Světla na řece/).setChecked(lights);
    await host.getByLabel("Album · záhada fotografie").setChecked(album);
    await host.locator(".shoreInvite details").getByLabel("Soutěž o dárek").setChecked(contest);
  }
  await button(host,"Vyplout na Druhý břeh").click();
  const click = async (p,label) => {
      const result = p.waitForResponse(r => r.url().endsWith("/api") &&
        r.request().postDataJSON().action==="shore");
      await button(p,label).click();
      const response = await result;
      assert.equal(response.status(),200,label+" / "+(await response.json()).error);
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    };
  const memories=process.env.MEMORIES==="1" && trip==="campaign" && album;
  async function chat(key,later=false) {
    if(!memories) return;
    const invite=a.locator(".twInvite");
    await invite.waitFor();
    assert.equal(await tv.locator(".twPrivate").count(),0);
    if(later) assert.equal(await b.locator(".twPrivate").count(),0);
    const open=()=>invite.click();
    await open();
    const box=a.locator(".twTalk[open]");
    if(!later) {
      await box.locator(".twQuestion").first().click();
      await box.locator(".twExchange blockquote").waitFor();
      await box.locator(".twExchange button:not(.twQuestion)").last().click();
      await box.getByText(/Rozhovor je uložený/).waitFor();
    } else {
      await box.locator(".twAgain").waitFor();
      if(process.env.SHOTS) await a.screenshot({path:process.env.SHOTS+"/later-"+key+".png"});
      await box.locator(".twAgain button").first().click();
      await box.getByText("Uloženo v tvém rozhovoru.").waitFor();
      if(key==="iva") {
        await a.reload();
        await open();
        await box.getByText("Uloženo v tvém rozhovoru.").waitFor();
      }
      assert.ok(await box.evaluate(el=>el.clientWidth>=el.scrollWidth));
      console.log("OK private reunion",key);
    }
    await button(a,"Zavřít").click();
  }
  const standalone=["council","councilDry"].includes(trip);
  if (!standalone && !["post","valley","album"].includes(trip)) {
    await see("Druhý břeh");
    await capture(tv,"river");
    await capture(a,"phone");
    await next("Iva u branky");
    await chat("iva");
    await next("Opravte zvonek");
    await capture(tv,"tiles");
    await capture(a,"clue");
    assert.equal(await tv.locator(".shCards").count(),0);
    assert.equal((await Promise.all(players.map(p=>p.locator(".shCards p").count()))).reduce((x,y)=>x+y),6);
    for (const [i,name] of ["Vlna","Klíč","Měsíc","List","Zvon","Oko","Slunce"].entries()){
      const p=players[i%n];
      if (i) await p.locator(".shTiles button").nth(i-1).waitFor();
      const row=p.locator(".shTiles button");
      if (await row.nth(i).innerText()===name) continue;
      await row.nth(i).click();
      await button(p,name).click();
      await Promise.all(players.map(x=>x.waitForFunction(([i,name])=>document.querySelectorAll(".shTiles button")[i]?.innerText===name,[i,name])));
    }
    await next("Dvě bliknutí");
    await next("Čí je to podpis?");
    await capture(a,"forms");
    for (const [k,word] of ["BDCE","DC"].entries()){
      for (const c of word) {
        const row = a.locator(".shRow").nth(k);
        await button(row,c).click();
        await row.locator(".shSlots").getByText(c).waitFor();
      }
    }
    await next("Jediná pečeť");
    await chat("seal");
    await next("Kam s pečetí?");
    const choice=n===5?"Slyšení":"Převoz";
    await button(a,choice).click();
    await a.getByText(/Tvůj hlas je uložený/).waitFor();
    await a.reload();
    await a.getByText(/Tvůj hlas je uložený/).waitFor();
    assert.equal(await b.getByText(/Tvůj hlas je uložený/).count(),0);
    await Promise.all(players.slice(1).map(p=>button(p,choice).click()));
    await see("Za brankou");
    if (choice==="Převoz") {
      await b.getByText(/Kancelář ·/).click();
      await b.getByText(/Kancelář opisuje/).waitFor();
      await b.getByText(/Celnice ·/).click();
    }
    await next("Značka na cisterně");
    await host.reload();
    await see("Značka na cisterně");
    await chat("iva",true);
    await capture(tv,"end");
    if(windows) await inspect(a,0,{refresh:true});
  }
  if (["post","both","campaign"].includes(trip)) {
    if (trip!=="post") await next("Tři nedoručené obálky");
    else await see("Tři nedoručené obálky");
    await next("Vyberte si cestu");
    const routes=["Tržnice","Loděnice","Skleníky"];
    await Promise.all(players.slice(0,-1).map((p,i)=>click(p,routes[i%2])));
    assert.equal(await host.locator(".shGo").count(),0);
    const c=players.at(-1);
    await click(c,routes[2]);
    await button(a,"Můžeme dál").waitFor();
    await button(a,"Můžeme dál").click();
    await button(a,"✓ Čekám • zrušit").waitFor();
    await click(players[2],"Skleníky");
    await button(a,"Můžeme dál").waitFor();
    await click(players[2],"Tržnice");
    await Promise.all(players.map(p=>p.locator(".pmRoutes > div").nth(0).getByText(/Cyril/).waitFor()));
    await host.locator(".pmRoutes > div").nth(0).getByText(/Cyril/).waitFor();
    await tv.locator(".pmRoutes > div").nth(0).getByText(/Cyril/).waitFor();
    await capture(tv,"paths");
    await capture(a,"paths-phone");
    for(const p of [a,tv]) {
      await button(p,"Mapa a deník").click();
      await p.locator(".rvChart img").evaluate(img=>img.decode());
      assert.equal(await p.locator(".rvChart text").count(),3);
      assert.equal((await p.locator(".rvChart text").allTextContents()).reduce((sum,t)=>sum+Number(t),0),n);
      assert.equal(await p.locator(".rvHere").count(),p===a?1:0);
      await capture(p,p===a?"districts-phone":"districts");
      await button(p,"Zavřít").click();
    }
    await Promise.all(players.map(p=>button(p,"Můžeme dál").click()));
    await button(host,"Pokračovat →").click();
    await visit("parcels");
    await Promise.all([title(a,"Mouka na rukávu"),title(b,"Kladívko pod stolem"),title(c,"Strom na kolečkách"),title(tv,"Zásilky na cestě")]);
    await Promise.all([capture(a,"market"),capture(b,"clock"),capture(c,"garden")]);
    if(process.env.EXPLORE==="1") {
      const touch=(p,name)=>button(p,name).click();
      const shot=async(p,id)=>{
        assert.ok(await p.locator(".lnPanel").evaluate(el=>el.scrollWidth<=el.clientWidth+1),id);
        if(process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+"/"+id+".png"});
      };
      const three=[a,b,c];
      await Promise.all(three.map(async(p,i)=>{
        await touch(p,"Prozkoumat okolí");
        await p.locator(".lnStreet").waitFor();
        await shot(p,"ulice"+i);
        await touch(p,["3 · Závěs","3 · Okénko","3 · Citroník"][i]);
        await p.locator(".lnDetail").waitFor();
        await touch(p,"Zpět do ulice");
        await touch(p,["2 · Vývěska","2 · Lodní deník","2 · Sešit"][i]);
        await click(p,"Poslat vzkaz · "+["Loděnice","Skleníky","Tržnice"][i]);
        await touch(p,"Zpět do ulice");
        await p.getByText(/čeká vzkaz/).waitFor();
        await touch(p,["1 · Váha","1 · Můstek","1 · Zrcadla"][i]);
        await shot(p,"mechanismus"+i);
      }));
      for(let j=0;j<3;j++) await a.getByRole("slider").first().press("ArrowRight");
      await a.getByRole("slider").last().press("ArrowLeft");
      const blue=await button(b,"Modrá").boundingBox();
      const cx=blue.x+blue.width/2, cy=blue.y+blue.height/2;
      if(process.env.TOUCH==="1") {
        const session=await b.context().newCDPSession(b);
        const point=y=>[{x:cx,y}];
        await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:point(cy)});
        await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:point(cy+blue.height/3)});
        await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
        await session.detach();
      } else {
        await b.mouse.move(cx,cy);
        await b.mouse.down();
        await b.mouse.move(cx,cy+blue.height/3,{steps:5});
        await b.mouse.up();
      }
      await b.waitForFunction(()=>parseFloat(document.querySelector('.lnBoat[aria-label="Modrá"]').style.top)>10);
      for(const [name,move,steps] of [["Červená","Doprava",2],["Modrá","Dolů",2],
        ["Zlatá","Doprava",2],["Zelená","Doleva",2],["Fialová","Nahoru",2],["Zlatá","Doprava",2]]) {
        await touch(b,name);
        for(let j=0;j<steps;j++) await touch(b,move);
      }
      await touch(c,"Zrcadlo 1");
      await c.reload();
      await touch(c,"Prozkoumat okolí");
      await touch(c,"Prohlédnout · Zrcadla");
      await c.locator(".lnMirror[aria-label='Zrcadlo 1'][aria-pressed=true]").waitFor();
      for(const i of [2,3,4]) await touch(c,"Zrcadlo "+i);
      await Promise.all(three.map(async(p,i)=>{
        const take="Vzít do kina · "+["Filmový kotouč","Lampa","Čočka"][i];
        await button(p,take).waitFor();
        await shot(p,"hotovo"+i);
        await click(p,take);
        await p.getByText("Váš tým našel součástku").waitFor();
        await touch(p,"Zavřít");
      }));
      await Promise.all(all.map(p=>button(p,"▶ Kino pod hodinami").waitFor()));
      for(const p of [tv,a]) {
        await touch(p,"▶ Kino pod hodinami");
        for(let j=0;j<4;j++) {
          await shot(p,"film-"+(p===tv?"tv":"mobil")+j);
          await touch(p,j<3?"Další záběr":"Zpět do hry");
        }
      }
      console.log("OK Průzkum, vzkazy, obnova, tři nálezy a kino");
    }
    await Promise.all([click(a,"Vpravo ↷"),click(b,"D"),click(c,"K · 2×4")]);
    await c.reload();
    await button(c,"Couvnout").waitFor();
    const press=async(p,keys)=>{ for(const k of keys) await click(p,k); };
    await Promise.all([
      press(a,["P","Ů","D","A"]), press(b,["O","K"]),
      press(c,["Couvnout","D · 3×3","V · 2×3","Ů · 4×3","R · 2×4","Cíl · 2×3"]),
    ]);
    await Promise.all(players.map((p,i)=>click(p,p===c?"Řízek":i%2?"Dopis":"Knoflík")));
    await next("Dvířka pod hodinami");
    await capture(a,"doors");
    await Promise.all([press(a,[..."2590"]),press(b,[..."5063"]),press(c,[..."2043"])]);
    await a.locator(".pmStamp").waitFor({state:"detached"});
    await tv.getByText(/Které jediné číslo/).waitFor();
    await capture(tv,"shared-lock");
    await click(a,"0");
    await next("Vyzvednu si osobně");
    await chat("office");
    await next("Kam pověsit vlaštovku?");
    await Promise.all(players.map(p=>click(p,n===5?"Okno":"Brašna")));
    await see("Pošta znovu doručuje");
    await chat("office",true);
    await tv.reload();
    await title(tv,"Pošta znovu doručuje");
    await capture(tv,"post-end");
    if(process.env.EXPLORE==="1") await button(tv,"▶ Kino pod hodinami").waitFor();
    if (trip!=="campaign") for(const text of ["Knoflík","Dopis","Řízek"]) await tv.getByText(text,{exact:true}).waitFor();
    assert.equal(await tv.getByText(/Deník přístavu/).count(),Number(trip!=="post"));
  }
  if (["campaign","short","valley"].includes(trip)) {
    const first = process.env.FIRST || (n===5 ? "mine" : "garden");
    const garden = "Kdo osolil chleba?", mine = "Hlas uvnitř zvonu";
    const ballot = async (label,heading) => {
      await Promise.all(players.map(p=>click(p,label)));
      await see(heading);
    };
    if (album) await next("Obálka pod lavičkou");
    if (trip === "valley") await see("Stejná značka");
    else await next("Stejná značka");
    await chat("seal",true);
    await capture(tv,"road");
    await next("Kudy se vydáme nejdřív?");
    await ballot(first==="garden"?"Solné zahrady":"Měděné doly",first==="garden"?garden:mine);
    for(const place of first==="garden"?["garden","mine"]:["mine","garden"]) {
      if (place==="garden") {
        await capture(tv,"garden-story");
        await chat("garden");
        await next("Dvanáct kapek");
        await capture(a,"phone-valves");
        const taps = ["A · Domy","B · Lékárna","C · Domy","D · Sady","E · Sady","F · Pekárna"];
        const holders = Array(taps.length).fill(-1);
        for (const [k,p] of players.entries()) {
          for(const [j,label] of taps.entries()) {
            if (await button(p,label).count()) {
              assert.equal(holders[j],-1);
              holders[j]=k;
            }
          }
        }
        assert.ok(holders.every(i=>i>=0));
        await Promise.all(players.map(async (p,i)=>{
          for (const [j,label] of taps.entries()) if (holders[j]===i) await click(p,label);
        }));
        await tv.getByText(/Každý dvůr má/).waitFor();
        await capture(tv,"valves");
        await next("Ještě jedna kapka");
        const d=players[holders[3]];
        await click(d,"D · Lékárna");
        await d.reload();
        await button(d,"Můžeme dál").waitFor();
        await next("Co bude se sazenicemi?");
        await click(d,"D · Sady");
        await next("Jeden podpis, dvě listiny");
        await Promise.all([
          click(a,"Převzetí vody doprava"),
          (async()=>{
            await click(b,"Správa přídělů obrátit");
            await click(b,"Správa přídělů doprava");
            await click(b,"Správa přídělů doprava");
          })(),
        ]);
        await tv.getByText(/Oba otisky/).waitFor();
        await capture(tv,"ledger");
        await next("Kdo bude rozdělovat vodu?");
        await ballot("Dovoz","Druhá cisterna");
        await capture(tv,"import");
        await next(first==="garden"?mine:"Když se síť odmlčí");
      } else {
        await capture(tv,"mine-story");
        await chat("mine");
        await next("Razidlo na zvonu");
        assert.equal(await tv.locator(".shCards").count(),0);
        const notes=await Promise.all(players.map(p=>p.locator(".shCards p").count()));
        assert.equal(notes.reduce((x,y)=>x+y),6);
        assert.equal(await button(a,"Velký doleva").count(),Number(first==="mine"));
        const spin=async (p,label,turns)=>{ for(let i=0;i<turns;i++) await click(p,label); };
        await Promise.all([spin(a,"Velký doleva",first==="mine"?5:0),spin(b,"Malý doprava",6)]);
        await Promise.all(all.map(p=>p.getByText("Velký · 7",{exact:true}).waitFor({state:"attached"})));
        await Promise.all(all.map(p=>p.getByText("Malý · 6",{exact:true}).waitFor()));
        await capture(tv,"rings");
        await capture(a,"phone-rings");
        await click(a,"Ověřit otisk");
        await next("Rok osm");
        await next("Komu patří poslední slova?");
        await ballot(n===5?"Tavba":"Uchování",n===5?"Prázdný provaz":"Ještě jeden úder");
        await capture(tv,"metal");
        await next(first==="mine"?garden:"Když se síť odmlčí");
      }
    }
    await capture(tv,"journal");
    if(windows) await inspect(b,1,{touch:process.env.TOUCH==="1"});
    await tv.getByText(n===5?"Ostrovy mají zálohu.":"Ostrovy zůstaly bez zálohy.",{exact:true}).waitFor();
    if (n===4) {
      await click(a,"Můžeme dál");
      await click(b,"Znovu hlasovat o vodě");
      await Promise.all(all.map(p=>p.getByText(/Posádka požádala/).waitFor()));
      await next("Kdo bude rozdělovat vodu?");
      await ballot("Studna","První směna");
      await next("Když se síť odmlčí");
      await tv.getByText("Ostrovy mají zálohu.",{exact:true}).waitFor();
    }
    await Promise.all(players.map(p=>click(p,"Můžeme dál")));
    await button(host,"Odjet k hrázi →").click();
    await see("Střecha pod hladinou");
    await chat("garden",true);
    await host.reload();
    await see("Střecha pod hladinou");
    await capture(tv,"dam");
    if (trip === "campaign") {
      await tv.getByText("Co jsme zanechali u řeky?").click();
      await tv.getByText(/Knoflík · Dopis · Řízek/).waitFor();
    }
    if (trip==="valley") assert.equal(await host.locator(".shGo").count(),0);
  }
  if (standalone || ["short","campaign"].includes(trip)) {
    if (standalone) await see("Šest podpisů");
    else await next("Šest podpisů");
    await chat("mine",true);
    await tv.locator(".cnScene img").evaluate(img=>img.decode());
    await capture(tv,"hall");
    await next("Sedmý hlas");
    assert.equal(await tv.locator(".cnGrid p").count(),0);
    const holder=async name=>{
      const present=await Promise.all(players.map(p=>button(p,name).count()));
      assert.equal(present.reduce((x,y)=>x+y),1,name);
      return players[present.indexOf(1)];
    };
    for (const id of "ABD") await click(await holder("Předložit "+id),"Předložit "+id);
    await next("Předvolejte svědky");
    for (const id of "EFC") {
      await click(a,"Vyžádat "+id);
      await Promise.all(players.map(p=>p.locator(".cnGrid section").filter({has:p.locator("small").filter({hasText:new RegExp("^"+id)})}).getByText(/na řadě/).waitFor()));
      await click(await holder("Předložit "+id),"Předložit "+id);
    }
    await next("Námitka");
    await capture(tv,"archive");
    for(const id of "FCE") await click(a,"Přidat "+id);
    await next("Na jednu noc");
    await next("Křeslo se šňůrkou");
    await chat("chair");
    await next("Dva okruhy");
    const cells=[1,3,2,5,6,4];
    for (const [k,id] of [..."ABCDEF"].entries()) {
      const owner=await holder("Díl "+id);
      await button(owner,"Díl "+id).click();
      if (k===1 || k===5) await click(owner,"Vpravo ↷");
      await click(owner,"Pole "+cells[k]);
    }
    await tv.getByText("Všechny díly vedou proud.").waitFor();
    await capture(tv,"model");
    await next("Ticho u lůžka");
    await click(a,"Spoj 2/5");
    await a.getByText(/Voda neteče/).waitFor();
    await click(a,"Spoj 4/5");
    await a.reload();
    await a.getByText(/Pumpa běží dál/).waitFor();
    await capture(a,"cut");
    await next("Zpráva z nemocnice");
    await chat("debate");
    await capture(tv,"debate");
    if(windows) await inspect(players[2],2);
    await next("Kdo bude rozhodovat zítra?");
    const dry=standalone ? trip==="councilDry" : n===6;
    assert.equal(await button(a,"Rozdělení").count(),Number(!dry));
    await Promise.all(players.map(p=>click(p,dry?"Obce":n===5?"HARMONY":"Rozdělení")));
    await see("Rozhodnutí Sněmovny");
    await chat("debate",true);
    if (dry) {
      await next("Poslední vlak");
      await Promise.all(players.map(p=>click(p,"Hory")));
      await see("Výpravčí zvedá výpravku");
    }
  }
  if (album) {
    if (trip==="album") await see("Poslední políčko");
    else await next("Poslední políčko");
    await next("Šest útržků");
    assert.equal(await tv.locator(".alPart").count(),0);
    const scraps=[];
    for(const p of players){
      for(const piece of await p.locator(".alTray button").all()) {
        const [x,y]=await piece.locator(".alPart").evaluate(el=>{
          const style=getComputedStyle(el);
          return [parseFloat(style.backgroundPositionX),parseFloat(style.backgroundPositionY)];
        });
        scraps.push({p,piece,slot:x/50+3*y/100+1});
      }
    }
    assert.equal(new Set(scraps.map(x=>x.slot)).size,6);
    await capture(a,"scraps");
    for(const {p,piece,slot} of scraps){
      await piece.click();
      await click(p,"Místo "+slot);
    }
    await tv.locator(".alFrame.complete").waitFor();
    await capture(tv,"photo");
    await next("Koho čtečka přehlédla?");
    const glass=a.locator(".alGlass img");
    const box=await glass.boundingBox();
    await glass.click({position:{x:box.width*.25,y:box.height*.3}});
    await a.locator(".shAlert").waitFor();
    await glass.click({position:{x:box.width*.8,y:box.height*.38}});
    await tv.locator(".alGlass i").waitFor();
    await capture(a,"reflection");
    await next("Jedna skleněná deska");
    const choice=n===5?"U výlohy":"Mezi dcerami";
    const other=choice==="U výlohy"?"Mezi dcerami":"U výlohy";
    await Promise.all(players.map((p,j)=>click(p,j?choice:other)));
    assert.equal(await host.locator(".shGo").count(),0);
    await click(a,choice);
    await click(b,"Můžeme dál");
    await click(a,other);
    await Promise.all(all.map(p=>p.getByText(/Vyslechněte každého/).waitFor()));
    await click(a,choice);
    await Promise.all(all.map(p=>p.getByText(/všichni potvrďte znovu/).waitFor()));
    await next("Po letech");
    await chat("portrait");
    await tv.locator(".alPhoto").evaluate(img=>img.decode());
    await capture(tv,"portrait");
    await next("Tři jména");
    await chat("portrait",true);
  }
  if (standalone || campaign || trip==="album"){
    await next("Cesta zpátky");
    await chat("chair",true);
    if(windows) {await letter(tv,"return");await postcard(a,"return");}
    if (trip==="campaign") {
      await next("Tři vzkazy");
      for(const gift of ["Knoflík","Dopis","Řízek"]) await tv.getByText(gift,{exact:true}).waitFor();
    }
    if(lights) {
      await next("Světla na řece");
      for(const p of [host,tv]) assert.equal(await p.locator(".rvStrip").count(),0);
      await capture(tv,"lights");
      await capture(a,"lamp");
      await Promise.all(players.map(p=>click(p,"Poslat obě zprávy")));
      const incoming=".rvRadio section:nth-child(2) .rvStrip";
      await a.reload();
      const targets=await Promise.all(players.map(async p=>{
        await p.locator(incoming).nth(1).waitFor();
        return p.locator(incoming+" b").evaluateAll(els=>els.map(el=>el.classList.contains("on")));
      }));
      await capture(a,"received");
      const setLamp=async(p,row)=>{
        const keys=p.locator(".rvDial button");
        for (const [k,on] of row.entries()) {
          if((await keys.nth(k).getAttribute("aria-pressed")==="true")!==on) await keys.nth(k).click();
        }
      };
      await setLamp(a,targets[0].map(x=>!x));
      await click(a,"Vyslat signál");
      await Promise.all(players.slice(1).map(async(p,k)=>{
        await setLamp(p,targets[k+1]);
        await click(p,"Vyslat signál");
      }));
      await a.getByText("Zkontroluj obě řady své bóje.").waitFor();
      assert.equal(await host.locator(".shGo").count(),0);
      await capture(tv,"checking");
      await setLamp(a,targets[0]);
      await click(a,"Opravit signál");
      await tv.locator(".rvStage[data-docked=true]").waitFor();
      await tv.evaluate(async()=>{ await Promise.all(document.getAnimations().filter(a=>a.transitionProperty==="transform").map(a=>a.finished)); });
      await capture(tv,"arrival");
      await capture(a,"arrival-phone");
      await tv.reload();
      await tv.locator(".rvStage[data-docked=true]").waitFor();
    }
    await next("Jeden talíř navíc");
    if(memories) {
      await button(a,"Moje rozhovory a vzkazy").click();
      const names=a.locator(".twList button");
      assert.equal(await names.count(),8);
      for(const name of await names.all()){
        await name.click();
        await a.locator(".twPost").waitFor();
      }
      await button(a,"Iva").click();
      if(process.env.SHOTS) await a.screenshot({path:process.env.SHOTS+"/letter-iva.png"});
      await button(a,"Zavřít").click();
    }
    await capture(tv,"table");
    if (contest) {
      await next("Poslední zápis");
      await capture(a,"exam");
      for(const k of [4,5]) await Promise.all(players.map(p=>click(p,"Vynechat záznam "+k)));
      if(!memories) {
        await next("Rozstřel u zdroje");
        await Promise.all(players.map(p=>click(p,"Vynechat záznam 6")));
      }
      await Promise.all(players.map(p=>click(p,"Můžeme dál")));
      await click(host,"Pokračovat →");
      await tv.getByRole("heading",{name:/Dárek získává/}).waitFor();
      const winner=await tv.locator("h1").innerText();
      await host.reload();
      await see(winner);
      await capture(tv,"awards");
    }
    await next("Druhý břeh");
    await host.reload();
    await see("Druhý břeh");
    assert.equal(await host.locator(".shGo").count(),0);
  }
  assert.deepEqual(errors,[]);
  console.log("PASS host + TV +",n,"phones");
} finally {
  await browser.close();
}
