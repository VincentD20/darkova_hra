import { finalShots } from "./farewell";
import { useEffect, useRef, useState } from "react";
import { makeSound, locationSound, shoreCue } from "./shore-sound";
import { memoriesFor, scenes } from "./shore-story";
import { stops, districtCounts, objective } from "./shore-map";
import { labels } from "./council";

const panoramas={
  gift:"gift", night:"night", boat:"boat", keys:"keys", today:"festival", iva:"ticket",
  echo:"boat", seal:"letter", end:"ticket", office:"letter", delivered:"festival",
  chair:"chair", trainResult:"train", homecoming:"festival", mailReturn:"letter",
  table:"table",
};
export function panorama(q) {
  return q.step==="credits"?finalShots[q.council.ending].art:panoramas[q.step];
}
const sections=[
  ["Přístav","Najděte důvod, proč Iva nesmí domů."],
  ["Pošta","Rozdělte se na tři cesty a vraťte se k hodinám."],
  ["Údolí","Zjistěte, jak spolu souvisejí příděly vody a otisk na zvonu."],
  ["Sněmovna","Prověřte sedmý hlas a rozhodněte o správě města."],
  ["Album","Najděte důkaz, který čtečka na snímku přehlédla."],
  ["Návrat","Podívejte se, co se po vaší cestě změnilo."],
];
function chapter(q) {
  if(["homecoming","mailReturn","lights","table","credits","exam","tiebreak","awards"].includes(q.step)) return 5;
  if(["studio","photo","reflection","develop","portrait","sleeve"].includes(q.step)) return 4;
  if(q.council) return 3;
  if(q.valley || q.step==="scraps") return 2;
  if(q.post || q.mailVote || q.step==="delivered") return 1;
  return 0;
}
function Chart({q,me,city,detail}) {
  const groups=districtCounts(q,me);
  const pins=city?groups:stops(q);
  const focus=pins.find(pin=>pin.active);
  const frame=useRef(null);
  const [width,height]=city?[1000,620]:[1200,681];
  useEffect(()=>{
    const box=frame.current;
    if(!detail) return;
    box.scrollLeft=box.scrollWidth*(focus?.x/width || .5)-box.clientWidth/2;
    box.scrollTop=box.scrollHeight*(focus?.y/height || .5)-box.clientHeight/2;
  },[detail,city]);
  return <>
    <div ref={frame} className={"lmMap"+(detail?" zoom":"")} tabIndex={0}>
      <div className="rvChart" style={{"--ratio":width/height}}>
        <img src={"/shore/"+(city?"posta-mesto":"luma")+".svg"} alt={city?"Hodiny, tržnice, loděnice a skleníky":"Řeka, ostrovy a doly"}/>
        <svg aria-hidden="true" viewBox={"0 0 "+width+" "+height}>
          {pins.map(pin=><g key={pin.name} transform={`translate(${pin.x} ${pin.y})`}>
            {pin.active && <circle className="rvHere" r="44" stroke="#ffe0a6" strokeWidth="5" fill="none"/>}
            {city?<><circle r="35" stroke={pin.active?"#ffcf85":"#b9d9cf"} strokeWidth="5" fill={pin.done?"#206955":"#0a1c2c"}/>
              <text y="15" fontSize="44" fontWeight="bold" textAnchor="middle" fill="#ffefcc">{pin.count}</text></>:
              <circle r="35" stroke={pin.active?"#ffdb93":"#90d9c6"} strokeWidth="5" fill="none" strokeDasharray={pin.active?"none":"8 6"}/>}
          </g>)}
        </svg>
      </div>
    </div>
    {city && groups.length>0 && <div className="lmFacts">{groups.map(g=><span key={g.name}>
      {g.active?"Tady jsi · ":""}{g.name} · {g.count}{g.done?" ✓":""}</span>)}</div>}
  </>;
}
function Journal({q,index,me}) {
  const [detail,setDetail]=useState(false);
  const [city,setCity]=useState(index===1);
  const v=q.valley??q.council;
  const memories=memoriesFor(q);
  const [book,showBook]=useState(false);
  const facts=[
    q.lights?.docked && "Poslední loď je u mola.",
    q.decision && (q.decision==="ferry"?"Iva se vrátila přívozem.":"Kniha zůstala celá pro slyšení."),
    q.delivery && (q.delivery==="window"?"Zásilky čekají u okénka.":"Marta nosí zásilky v brašně."),
    v?.water && (v.water==="well"?"Voda ze studny.":"Vodu vozí cisterny."),
    v?.metal && (v.metal==="melt"?"Zvon se roztavil na ložisko.":"Zvon zůstal celý."),
    q.council?.ending && "Správa města · "+labels.verdict[q.council.ending],
    q.council?.train && "Poslední vlak · "+labels.train[q.council.train],
    q.album?.print && (q.album.print==="window"?"Snímek u výlohy.":"Ema sedí mezi dcerami."),
  ].filter(Boolean);
  return <>
    {memories.length>0 && <button className="lmStory" onClick={()=>showBook(!book)}>
      {book?"Zpět na mapu":"Připomenout vyprávění"}</button>}
    {book ? <div className="lmMemories">{memories.map(key=><section key={key}>
      <small>{scenes[key][2]}</small><p>{scenes[key][3]}</p>
    </section>)}</div> : <>
    <div className="shChoices">
      <button aria-pressed={!city} onClick={()=>setCity(false)}>Povodí Lumy</button>
      {q.withPost && <button aria-pressed={city} onClick={()=>setCity(true)}>Ulice přístavu</button>}
      <button aria-pressed={detail} onClick={()=>setDetail(!detail)}>{detail?"Oddálit":"Přiblížit"}</button>
    </div>
    <Chart q={q} me={me} city={city} detail={detail} key={String(city)+detail}/>
    </>}
    <strong>{sections[index][0]} · {stops(q)[0].name}</strong>
    <p>{objective(q,sections[index][1])}</p>
    {!!facts.length && <div className="lmFacts">{facts.map(t=><span key={t}>{t}</span>)}</div>}
  </>;
}

