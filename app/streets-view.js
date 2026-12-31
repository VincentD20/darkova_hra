import { useEffect, useState } from "react";
import FestivalMap from "./festival-map";
import {Citizen} from "./odraz-map";
import {districtAt,witnesses} from "./odraz-world";
import Conversation from "./odraz-conversation";
import { inReach,point } from "./plan";

function Landmark({site,index,select}) {
  const {name:label,x,y,icon}=site;
  const name=icon==="iva"?"Iva":label;
  const width=name.length*9+38;
  return <g transform={`translate(${x} ${y})`} onClick={select?e=>{e.stopPropagation();select(index);}:undefined}>
    <ellipse rx="36" ry="17" stroke="#ffe096" strokeWidth="3" fill="#ffb62952"/>
    {icon==="iva" ? <g transform="translate(0 -8)" stroke="#27243c" strokeWidth="2" strokeLinejoin="round">
      <path d="M-9 5V-12H9V5H2V-4H-3V5Z" fill="#27324b"/>
      <path d="M-9 -30L-18 -9L-12 -7L-10 -14L-13 0H14L11 -14L17 -7L21 -13L9 -31Z" fill="#258889"/>
      <circle cy="-40" r="13" fill="#ebb091"/>
      <path d="M-14 -34Q-20 -58 1 -56Q18 -55 14 -33L5 -47Q-2 -40 -14 -40" fill="#e1dfcb"/>
      <path d="M-6 -39v3M5 -39v3M-4 -32h6"/>
      <path d="M-10 -28L8 -26L11 -19L4 -21L-9 -9L-13 -15L-6 -22Z" fill="#ffad47"/>
      <rect x="14" y="-19" width="14" height="9" fill="#fff3c9"/>
    </g> : <g stroke="#633729" strokeWidth="2" fill="#ffdc84">
      <path d="M-16 -32a16 16 0 1 1 32 0Q16 -20 0 -4Q-16 -20 -16 -32"/>
      <circle r="6" cy="-32" fill="#263e50"/>
    </g>}
    <g transform="translate(0 -83)">
      <rect x={-width/2} y="-18" width={width} height="32" fill="#102337" stroke="#ffc477" rx="8"/>
      <text fill="#ffdda3" fontSize="16" y="4">{name}</text>
    </g>
  </g>;
}

