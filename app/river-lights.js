import { useState } from "react";

const call={
  A:"„Na seznamu už nikdo není,“ hlásí HARMONY. Přes řeku dvakrát blikne okno. Ada ukáže na břeh. „A kdo teda svítí?“",
  B:"Zapisovatel zaklapne knihu. Přes řeku dvakrát blikne okno. „Půjčíte mi tužku?“ zeptá se Ada.",
  C:"„Můžu jet?“ ptá se Ondřej. Věž mu dává zelenou. Ada ho chytí za rukáv. „Počkej. Tamhle někdo dvakrát bliknul.“",
};
export function passenger(q) {
  if(q.council.train==="delta") return "Rin s bedýnkou sazenic";
  if(q.council.train==="hills") return "Nela s kolem od studny";
  return q.decision==="hearing"?"první sousedka ze seznamu":"paní z celnice";
}
export function supper(q) {
  const guest=passenger(q);
  return {
    A:"U branky čeká "+guest+". „Pro kolik osob?“ zeptá se stůl. Iva položí talíř navíc. „Tuhle porci ti hlásit nebudu.“",
    B:"Na prahu stojí "+guest+". Ada napíše do knihy „doma“ a odsune židli. Zapisovatel zůstal venku v dešti. „I pro vás máme místo!“ zavolá Iva.",
    C:"Do kuchyně vejde "+guest+". Stůl nabídne kolonku pro jméno. Ada ji nechá prázdnou. „A jde to i bez toho?“ Stůl podá lžíci.",
  }[q.council.ending];
}
function Beacon({value,index,n,own}) {
  const x=155+index*1290/(n-1), y=517+Math.round(34*Math.sin(index*1.6));
  const color=own?"#8af9db":"#efbd76";
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="147" rx="98" ry="15" fill="#051c2a" opacity=".8"/>
    {value!=null && <g className="rvReflection">
      {[62,42,55,26,38,19].map((w,i)=><path key={i} d={`M${-w+i%2*13} ${162+i*13}h${w*2}`} stroke="#ffce6e" strokeWidth="5" opacity={.75-i*.09}/>)}
    </g>}
    <g className="rvFloat" style={{animationDelay:-index*.83+"s"}}>
      <path d="M-93 99H93L66 145H-66Z" fill="#9a4033" stroke="#061c2a" strokeWidth="7"/>
      <path d="M-80 120H80M-72 130H72" stroke="#edba70" strokeWidth="5"/>
      <path d="M-64 98V-48L0-100L64-48V98Z" stroke={color} strokeWidth="5" fill="#092131"/>
      <path d="M-78-47L0-108L78-47Z" fill={own?"#1e7a70":"#aa563c"} stroke={color} strokeWidth="4"/>
      <text x="0" y="12" fontSize="44" fontWeight="bold" textAnchor="middle" fill="#fff6d2" transform="translate(0 -72)">{index+1}</text>
      {[0,1,2,3].map(k=>{
        const on=!!(value&(1<<k));
        return <g key={k} transform={`translate(${k%2?28:-28} ${k>1?55:-6})`}>
          {on && <circle r="82" fill="url(#rvGlow)"/>}
          <rect x="-21" y="-24" width="42" height="48" rx="8" fill={on?"#fff0a2":"#1c3e4b"} stroke={on?"#ffbb57":"#4e7581"} strokeWidth="3"/>
          {!on && <path d="M-10 0H10" stroke="#92acb4" strokeWidth="5"/>}
        </g>;
      })}
    </g>
  </g>;
}

function Crossing({s}) {
  const q=s.shore, {lamps,docked}=q.lights, ending=q.council.ending;
  return <div className="rvStage" data-docked={docked}>
    <div className="rvSea"><svg viewBox="0 0 1600 788" aria-hidden="true">
      <defs>
        <radialGradient id="rvGlow"><stop stopColor="#fffbb3"/><stop offset=".37" stopColor="#ffa128" stopOpacity=".4"/><stop offset="1" stopColor="#f38939" stopOpacity="0"/></radialGradient>
        <linearGradient id="rvFog"><stop stopColor="#80cfcd" stopOpacity="0"/><stop offset=".53" stopColor="#c3ece9" stopOpacity=".32"/><stop offset="1" stopColor="#80cfcd" stopOpacity="0"/></linearGradient>
      </defs>
      <image href="/shore/luma/reach.svg" x="-1120" width="3840" height="788"/>
      {ending!=="B" && <g className="rvRay" opacity=".42">
        <path d="M982 57L-50 178V314L982 66Z" fill="url(#rvFog)"/>
        <circle cx="982" cy="61" r="52" fill="url(#rvGlow)"/>
      </g>}
      {ending!=="A" && [335,406,462,1253,1355].map((x,i)=><g key={x}>
        <path d={`M${x} 380v-${56+7*i}`} stroke="#0a222c" strokeWidth="8"/>
        <circle cx={x} cy={324-7*i} r="61" fill="url(#rvGlow)"/>
        <circle cx={x} cy={324-7*i} r="8" fill="#ffe5a0"/>
      </g>)}
      <g className="rvMist">
        <path d="M-300 297Q0 376 700 326T1900 286V389H-300Z" fill="url(#rvFog)"/>
        <path d="M-300 384Q500 331 760 383T1900 361V420H-300Z" fill="url(#rvFog)"/>
      </g>
      <g className="rvBoat">
        <image className="rvFloat" href="/shore/luma/ferry.svg" x="106" y="252" width="334" height="212"/>
      </g>
      {lamps.map((value,i)=><Beacon key={i} index={i} n={lamps.length} own={i===s.me} value={value}/>)}
    </svg></div>
    <div className="rvNames">{s.players.map((p,i)=><span key={i} className={lamps[i]!==null?"lit":""}>
      {i+1} · {p.name}</span>)}</div>
  </div>;
}

