import { useRef, useState } from "react";
import { Panel } from "./explore-view";
import { District } from "./windows-art";
import { cityState, localNews, prints, readsMark } from "./windows";

function Scan({k,city,canPlay,saveKey,onSave}) {
  const {start,path,marks,hint}=prints[k];
  const [points,found]=useState(()=>{
    try {
      const draft=JSON.parse(sessionStorage.getItem(saveKey));
      if(Array.isArray(draft) && draft.length<=3 && draft.every((p,i)=>Array.isArray(p)&&readsMark(k,i,p[0],p[1]))) return draft;
    } catch {}
    return [];
  });
  const [[x,y],focus]=useState(points.at(-1)??start);
  const [help,guide]=useState(false);
  const complete=points.length===3;
  function move(a,b) {
    if(!canPlay || complete) return;
    const p=[Math.max(0,Math.min(520,Math.round(a))),Math.max(0,Math.min(320,Math.round(b)))];
    focus(p);
    if(readsMark(k,points.length,...p)) {
      const next=[...points,p];
      found(next);
      try {sessionStorage.setItem(saveKey,JSON.stringify(next));} catch {}
    }
  }
  function pointer(e) {
    if(!canPlay || complete || !e.isPrimary || e.button>0) return;
    const el=e.currentTarget;
    if(e.type==="pointerdown") el.setPointerCapture(e.pointerId);
    if(!el.hasPointerCapture(e.pointerId)) return;
    const {left,top,width,height}=el.getBoundingClientRect();
    move((e.clientX-left)*520/width,(e.clientY-top)*320/height);
  }
  function arrows(e) {
    const delta={ArrowDown:[0,12],ArrowUp:[0,-12],ArrowLeft:[-12,0],ArrowRight:[12,0]}[e.key];
    if(delta) {e.preventDefault();move(x+delta[0],y+delta[1]);}
  }
  const visible=complete||help;
  return <>
    <svg viewBox="0 0 520 320" className="wiScene" data-scan={canPlay&&!complete}
      tabIndex={canPlay&&!complete?0:undefined} aria-label="Lupa nad obrázkem. Posouvej ji prstem nebo šipkami."
      onPointerDown={pointer} onPointerMove={pointer} onKeyDown={arrows}>
      <District k={k} city={city} id="paper"/>
      {canPlay && <>
        <defs><clipPath id="wiLens"><circle cx={x} cy={y} r={62}/></clipPath></defs>
        {!complete && <path d="M0 0H520V320H0Z" fill="#05172a" opacity=".23"/>}
        <g clipPath={visible?undefined:"url(#wiLens)"}>
          <path d={path} fill="none" stroke="#45211c" strokeWidth="7" strokeLinejoin="round"/>
          <path d={path} fill="none" stroke="#ffe59a" strokeWidth="4" strokeDasharray="9 5"/>
          {marks.map(([a,b],i)=><circle key={i} cx={a} cy={b} r="15" fill="#46242a" stroke="#ffedbc" strokeWidth="4"/>)}
        </g>
        <path transform={`translate(${start.join(" ")})`} d="M-9 -9L9 9M-9 9L9 -9" stroke="#fff4c0" strokeWidth="6"/>
        {marks.slice(0,points.length).map(([a,b],i)=><g key={i} transform={`translate(${a} ${b})`}>
          <circle r="16" fill="#ffda87"/><path d="M-7 0L-2 6 8 -6" stroke="#062e35" strokeWidth="4" fill="none"/>
        </g>)}
        {!complete && <g transform={`translate(${x} ${y})`} fill="none">
          <circle r="64" stroke="#221c24" strokeWidth="7"/><circle r="64" stroke="#ffda88" strokeWidth="3"/>
          <circle r="7" stroke="white" strokeWidth="2"/><circle r="2" fill="white"/>
        </g>}
      </>}
    </svg>
    {!canPlay?<p>Stopy hledá posádka na telefonech. Uložené nálezy uvidíte i tady.</p>:
      complete?<button className="shGo" onClick={()=>onSave(points)}>Odkrýt zápis pro všechny</button>:
      <>
        <div className="wiHint">
          <strong role="status">Značky　{points.length} / 3</strong>
          <button aria-pressed={help} onClick={()=>guide(!help)}>{help?"Skrýt cestu":"Ukázat cestu"}</button>
        </div>
        <p>{help?hint:"Veď střed lupy od křížku po zlaté čáře. Projdi postupně třemi kroužky."}</p>
      </>}
  </>;
}