// Only public scene copy can be spoken. Never read a hand, a choice, a
// personal card or a private interview into the room.
function transcript(q) {
  if ((!panorama(q) && !["mail","hall","ruling","debate","scraps","studio","sleeve","portrait","road"].includes(q.step)) ||
      q.step==="credits") return "";
  const scope=document.querySelector(".shore article.vyScene>div, .shore article:not(.vyScene)");
  if (!scope) return "";
  return [...scope.querySelectorAll(":scope > h1,:scope > .shLine,:scope > p:not([role])")]
    .filter(node=>!node.querySelector("button") && !node.classList.contains("private"))
    .map(node=>node.textContent.trim()).join(" ");
}

export default function ShoreTools({s,leave,canPause,pause,posting}) {
  const q=s.shore, index=chapter(q), me=s.players[s.me];
  const [panel,setPanel]=useState(""), [level,setLevel]=useState(55), [enabled,enable]=useState(false);
  const [notice,setNotice]=useState(""), [quiet,motion]=useState(false);
  const [speaking,speak]=useState(false), [voice,setVoice]=useState(null);
  const modal=useRef(null), audio=useRef(null), previous=useRef(null), speech=useRef(null);
  function stopVoice() {
    if (!speech.current) return;
    speech.current=null;
    window.speechSynthesis?.cancel();
    speak(false);
  }
  function silence() {
    const current=audio.current;
    audio.current=null;
    if(current) {
      current.sound.silence();
      current.ctx.close().catch(()=>{});
    }
    enable(false);
  }
  function toggle() {
    if(audio.current) return silence();
    setNotice("");
    try {
      const ctx=new AudioContext(), sound=makeSound(ctx);
      audio.current={ctx,sound};
      ctx.resume().then(()=>{
        if (audio.current?.ctx!==ctx || document.hidden) return;
        enable(true);
        if (!previous.current?.paused) {
          sound.volume(level);
          sound.ambient(locationSound(previous.current?.shore??q));
          sound.cue("china");
        }
      }).catch(()=>{silence();setNotice("Zvuk se nepodařilo spustit. Zkus to znovu.");});
    } catch { setNotice("Toto zařízení nepodporuje zvukové efekty."); }
  }
  function read() {
    if(speech.current) return stopVoice();
    const text=transcript(q);
    if(!text || !voice) return;
    const item=new SpeechSynthesisUtterance(text);
    speech.current=item; item.voice=voice; item.lang="cs-CZ"; item.rate=.94;
    function end() {
      if(speech.current===item){speech.current=null;speak(false);}
    }
    item.onend=end;
    item.onerror=()=>{if(speech.current===item){end();setNotice("Předčítání se nepodařilo spustit.");}};
    speak(true);
    window.speechSynthesis.speak(item);
    modal.current.close();
  }
  useEffect(()=>{
    try {
      motion(localStorage.motion==="off");
      const saved=Number(localStorage.getItem("luma-level")??55);
      if(Number.isFinite(saved) && saved>=0 && saved<=100) setLevel(saved);
    } catch {}
    const engine=window.speechSynthesis;
    const update=()=>setVoice(engine?.getVoices().find(v=>v.localService && /^cs(-|_|$)/i.test(v.lang))??null);
    update();
    engine?.addEventListener("voiceschanged",update);
    const hide=()=>{if(document.hidden){stopVoice();silence();}};
    document.addEventListener("visibilitychange",hide);
    return ()=>{
      document.removeEventListener("visibilitychange",hide);
      engine?.removeEventListener("voiceschanged",update);
      stopVoice();silence();
    };
  },[]);
  useEffect(()=>{
    const before=previous.current;
    previous.current=s;
    const current=audio.current;
    if (!current || document.hidden) return;
    if (s.paused) {
      if (!before?.paused) {
        current.sound.silence();
        current.ctx.suspend().catch(()=>{if(audio.current===current) silence();});
      }
      return;
    }
    if (before?.paused) {
      current.ctx.resume().catch(()=>{if(audio.current===current) silence();});
      current.sound.volume(level);
    }
    current.sound.ambient(locationSound(q));
    current.sound.cue(shoreCue(before,s));
  },[s]);
  useEffect(()=>{
    stopVoice();
    modal.current?.close();

  },[q.step,s.paused]);
  useEffect(()=>{audio.current?.sound.volume(speaking?level*.24:level);},[speaking,level]);
  function open(type) {
    setPanel(type);setNotice("");modal.current.showModal();
  }
  return <div className="shBar">
    <small className="lmBrand"><svg aria-hidden="true" viewBox="0 0 42 36">
      <path d="M2 25q5-6 10-2t10 0t10 0t9-1M2 31q5-6 10-2t10 0t10 0t9-1M8 18a13 13 0 0 1 26 0M21 1v18m-6-8 6-7 6 7"/>
    </svg><span>{me?.name || (s.admin?"Hostitel":"TV")}</span><b>{sections[index][0]}</b></small>
    <button className="lmIcon" onClick={()=>open("map")} aria-label="Mapa a deník" title="Mapa a deník">
      <svg viewBox="0 0 24 24"><path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17"/></svg>
    </button>
    <button className="lmIcon" aria-label="Zvuk a obraz" title="Zvuk a obraz" data-on={enabled || speaking} onClick={()=>open("settings")}>
      <svg viewBox="0 0 24 24"><path d="M2 9h4l6-5v16l-6-5H2z"/><path d={enabled || speaking?"M16 8q4 4 0 8m3-11q7 7 0 14":"M16 9l6 6m0-6-6 6"}/></svg>
    </button>
    {canPause && <button disabled={posting} onClick={pause}>{s.paused?"Obnovit":"Pauza"}</button>}
    <button onClick={leave}>{s.solo?"Menu":"Odpojit"}</button>
    <dialog ref={modal} className={"lmPanel "+panel} onClose={()=>setPanel("")} aria-labelledby="lmTitle">
      <div className="lmTop"><h2 id="lmTitle">{panel==="map"?"Mapa a deník":"Zvuk a obraz"}</h2>
        <button onClick={()=>modal.current.close()}>Zavřít</button>
      </div>
      {panel==="map" && <Journal q={q} index={index} me={s.me}/>}
      {panel==="settings" && <>
        <p>Jen na tomto zařízení. U společného stolu stačí zapnout zvuk na TV.</p>
        <button aria-pressed={enabled} disabled={s.paused} onClick={toggle}>{enabled?"Vypnout zvuk":"Zapnout zvuk"}</button>
        <label>Hlasitost ruchů · {level} %
          <input type="range" min="0" max="100" value={level} onChange={e=>{
            setLevel(Number(e.target.value));
            try{localStorage.setItem("luma-level",e.target.value);}catch{}
          }}/>
        </label>
        {voice?<button disabled={s.paused || !transcript(q)} onClick={read}>{speaking?"Zastavit předčítání":"Přečíst scénu česky"}</button>:
          <p>Pro předčítání potřebuješ v zařízení nainstalovaný český hlas.</p>}
        {notice && <p role="status">{notice}</p>}
        <label className="lmMotion"><input type="checkbox" checked={quiet} onChange={e=>{
          const off=e.target.checked;motion(off);
          document.documentElement.dataset.motion=off?"off":"on";
          try{localStorage.motion=off?"off":"on";}catch{}
        }}/>Omezit pohyb a přechody</label>
      </>}
    </dialog>
  </div>;
}
