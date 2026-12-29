import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { districts } from "./post";
import { boats, compactLog, initialMirrors, maxLog, lanes, mirrors, relics, replay, restored, slide, torque, traceLight } from "./lanes";

const defaults=[[1,3],[],initialMirrors];
const street=k=>"/shore/lanes/"+lanes[k].id+".svg";

export function Panel({title,back,close,children}) {
  const panel=useRef(null);
  useEffect(()=>{
    const node=panel.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  useEffect(()=>{panel.current.scrollTop=0;},[title]);
  return <dialog className="lnPanel" aria-label={title} ref={panel} onCancel={close}>
    <header>
      {back && <button aria-label="Zpět do ulice" onClick={back}>←</button>}
      <h2>{title}</h2>
      <button aria-label="Zavřít" onClick={close}>×</button>
    </header>
    {children}
  </dialog>;
}

function Balance({data,set}) {
  const diff=torque(data)-22;
  return <>
    <svg viewBox="0 0 360 174" className="lnScale" aria-hidden="true">
      <path d="M168 151L182 49L196 151Z" fill="#987056"/>
      <path d="M137 153H229" stroke="#fdc883" strokeWidth="6"/>
      <g style={{transform:"rotate("+diff+"deg)",transformOrigin:"182px 49px"}}>
        <path d="M20 49H340" stroke="#db9b61" strokeWidth="7"/>
        {[1,2,3,4,5].map(i=><g key={i}><circle cx={182+i*29} cy="49" r="4" fill="#123"/>
          <text x={182+i*29} y="35" fill="#fbdea7">{i}</text></g>)}
        {[22,4,3].map((w,i)=>{
          const x=i?182+data[i-1]*29:55;
          return <g key={w} transform={"translate("+x+" 49) rotate("+(-diff)+")"}>
            <path d="M0 0V43" stroke="#e8e4cc" strokeWidth="2"/>
            <rect x={i?-13:-23} y="39" rx="6" width={i?26:46} height="32" fill={["#ebcf92","#ef9961","#78d3c7"][i]}/>
            <text y="61" fill="#072434">{w}</text>
          </g>;
        })}
        <circle cx="182" cy="49" r="8" fill="#fff0bd"/>
      </g>
    </svg>
    <div role="status">{diff===0?"V rovnováze":diff<0?"Táhne doleva":"Táhne doprava"} · {torque(data)} / 22</div>
    {data.map((v,i)=><label className="lnHook" key={i}>Závaží {4-i} · háček {v}
      <input type="range" min="1" max="5" value={v} onChange={e=>set(data.map((old,j)=>j===i?+e.target.value:old))}/>
    </label>)}
    {data[0]===data[1] && <small>Na každý háček patří jen jedno závaží.</small>}
  </>;
}

function Harbour({data,set}) {
  const [id,pick]=useState(0), pos=replay(data), vertical=boats[id][0]==="y";
  const drag=useRef(null);
  function move(i,dir,steps=1) {
    let board=pos;
    const log=[...data];
    while(steps-->0) {
      board=slide(board,i,dir);
      if(!board) break;
      log.push((i+1)*dir);
    }
    if(log.length!==data.length) set(log.length>=maxLog?compactLog(log):log);
  }
  function begin(e,i) {
    if(!e.isPrimary || e.button!==0) return;
    pick(i);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
  }
  function end(e,i) {
    if(drag.current?.id!==e.pointerId) return;
    const delta=boats[i][0]==="y"?e.clientY-drag.current.y:e.clientX-drag.current.x;
    const unit=e.currentTarget.parentElement.clientWidth/6;
    drag.current=null;
    move(i,Math.sign(delta),Math.round(Math.abs(delta)/unit));
  }
  return <>
    <div className="lnGrid lnDock">
      <span className="lnExit">➜</span>
      {boats.map(([axis,lane,size,,,name],i)=>{
        const h=axis==="x";
        return <button key={i} className="lnBoat" aria-label={name} aria-pressed={i===id}
          style={{left:(h?pos[i]:lane)*100/6+"%",top:(h?lane:pos[i])*100/6+"%",
            width:(h?size:1)*100/6+"%",height:(h?1:size)*100/6+"%","--paint":boats[i][4]}}
          onPointerDown={e=>begin(e,i)} onPointerUp={e=>end(e,i)} onPointerCancel={()=>{drag.current=null;}}
          onClick={()=>pick(i)}><span>{i===0?"★":h?"↔":"↕"}</span></button>;
      })}
    </div>
    <div className="lnRow">
      {[-1,1].map((dir,j)=><button key={dir} disabled={!slide(pos,id,dir)}
        onClick={()=>move(id,dir)}>{(vertical?["Nahoru","Dolů"]:["Doleva","Doprava"])[j]}</button>)}
      <button disabled={!data.length} onClick={()=>set(data.slice(0,-1))}>Zpět</button>
    </div>
  </>;
}

function Sunshine({data,set}) {
  const {points,lit}=traceLight(data);
  return <div className="lnGrid lnGlass">
    <span className="lnSun" data-lit={lit}>☀</span>
    {mirrors.map(([x,y],i)=><button key={i} aria-label={"Zrcadlo "+(i+1)} aria-pressed={!!data[i]}
      className="lnMirror" style={{left:x*100/7+"%",top:y*20+"%"}}
      onClick={()=>set(data.map((v,j)=>j===i?1-v:v))}><i/></button>)}
    <svg viewBox="-.5 -.5 7 5" aria-hidden="true">
      <polyline points={points.map(p=>p.join(",")).join(" ")} fill="none" stroke="#ffda62" strokeWidth=".08"/>
    </svg>
  </div>;
}

function Workbench({k,p,act,saveKey}) {
  const [data,change]=useState(defaults[k]);
  useEffect(()=>{
    try {
      const d=JSON.parse(sessionStorage.getItem(saveKey));
      if(Array.isArray(d) && (k===1 ? d.length<=maxLog && replay(d) :
        d.length===defaults[k].length && d.every(v=>k===0?Number.isInteger(v)&&v>=1&&v<=5:v===0||v===1))) change(d);
    } catch {}
  },[saveKey,k]);
  function set(value) {
    change(value);
    try {sessionStorage.setItem(saveKey,JSON.stringify(value));} catch {}
  }
  const Puzzle=[Balance,Harbour,Sunshine][k];
  if(p.relics[k]) return <div className="lnBody"><small>Váš tým našel součástku</small>
    <h3>✓ {relics[k]}</h3>
    <p>{p.relics.every(Boolean)?"Kino je otevřené. Zavři průzkum a pusť si film pod hodinami.":"Zbývající díly hledají ostatní týmy."}</p>
  </div>;
  return <div className="lnBody">
    <p>{lanes[k].goal}</p>
    <Puzzle data={data} set={set}/>
    {restored(k,data) && <button className="shGo" onClick={()=>act("salvage",data)}>Vzít do kina · {relics[k]}</button>}
    {p.tip && <p className="shLine">{lanes[(k+2)%3].clue}</p>}
    <details><summary>Nápověda</summary>{lanes[k].hint}</details>
    <button onClick={()=>set(defaults[k])}>Začít znovu</button>
  </div>;
}

function Collection({found}) {
  return <div className="lnParts" aria-live="polite">{relics.map((name,i)=>
    <span key={i} data-found={found[i]}>{found[i]?"✓":"○"} {name}</span>)}</div>;
}

function Alley({k,p,go}) {
  const lane=lanes[k], scene=useRef(null);
  useLayoutEffect(()=>{
    const el=scene.current;
    el.scrollLeft=(el.scrollWidth-el.clientWidth)/2;
  },[]);
  return <>
    <p>Najděte tři díly promítačky. Posuň obrázek do stran nebo vyber místo dole.</p>
    <div className="lnScroll" ref={scene}>
      <div className="lnStreet" style={{backgroundImage:"url("+street(k)+")"}}>
        {lane.points.map(([x,y],i)=><button className="lnPin" key={i}
          aria-label={"Prohlédnout · "+lane.places[i]} style={{left:x+"%",top:y+"%"}} onClick={()=>go(i)}>
          {(i===0 && p.relics[k])||(i===1 && p.sent)?"✓":i+1}</button>)}
      </div>
    </div>
    <div className="lnRow">{lane.places.map((place,i)=>
      <button key={place} onClick={()=>go(i)}>{i+1} · {place}</button>)}</div>
    {p.tip && <p>✉ {districts[(k+2)%3]} · U místa č. 1 čeká vzkaz.</p>}
    <Collection found={p.relics}/>
    <small>Dobrovolné · bez bodů</small>
  </>;
}

export function Exploration({s,act,error}) {
  const [stop,go]=useState(null), p=s.shore.post, k=p.routes[s.me];
  if(s.me<0) return <><small>Kino pod hodinami · dobrovolný průzkum</small><Collection found={p.relics}/></>;
  const lane=lanes[k];
  if(s.players[s.me].ready) return null;
  const close=()=>go(null);
  return <>
    <button className="lnBanner" aria-label="Prozkoumat okolí" onClick={()=>go(-1)}
      style={{backgroundImage:"linear-gradient(90deg,#082330 12%,#082330c9 52%,transparent),url("+street(k)+")"}}>
      Prozkoumat okolí　{p.relics.filter(Boolean).length}/3
      <small>{p.tip&&!p.relics[k]?"✉ Vzkaz pro vás":"Dobrovolné · kino"}</small>
    </button>
    {stop!==null && <Panel title={stop===-1?lane.title:stop===0?lane.work:lane.places[stop]}
      close={close} back={stop>=0?()=>go(-1):null}>
      {error && <div className="shAlert" role="alert">{error}</div>}
      {stop===-1 && <Alley k={k} p={p} go={go}/>}
      {stop===0 && <Workbench k={k} p={p} act={act} saveKey={["kino",s.code,s.me,k].join("-")}/>}
      {stop>0 && <div className="lnBody">
        <div className="lnDetail" style={{backgroundImage:"url("+street(k)+")",backgroundPosition:lane.points[stop].join("% ")+"%"}}/>
        <p className="shLine">{stop===1?lane.clue:lane.memory}</p>
        {stop===1 && <button className="shGo" disabled={p.sent} onClick={()=>act("tip")}>
          {p.sent?"✓ Odesláno":"Poslat vzkaz"} · {districts[(k+1)%3]}</button>}
      </div>}
    </Panel>}
  </>;
}

const captions=[
  "Na své první promítání si Marta přinesla vlastní židli. Z celého filmu viděla jen klobouk pana pekaře.",
  "„A kdybychom promítali tamhle?“ ukázala na plachtu nad řekou. Promítač se na chvíli zamyslel. Pak otevřel okno.",
  "Na druhém břehu se rozsvítila okna. Když vlaštovka přelétla plátno, zatleskaly oba břehy.",
  "Příští večer nesla Marta židle dvě. „Ta druhá je pro vás, pane pekaři. Ale klobouk si dneska nechte doma.“",
];

function Chair({x}) {
  return <g transform={"translate("+x+" 240)"} stroke="#d59d68" strokeWidth="7" fill="#84462e">
    <path d="M-26 48V-49H26V48M-28 1H28M-26 -34H26"/>
  </g>;
}
function Frame({shot}) {
  return <svg className="lnFrame" aria-hidden="true" viewBox="0 0 760 322">
    <defs>
      <linearGradient id="lnSky" x2="0" y2="1"><stop stopColor="#0d2942"/><stop offset="1" stopColor="#df9260"/></linearGradient>
      <linearGradient id="lnRiver" x2="0" y2="1"><stop stopColor="#417480"/><stop offset="1" stopColor="#0e2432"/></linearGradient>
    </defs>
    <rect width="760" height="322" fill="url(#lnSky)"/>
    <circle cx="629" cy="68" r="37" fill="#ffe1a0"/>
    {Array.from({length:18},(_,i)=><g key={i} transform={"translate("+i*44+" "+(100+i*37%72)+")"}>
      <path d="M0 0L23 -22L45 0V111H0Z" fill={i%2?"#123a49":"#1c4353"}/>
      <path d="M9 10V25M30 10V25M9 37V52M30 37V52" stroke={shot>=2?"#fbd078":"#578087"} strokeWidth="9"/>
    </g>)}
    <rect y="197" width="760" height="125" fill="url(#lnRiver)"/>
    {Array.from({length:58},(_,i)=><path key={i} d={"M"+i*197%760+" "+(203+i*39%117)+"h"+(8+i%6*5)}
      stroke={i%4?"#679da0":"#f5ba78"} strokeWidth="3" opacity=".68"/>)}
    <path d="M0 0Q385 63 760 0" fill="none" stroke="#102333" strokeWidth="5"/>
    <path d="M208 22Q354 51 552 22L562 189Q370 162 198 189Z" fill={shot===1?"#ac9178":"#ffe6b1"}/>
    {shot===0 && <g>
      <rect width="760" height="322" fill="#432834"/>
      <rect x="144" y="12" width="472" height="223" fill="#ffe5ae"/>
      {[0,1].map(i=><path key={i} transform={i?"translate(760 0) scale(-1 1)":""} d="M0 0H212Q210 98 110 196L155 322H0Z" fill="#973f34"/>)}
    </g>}
    {shot!==1 && <g className="lnBird">
      <path d="M316 131L355 94L334 52L390 93L447 82L406 103L438 136L380 108Z" fill="#244754"/>
      <path d="M355 94L390 93L380 108Z" fill="#ba4e32"/>
    </g>}
    {shot===1 && <g>
      <path d="M120 189L210 31L552 32L561 178L120 213Z" fill="#fff3ba" opacity=".5" className="lnBeam"/>
      <path d="M31 288V168H126V291M104 207L164 166V217Z" fill="#081c25"/>
      {[47,116].map(x=><circle key={x} cx={x} cy="132" r="34" stroke="#815646" strokeWidth="6" fill="#0c2531"/>)}
    </g>}
    {shot!==2 && <path d="M0 287H760V322H0Z" fill="#081e2b"/>}
    {shot===0 && <g transform="translate(0 -10)" fill="#0c212a"><circle cx="397" cy="178" r="77"/><path d="M255 322Q249 210 403 210Q540 215 550 322Z"/>
      <rect x="311" y="46" width="170" height="100" rx="28"/><path d="M315 122H480" stroke="#aa5037" strokeWidth="17"/>
      <rect x="249" y="131" width="295" height="24" rx="12"/></g>}
    {shot!==2 && <g transform={"translate("+(shot===1?593:shot===0?364:225)+" 0)"}>
      <Chair x={0}/>
      <path d="M-37 270Q-25 164 0 169Q26 172 37 270Z" fill="#c14c35"/>
      <circle cy="154" r="36" fill="#482c2c"/><circle cx="-31" cy="179" r="14" fill="#482c2c"/>
      <path d="M-31 172l-17 -10v19l32 -17v15Z" fill="#ffce73"/>
      {shot===1 && <path d="M-10 207L-88 151" stroke="#d0653d" strokeWidth="17" strokeLinecap="round"/>}
    </g>}
    {shot===3 && <Chair x={336}/>}
  </svg>;
}
export function Cinema() {
  const [shot,show]=useState(null);
  return <div className="lnFilm">
    <button onClick={()=>show(0)}>▶ Kino pod hodinami</button>
    {shot!==null && <Panel title="Kino pod hodinami" close={()=>show(null)}>
      <Frame key={shot} shot={shot}/>
      <div className="lnBody">
        <small>Martina vzpomínka · {shot+1} / {captions.length}</small>
        <p aria-live="polite" className="shLine">{captions[shot]}</p>
        <div className="lnRow">
          <button disabled={!shot} onClick={()=>show(shot-1)}>Předchozí</button>
          {shot<captions.length-1?<button className="shGo" onClick={()=>show(shot+1)}>Další záběr</button>:
            <button className="shGo" onClick={()=>show(null)}>Zpět do hry</button>}
        </div>
      </div>
    </Panel>}
  </div>;
}