function Postcard({city,letter}) {
  const card=useRef(null);
  const [error,setError]=useState(false);
  async function save() {
    setError(false);
    try {
      const image=new Image();
      const svg=new XMLSerializer().serializeToString(card.current);
      image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
      await image.decode();
      const canvas=document.createElement("canvas");
      canvas.width=2080; canvas.height=1144;
      canvas.getContext("2d").drawImage(image,0,0,2080,1144);
      const a=document.createElement("a");
      a.download="Luma-"+city.ending+".png";
      a.href=canvas.toDataURL("image/png");
      a.click();
    } catch {setError(true);}
  }
  const title={A:"Pod dohledem HARMONY",B:"Ve správě obcí",C:"Rozdělené pravomoci"}[city.ending];
  return <div className="wiCard">
    <svg ref={card} viewBox="0 0 1600 880" width="1600" height="880" xmlns="http://www.w3.org/2000/svg" aria-label="Pohlednice z Lumy">
      <rect width="1600" height="880" fill="#f3deb5"/>
      <rect x="22" y="22" width="1556" height="836" stroke="#985332" strokeWidth="3" fill="none"/>
      <g textAnchor="middle" fill="#133342" fontFamily="Georgia, serif">
        <text x="800" y="119" fontSize="86">Pozdrav z Lumy</text>
        <text x="800" y="177" fontFamily="monospace" fontSize="28" letterSpacing="5">DRUHÝ BŘEH　 /　 {title.toUpperCase()}</text>
        {prints.map(({place},k)=><g key={place}>
          <svg x={48+506*k} y="222" width="492" height="373" viewBox="0 0 520 320" preserveAspectRatio="xMidYMid slice" overflow="hidden">
            <District k={k} city={city} id={"print"+k}/>
          </svg>
          <text x={294+k*506} y="659" fontSize="36">{[
            city.ferry?"Zlomená pečeť":"Kniha pro slyšení",
            city.water==="well"?"Voda ze studny":"Voda z cisteren",
            city.train==="delta"?"Vlak do delty":city.train==="hills"?"Vlak do hor":city.metal==="melt"?"Opravená pumpa":"Zachovaný zvon",
          ][k]}</text>
        </g>)}
        <path d="M510 715H1090" stroke="#a56c49" strokeWidth="3"/>
        <text x="800" y="796" fontSize="44" fontStyle="italic">{letter?"„Třikrát jsem zaťukala. A někdo zaťukal zpátky.“":"„Ten talíř tu ještě nech.“"}</text>
      </g>
    </svg>
    <button className="shGo" onClick={save}>Uložit pohlednici</button>
    {error && <p role="alert">Obrázek se nepodařilo uložit. Můžeš si pořídit snímek obrazovky.</p>}
  </div>;
}

export default function Windows({s,act,error}) {
  const q=s.shore, {pages,letter,after}=q.windows;
  const [page,go]=useState(null);
  const next=pages.indexOf(null), total=pages.filter(Boolean).length;
  const city=cityState(q), final=!!city.ending;
  const ready=s.players[s.me]?.ready, canPlay=s.me>=0&&!ready;
  const note=pages[page];
  const open=()=>go(next>=0?next:letter?3:pages.length-1);
  return <div className="wiOuter">
    <button className="wiOpen" aria-label="Dům číslo 12" onClick={open}>
      <span aria-hidden="true">⌕</span>
      <span>Dům č. 12 · {total}/3<small>{letter?"Elin příběh":next>=0?"Dobrovolné pátrání":"Další stopa později"}</small></span>
    </button>
    {final && <button onClick={()=>go(4)}>Pohlednice z Lumy</button>}
    {page!==null && <Panel title={page===4?"Pohlednice z Lumy":"Dům č. 12"} close={()=>go(null)}>
      <div className="wiBody">
        <div className="wiTabs">
          {prints.map(({place},i)=><button key={place} disabled={i>=pages.length} aria-pressed={i===page} aria-label={place} onClick={()=>go(i)}>
            {pages[i]?"✓ ":""}{place}</button>)}
          {letter && <button aria-pressed={page===3} onClick={()=>go(3)}>Ela</button>}
          {final && <button aria-pressed={page===4} onClick={()=>go(4)}>Pohlednice</button>}
        </div>
        {error && <div role="alert">{error}</div>}
        {page<3 && <>
          {note?<>
            <svg className="wiScene" viewBox="0 0 520 320" aria-label={prints[page].place}>
              <District k={page} city={city} id="opened"/>
            </svg>
            <small>Zápis z noci povodně · {s.players[note.by].name}</small>
            <p className="shLine">{note.text}</p>
            {letter?<button className="shGo" onClick={()=>go(3)}>Přečíst Elin vzkaz</button>:
              next>=0?<button onClick={()=>go(next)}>Další stopa · {prints[next].place}</button>:
              <p>{pages.length===1?"Další stopu hledejte u studny po návštěvě zahrad a dolů.":"Poslední stopa čeká ve Sněmovně po opravě modelu."}</p>}
          </>:<>
            <small>Kam zmizeli čekající z domu č. 12?</small>
            <Scan k={page} key={page} city={city} canPlay={canPlay}
              saveKey={["luma12",s.code,s.me,page].join("-")} onSave={points=>act("imprint",points,page)}/>
            {ready && <p>Nejdřív zavři okno a zruš své potvrzení.</p>}
          </>}
          <div className="wiNow"><small>{final?"Po návratu":"Dnes"}　/　{prints[page].place}</small>
            <p>{localNews(city)[page]}</p></div>
        </>}
        {page===3 && <div className="wiLetter">
          <svg viewBox="0 0 300 139" aria-hidden="true">
            <path d="M25 121V46L84 6 149 46V121Z" fill="#8c4a34"/>
            <path d="M17 51L84 6 155 51M100 121H280" stroke="#352e32" strokeWidth="7" fill="none"/>
            <rect x="64" y="54" width="43" height="56" fill="#ffda79"/>
            <path d="M85 54V111M64 76H108" stroke="#67332b" strokeWidth="4"/>
            <text x="121" y="82" fontFamily="serif" fontSize="23" fill="#ffe8b7">12</text>
            <path d="M149 67H175V106H256" stroke="#684338" strokeWidth="10" fill="none"/>
            {[209,235,261].map(x=><circle key={x} cx="0" cy="0" transform={"translate("+x+" 67)"} r="6" fill="#a94d32"/>)}
          </svg>
          <blockquote>{letter}</blockquote>
          {after && <p>{after}</p>}
          {final && <button onClick={()=>go(4)}>Prohlédnout pohlednici</button>}
        </div>}
        {page===4 && <Postcard city={city} letter={letter}/>}
      </div>
    </Panel>}
  </div>;
}