const position=["Nahoře vlevo","Nahoře vpravo","Dole vlevo","Dole vpravo"];
function Strip({row,bits,name}) {
  return <div className="rvStrip">
    <strong>{name}</strong><span>{row?"Dolní":"Horní"}</span>
    {[0,1].map(k=><b key={k} className={bits&(1<<k)?"on":""} role="img"
      aria-label={position[row*2+k]+(bits&(1<<k)?" svítí":" zhasnuto")}>{bits&(1<<k)?"✦":"−"}</b>)}
  </div>;
}
function Radio({s,act}) {
  const {me,players}=s,l=s.shore.lights;
  const [mask,set]=useState(l.lamps[me]??0);
  const sent=l.lamps[me]===mask;
  return <div className="rvRadio">
    <section>
      <small>Řekni ostatním nebo pošli</small>
      {l.clues.map(c=><Strip key={c.row} {...c} name={players[c.seat].name}/>)}
      <button className="rvShare" disabled={l.sent} onClick={()=>act("sendRows")}>{l.sent?"Obě zprávy doručeny":"Poslat obě zprávy"}</button>
    </section>
    <section>
      <small>Tvoje bóje · {me+1}</small>
      {l.inbox.length>0 && <div aria-live="polite">{l.inbox.map(c=><Strip key={c.row} {...c} name={"Od · "+players[c.from].name}/>)}</div>}
      <div className="rvDial" role="group" aria-label="Čtyři okénka">
        {position.map((label,k)=><button key={label} aria-label={label} aria-pressed={!!(mask&(1<<k))}
          onClick={()=>set(mask^(1<<k))}>{mask&(1<<k)?"✦":"−"}</button>)}
      </div>
      <button className="rvSubmit" disabled={!mask || mask===15 || sent} onClick={()=>act("light",mask)}>
        {sent?"Signál vyslán":l.lamps[me]===null?"Vyslat signál":"Opravit signál"}</button>
      <p role="status">{mask===15?"Aspoň jedno okénko zůstává tmavé.":sent && l.recheck?"Zkontroluj obě řady své bóje.":sent?(l.lamps.includes(null)?"Čekáme na další signály.":"Tvá bóje svítí správně."):!mask && l.inbox.length<2?"Zeptej se, kdo má tvoje řady.":"Hvězda svítí, čárka je tma."}</p>
    </section>
  </div>;
}
export default function RiverLights({s,act}) {
  const q=s.shore,l=q.lights,player=s.me>=0;
  const count=l.lamps.filter(x=>x!=null).length;
  return <article className="rvPage">
    <small>Poslední převoz　/　{count} z {s.players.length} bójí</small>
    <h1>Světla na řece</h1>
    {!player && !l.docked && <div className="shLine">{call[q.council.ending]}</div>}
    <Crossing s={s}/>
    {l.docked?<div className="shLine">Z lodi vystoupí {passenger(q)}. „Jak jste věděli, že tu ještě jsem?“ Ada dvakrát zakryje lucernu rukávem.</div>:
      player?<><p>Proveďte loď mlhou. Získej obě řady od spoluhráčů a rozsviť okénka.</p>
        <Radio key={l.version} s={s} act={act}/></>:
      <p role="status">{count===s.players.length?"Loď zatím nevidí cestu. Na telefonu zjistíte, kdo má zkontrolovat svou bóji.":
        "Proveďte loď mlhou. Každý má na telefonu zprávy pro dva sousedy. Hvězda znamená světlo, čárka tmu."}</p>}
  </article>;
}
