import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { prints } from "../app/windows.js";

const press=(p,name)=>p.getByRole("button",{name,exact:true}).click();
async function capture(p,name) {
  assert.ok(await p.locator(".wiBody").evaluate(el=>el.scrollWidth<=el.clientWidth+1),name);
  if(process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+"/"+name+".png"});
}
export async function inspect(p,k,{refresh=false,touch=false,prefix=""}={}) {
  await press(p,"Dům číslo 12");
  await press(p,prints[k].place);
  const scene=p.locator(".wiScene[data-scan=true]");
  await scene.waitFor();
  await capture(p,prefix+"find"+k);
  await press(p,"Ukázat cestu");
  const session=touch?await p.context().newCDPSession(p):null;
  for(const [j,[x,y]] of prints[k].marks.entries()){
    await scene.scrollIntoViewIfNeeded();
    const box=await scene.boundingBox();
    const position={x:x*box.width/520,y:y*box.height/320};
    if(touch){
      const tp={x:box.x+position.x,y:box.y+position.y};
      await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:tp.x-33,y:tp.y}]});
      await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[tp]});
      await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    } else await scene.click({position});
    if(j<2) await p.locator(".wiHint strong").filter({hasText:(j+1)+" / 3"}).waitFor();
    if(j===0 && refresh) {
      await p.reload();
      await press(p,"Dům číslo 12");
      await p.locator(".wiHint strong").filter({hasText:"1 / 3"}).waitFor();
    }
    if(j===1) await capture(p,prefix+"path"+k);
  }
  await session?.detach();
  await press(p,"Odkrýt zápis pro všechny");
  await p.locator(".wiBody .shLine").waitFor();
  await capture(p,prefix+"note"+k);
  await press(p,"Zavřít");
}
export async function postcard(p,prefix) {
  await press(p,"Pohlednice z Lumy");
  await p.locator(".wiCard").waitFor();
  await capture(p,prefix+"card");
  const saved=p.waitForEvent("download");
  await press(p,"Uložit pohlednici");
  const download=await saved;
  const data=await readFile(await download.path());
  assert.equal(data.readUInt32BE(16),2080);
  assert.equal(data.readUInt32BE(20),1144);
  assert.ok(data.length>50000);
  if(process.env.SHOTS) await download.saveAs(process.env.SHOTS+"/"+prefix+"postcard.png");
  await press(p,"Zavřít");
}
export async function letter(p,prefix) {
  await p.locator(".wiOpen").filter({hasText:"3/3"}).waitFor();
  await press(p,"Dům číslo 12");
  await p.locator(".wiLetter p").waitFor();
  await capture(p,prefix+"letter");
  await press(p,"Zavřít");
}