export default function Streets({s,act,movement,posting,error,waypoint,read}) {
  const {dir,stick,navigate,following}=movement;
  const {sites,hint,title,arrived,verb}=s.field;
  const me=s.players[s.me];
  const [compact,fold]=useState(false);
  const [picked,pick]=useState(0);
  const [speaker,ask]=useState(null);
  const nearby=s.arc&&me?witnesses(s.field.deck,s.arc.ch,s.arc.resistance).filter(([name,x,y])=>
    !(name==="Ada"&&s.arc.ch===2&&["walking","family","patrol"].includes(s.arc.escort))&&
    inReach(me,point([x,y]),s.field.zone)):[];
  const talking=speaker&&nearby.some(([name])=>name===speaker);
  const reply=talking&&s.arc?.mine?.conversations?.[speaker];
  const job=s.arc?.bakery;
  useEffect(()=>{if(!talking&&speaker)ask(null)},[talking,speaker]);
  const d=me && sites[picked];
  const guide=s.players[s.field.guide];
  const local=me&&s.arc?districtAt(s.field.zone,me):null;
  const near=me && inReach(me,d,s.field.zone??9);
  const inspect=()=>act("streetVisit",picked);
  const go=k=>{
    if(!me || posting) return;
    if(waypoint)return navigate(null);
    if(k===picked && near) return inspect();
    if(following && k===picked) return navigate(null);
    pick(k);
    navigate(sites[k]);
  };
  function release(e) {
    dir.current=[0,0];
    e.currentTarget.style.removeProperty("--pos");
  }
  return <div className="streets">
    <FestivalMap s={{...s,story:{scene:s.field.zone??9,destination:waypoint||d}}} near={near}
      onTarget={me?()=>go(picked):undefined}>
      {s.arc?.ch===20&&s.players.map((p,i)=>p.passenger&&p.deck===s.field.deck&&<g key={i} style={{transform:"translate("+(p.x+28)+"px,"+(p.y+10)+"px)"}} className={s.me===i?"":"odCompanion"}>
        <Citizen i={p.avatar+2}/><text y="-52" fill="#a2ffe3" stroke="#132432" strokeWidth="4" paintOrder="stroke">✚</text>
      </g>)}
      {guide&&<g style={{transform:"translate("+(guide.x+26)+"px,"+(guide.y+6)+"px)"}} className={s.field.guide===s.me?"":"odCompanion"}>
        <Citizen i={11} child/>
        <text y="-41" fill="#ffefae" fontSize="12" stroke="#101c2c" strokeWidth="4" paintOrder="stroke">ADA</text>
      </g>}
      {s.arc?.ping && <circle cx={s.arc.ping.x} cy={s.arc.ping.y} r="61" fill="none" stroke="#ff9477" strokeWidth="6"/>}
      {waypoint&&waypoint.type!=="goal"&&<Landmark site={waypoint}/>}
      {sites.map((site,k)=><Landmark key={k} site={site} index={k} select={me?go:null}/>)}
    </FestivalMap>
    <div className="streetGoal" data-compact={compact||undefined}>
      {s.arc&&<button type="button" className="odFold" aria-label={compact?"Rozbalit úkol":"Sbalit úkol"} aria-expanded={!compact} onClick={()=>fold(!compact)}>{compact?"＋":"−"}</button>}
      {local&&<div className="odLocation">{me.role} · {local}</div>}
      <h1>{waypoint?"Na cestě":title}{s.arc&&d&&<span> → {waypoint?.name||d.name}</span>}</h1>
      {!compact&&<p>{waypoint&&waypoint.type!=="goal"?"Zastav nebo použij vlastní směr pro návrat k hlavní trase.":hint}</p>}
      {s.arc?.mine?.item&&<span className="odCargo">▣ {s.arc.mine.item}</span>}
      {me && s.arc?.ping && <p>{s.arc.ping.text}</p>}
      {me && sites.length>1 && <div className="streetPins">
        {sites.map((site,k)=><button key={k} aria-pressed={k===picked} onClick={()=>{
          if(following) navigate(null);
          pick(k);
        }}>{site.name}</button>)}
      </div>}
      {error && <div role="alert">{error}</div>}
    </div>
    {nearby.length>0&&<div className="odTalk">{reply?<Conversation
      key={speaker} {...{speaker,reply,posting,job,act,read}}
      topics={s.arc.mine.topics?.[speaker]??[]}
      index={witnesses(s.field.deck,s.arc.ch,s.arc.resistance).findIndex(([n])=>n===speaker)+1}
      close={()=>ask(null)}
    />:nearby.map(([name])=><button key={name} disabled={posting} onClick={()=>{
      if(following)navigate(null);
      ask(name);act("listen",name);
    }}>Oslovit · {name}</button>)}</div>}
    {me ? <div className="streetPad">
      <div className="stick" aria-label="Pohyb postavy" onPointerDown={e=>{
        e.currentTarget.setPointerCapture(e.pointerId); stick(e);
      }} onPointerMove={stick} onLostPointerCapture={release} onPointerCancel={release} onPointerUp={release}/>
      <div>
        <span>{waypoint?"Na cestě…":near?"Jsi na místě":following?"Na cestě…":"Páčka nebo WASD"}</span>
        <button className="interact" disabled={posting} onClick={()=>go(picked)}>
          {waypoint?"Zastavit":near?verb:following?"Zastavit":"Dojít ke značce"}</button>
      </div>
    </div> : <div className="streetParty">
      {s.players.map((p,i)=><span key={i} data-here={arrived[i]}>{arrived[i]?"✓ ":""}{p.name}{!p.online?" · offline":""}</span>)}
    </div>}
  </div>;
}
