// Render the game's Web Audio graph without opening a microphone or speaker.
import { chromium } from "playwright-core";
import { readFile,writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const src=await readFile(new URL("../app/shore-sound.js",import.meta.url),"utf8");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium"});
const rate=32000;
const passages=[
  ["river","wake",2],["river","chain",1.3],["river","bell",3],
  ["inside","paper",1.2],["inside","stamp",1],["works","switch",1],
  ["stream","water",2],["works","train",2.4],["inside","glass",1],
  ["inside","shutter",1],["river","china",1.6],
];
try {
  const page=await browser.newPage();
  const result=await page.evaluate(async({src,rate,passages,demo})=>{
    const url=URL.createObjectURL(new Blob([src],{type:"text/javascript"}));
    const {makeSound}=await import(url);
    URL.revokeObjectURL(url);
    const stats=[],segments=[];
    async function render(zone,cue,duration,volume,include) {
      const ctx=new OfflineAudioContext(1,Math.round(duration*rate),rate);
      const sound=makeSound(ctx);
      sound.volume(volume);sound.ambient(zone);sound.cue(cue);
      const f=(await ctx.startRendering()).getChannelData(0);
      let peak=0,sum=0;
      for(const sample of f) {peak=Math.max(peak,Math.abs(sample));sum+=sample*sample;}
      stats.push({zone,cue,volume,peak,rms:Math.sqrt(sum/f.length)});
      if(!include || !demo)return;
      const bytes=new DataView(new ArrayBuffer(f.length*2));
      for(let i=0;i<f.length;i++) {
        const fade=Math.min(1,i/(.005*rate),(f.length-1-i)/(.12*rate));
        bytes.setInt16(i*2,Math.round(f[i]*fade*32767),true);
      }
      const data=new Uint8Array(bytes.buffer);
      let binary="";
      for(let j=0;j<data.length;j+=8192) binary+=String.fromCharCode(...data.subarray(j,j+8192));
      segments.push(btoa(binary));
    }
    await render("river","bell",1,0);
    await render("quiet",null,.5,90);
    for(const zone of new Set(passages.map(p=>p[0]))) await render(zone,null,1,100);
    for(const [zone,cue,duration] of passages) {
      await render("quiet",cue,duration,100);
      await render(zone,cue,duration,90,true);
    }
    return {stats,segments};
  },{src,rate,passages,demo:!!process.env.WAV});
  for(const entry of result.stats) {
    const {peak,rms,cue,volume,zone}=entry;
    assert.ok(peak<1,JSON.stringify(entry));
    if(!volume || (!cue && zone==="quiet")) assert.equal(peak,0);
    else assert.ok(rms>.001,JSON.stringify(entry));
  }
  if(process.env.WAV) {
    const data=Buffer.concat(result.segments.map(p=>Buffer.from(p,"base64")));
    const header=Buffer.alloc(44);
    header.write("RIFF");header.writeUInt32LE(36+data.length,4);header.write("WAVEfmt ",8);
    header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);
    header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*2,28);
    header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);
    header.write("data",36);header.writeUInt32LE(data.length,40);
    await writeFile(process.env.WAV,Buffer.concat([header,data]));
  }
  console.log("PASS",result.stats.length,"audio renders, peak",Math.max(...result.stats.map(s=>s.peak)).toFixed(3));
} finally { await browser.close(); }
