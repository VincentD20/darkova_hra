import { gifts } from "./post";
import { amounts, deeds, dialPairs, drops, gauge, medicine, owners, pipes, proposals, targets, yards } from "./valley";

const letters = "ABCDEF";
const questions = {
  order:"Kudy se vydáme nejdřív?",
  metal:"Komu patří poslední slova?",
  water:"Kdo bude rozdělovat vodu?",
};

export function Costs({ v, topic }) {
  if (topic === "order") return <>
    <p><strong>Solné zahrady</strong>　Nela má měrku, kterou se dá zajistit část razidla v dolech.</p>
    <p><strong>Měděné doly</strong>　Olina dílna má klíč k servisním dvířkům u studny.</p>
  </>;
  if (topic === "metal") return <>
    <p><strong>Tavba</strong>　Ložisko spraví pumpu i pro ostrovy. Poslední nahrávka Oliny sestry navždy zmizí.</p>
    <p><strong>Uchování</strong>　Zvon zůstane celý. Ruční pumpa stačí jen horní obci.</p>
    {v.water==="supply" && <p>Máte dovoz. Zachováte-li zvon, bez změny na studnu zůstanou ostrovy bez zálohy.</p>}
  </>;
  return <>
    <p><strong>Studna</strong>　Místní si vodu rozdělí sami. Místo opravy střechy tržiště budou obsluhovat pumpu.</p>
    <p><strong>Dovoz</strong>　Město přiveze pitnou vodu a zaplatí střechu. Převezme správu přídělů.</p>
    {v.metal==="bell" && <p>Zvon je celý. Jen vlastní studna teď dokáže zajistit zálohu.</p>}
    {v.metal==="melt" && <p>Zálohu už zajistí opravená pumpa.</p>}
  </>;
}

function Result({s,topic}) {
  const {counts,speaker} = s.shore;
  return <small>{speaker != null ? "Pověřený mluvčí · " + s.players[speaker].name :
    Object.entries({...proposals[topic],skip:"Zdržení"}).map(([k,name])=>name+" "+counts[k]).join("　·　")}</small>;
}

function Inlets({ s, act }) {
  const q=s.shore, v=q.valley, order=owners(s.players.length);
  const target=q.step==="divert"?medicine:targets;
  const levels=amounts(v.flow);
  const caption={
    valves:["Dvanáct kapek","Rozdělte vodu přesně podle značek. Každý ventil pošle celou dávku na jedno místo."],
    divert:["Ještě jedna kapka","V lékárně čeká další pacient. Přesměrujte ze sadů jediný ventil. Domy ani pekárna nesmí přijít o vodu."],
    restore:["Co bude se sazenicemi?","Nela si otře ruce. „Tohle byl příděl na zítřejší sadbu.“ Vraťte vodu ze zkoušky do původního rozložení."],
  }[q.step];
  return <div className="vyPuzzle">
    <small>Solné zahrady　/　Studna</small><h1>{caption[0]}</h1>
    <p>{caption[1]}</p>
    <div className="vyYards">{yards.map((yard,k)=>{
      const state=levels[k]===target[k]?"full":levels[k]>target[k]?"over":"";
      return <div key={yard} className={state}>
        <span>{yard}</span>
        <div className="vyFill" style={{"--level":Math.min(100,levels[k]/target[k]*100)+"%"}}>
          <strong>{levels[k]} / {target[k]}</strong>
        </div>
        <span>{state==="full"?"✓ Přesně":state==="over"?"Přetéká":"Chybí "+(target[k]-levels[k])}</span>
      </div>;
    })}</div>
    {s.me>=0 && !q.solved && <div className="vyInputs">
      {order.map((owner,k)=>owner===s.me && <div key={k}>
        <small>Ventil {letters[k]}　·　{drops[k]} {drops[k]===1?"kapka":"kapky"}</small>
        <div className="shChoices">{pipes[k].map(y=><button key={y} aria-label={letters[k]+" · "+yards[y]}
          disabled={v.flow[k]===y} aria-pressed={v.flow[k]===y} onClick={()=>act("valve",y,k)}>{yards[y]}</button>)}</div>
      </div>)}
    </div>}
    {s.me<0 && <div className="vyOverview">{order.map((owner,k)=>
      <div key={k}><strong>{letters[k]} · {s.players[owner].name}</strong><span>{drops[k]} → {yards[v.flow[k]] || "čeká"}</span></div>)}</div>}
    {q.solved ? <p role="status">{q.step==="restore"?"Původní příděly obnoveny. Nela vám podává měrku.":"Každý dvůr má přesně svůj příděl."}</p> :
      q.step==="valves" && <>
        {v.stamp && <p>Za servisními dvířky stojí „Nejsilnější přívod do sadů nesmí skončit v pekárně.“</p>}
        <details><summary>Chci nápovědu</summary><p>Do pekárny vedou dávky po jedné, dvou a třech. Jak získat přesně dvě? Kam potom musí vést E?</p></details>
      </>}
  </div>;
}

function Ledger({s,act}) {
  const q=s.shore, v=q.valley, names=["Převzetí vody","Správa přídělů"];
  return <div className="vyPuzzle">
    <small>Solné zahrady　/　Přístavní archiv</small>
    <h1>Jeden podpis, dvě listiny</h1>
    <p>„Podepsala jsem dvanáct džbánů vody,“ říká Nela. „Proč je můj podpis i na předání studny?“</p>
    <p>Posouvejte mosaznou měrku pod zářezy obou listin. Lze ji obrátit. Najděte na každé shodnou řadu pěti čísel.</p>
    <div className="vyDeeds">{deeds.map((row,k)=>{
      const start=v.offsets[k], strip=v.flipped[k]?[...gauge].reverse():[...gauge];
      return <div key={k} className="vyDeed">
        <small>{names[k]}</small>
        <div className="vyMarks">
          {[...row].map((x,i)=><span key={i}>{x}</span>)}
          {strip.map((x,i)=><span className="vyBrass" style={{gridColumn:start+i+1,gridRow:2}} key={"m"+i}>{x}</span>)}
        </div>
        {s.me>=0 && !q.solved && <div className="shChoices">
          <button aria-label={names[k]+" doleva"} disabled={!start} onClick={()=>act("slide",start-1,k)}>←</button>
          <button aria-label={names[k]+" obrátit"} aria-pressed={v.flipped[k]} onClick={()=>act("flip",null,k)}>Obrátit</button>
          <button aria-label={names[k]+" doprava"} disabled={start===row.length-gauge.length} onClick={()=>act("slide",start+1,k)}>→</button>
        </div>}
      </div>;
    })}</div>
    {q.solved ? <p role="status">Oba otisky patří Nelině měrce. Druhý je obrácený. Máte doklad ostrovů.</p> :
      <details><summary>Chci nápovědu</summary><p>Hledejte dvě dvojky vedle sebe. Na které straně od nich leží čtyřka?</p></details>}
  </div>;
}

function Dial({v}) {
  const pairs=dialPairs(v.discs);
  return <svg className="vyDial" viewBox="-180 -180 360 360" role="img"
    aria-label={pairs.map((p,i)=>(i||12)+" · "+p).join(", ")}>
    <defs>
      <linearGradient id="vyMetal" x2="1" y2="1">
        <stop stopColor="#e9b77d"/><stop offset=".48" stopColor="#70442f"/><stop offset="1" stopColor="#c78e59"/>
      </linearGradient>
    </defs>
    <circle r="176" fill="#081b25" stroke="#997c52" strokeWidth="2"/>
    <circle r="139" fill="url(#vyMetal)"/>
    <circle r="134" fill="#412e2a"/>
    <circle r="97" fill="#113341" stroke="#d7a268" strokeWidth="2"/>
    {pairs.map(([outer,inner],i)=>{
      const theta=i*Math.PI/6, x=Math.sin(theta), y=-Math.cos(theta);
      return <g key={i}>
        <path d="M0 -46V-138" transform={"rotate("+(i*30-15)+")"} stroke="#fbdfa754"/>
        <text x={x*158} y={y*158} fontSize="16" fill="#b9cdc7">{i||12}</text>
        <text x={x*116} y={y*116} fontSize="22" fill="#ffdb9c">{outer}</text>
        <text x={x*76} y={y*76} fontSize="22" fill="#a5efde">{inner}</text>
        {v.discs[0]===i && <circle cx={x*136} cy={y*136} r="5" fill="#ffe185"/>}
        {v.discs[1]===i && <circle cx={x*57} cy={y*57} r="5" fill="#a5efde"/>}
      </g>;
    })}
    <circle r="44" fill="#071d2b" stroke="#c09158"/>
    <text y="-15" fontSize="10" fill="#ded6bc">POD 12</text>
    <text y="10" fontSize="25" fill="#ffdc99">{pairs[0]}</text>
  </svg>;
}

function Workshop({s,act}) {
  const q=s.shore,v=q.valley;
  return <div className="vyPuzzle">
    <small>Měděné doly　/　Dílna</small>
    <h1>Razidlo na zvonu</h1>
    <p>Spojte šest stop z telefonů. Čtěte od okraje ke středu.</p>
    <div className="vyWorkshop">
      <Dial v={v}/>
      <div>
        {s.me>=0 && <div className="shCards">
          <small>Přečti ostatním</small>
          {v.notes.map(note=><p key={note.label}><strong>{note.label}</strong> · {note.text}</p>)}
        </div>}
        {v.islandProof && <p className="vyPin">Měrka drží velký kotouč na 7.</p>}
        {v.discs.map((at,k)=>{
          const name=k?"Malý":"Velký", free=s.me>=0 && !q.solved && (k || !v.islandProof);
          return <div key={k} className={"vySpin"+(!k && v.islandProof ? " vyFixed" : "")}>
            {free ? <button aria-label={name+" doleva"} onClick={()=>act("disc",(at+11)%12,k)}>↶</button> : null}
            <strong>{name} · {at||12}</strong>
            {free ? <button aria-label={name+" doprava"} onClick={()=>act("disc",(at+1)%12,k)}>↷</button> : null}
          </div>;
        })}
        {q.solved ? <p role="status">Otisk {v.stamp} sedí. Hlasová schránka zůstala zavřená.</p> :
          s.me>=0 && <button className="shGo" onClick={()=>act("inspect",v.discs.join("/"))}>Ověřit otisk</button>}
        {!q.solved && <details><summary>Chci nápovědu</summary><p>Na okénkách 9 a 10 potřebujete O a L. Pak hledejte všechna K. Přesně dvě se mají potkat s dvojkou.</p></details>}
      </div>
    </div>
  </div>;
}

function Journal({s,act}) {
  const q=s.shore, v=q.valley, locked=q.step==="dam";
  return <div className="vyPuzzle">
    <small>Deník posádky　/　{locked?"Na hrázi":"Před odjezdem"}</small>
    <h1>{locked?"Střecha pod hladinou":"Když se síť odmlčí"}</h1>
    {locked && <div className="shLine">Údržbář namočí hrnek do nádrže. „Tak. A teď jsem vám podal vodu z naší kuchyně.“</div>}
    <div className="vyLog">
      <div><small>Solné zahrady</small><strong>{proposals.water[v.water]}</strong>
        <span>{v.water==="well"?"Voda zůstává v rukou místních. Střecha počká.":"Střechu opraví město. Příděly převezme HARMONY."}</span></div>
      <div><small>Měděné doly</small><strong>{proposals.metal[v.metal]}</strong>
        <span>{v.metal==="melt"?"Opravená pumpa zásobí i ostrovy. Nahrávka je pryč.":"Zvon uchoval hlas. Ruční pumpa stačí jen horám."}</span></div>
    </div>
    <p><strong>{v.backup?"Ostrovy mají zálohu.":"Ostrovy zůstaly bez zálohy."}</strong> {v.backup?
      "Ve Sněmovně bude možné usilovat o oddělení služeb od zásahů do paměti. Bude k tomu potřeba doložit oba případy a vyzkoušet okruhy." :
      "Služby od zásahů do paměti nepůjde oddělit. Při vypnutí sítě přijdou ostrovy o vodu. Poslední vlak by mohl varovat deltu, nebo odvézt náhradní kliku do hor."}</p>
    <p>Doklady · {q.proof?"řeka a ostrovy":"ostrovy, přístav jste v této zkoušce vynechali"} · otisk {v.stamp}</p>
    {locked ? <>
      {q.decision && <details>
        <summary>Co jsme zanechali u řeky?</summary>
        <p>{q.decision==="ferry" ? "Iva je doma. Pro ostatní rodiny máme dvě svědectví." : "Iva čeká na spoj. Sněmovna převzala zapečetěnou knihu."}</p>
        {q.delivery && <p>Pošta · {q.delivery==="window"?"přepážka pod hodinami":"brašna pošťačky Marty"} · {v.manifest.map((id,k)=>gifts[k][id]).join(" · ")}</p>}
      </details>}
      <small>{q.solved ? "Po dočtení vstoupíte do Sněmovny sedmi" : "Konec zkoušky zahrad a dolů"}</small>
    </> : v.reconsider ? <p role="status">Posádka požádala o nové hlasování o vodě. Až všichni potvrdí, otevře se další kolo.</p> :
      <>
        <p>Po odjezdu už příděly nezměníte. O zvonu už bylo rozhodnuto.</p>
        {!v.repeated && s.me>=0 && <button onClick={()=>act("reconsider")}>Znovu hlasovat o vodě</button>}
      </>}
  </div>;
}

export default function ValleyView({s,act,children}) {
  const q=s.shore,v=q.valley,step=q.step;
  if (["valves","divert","restore"].includes(step)) return <article className="vy"><Inlets s={s} act={act}/></article>;
  if (step==="ledger") return <article className="vy"><Ledger s={s} act={act}/></article>;
  if (step==="rings") return <article className="vy"><Workshop s={s} act={act}/></article>;
  if (step==="supply" || step==="dam") return <article className="vy"><Journal s={s} act={act}/></article>;
  const garden=["garden","waterResult"].includes(step) || q.topic==="water";
  const map=step==="road" || q.topic==="order";
  const image=map?"luma":garden?"garden":"mine";
  const variant=step==="waterResult" && v.water==="supply"?"#supply":step==="metalResult" && v.metal==="melt"?"#melt":"";
  return <article className="vy vyScene">
    <img src={"/shore/"+image+".svg"+variant} alt={map?"Povodí Lumy od zahrad po doly":garden?"Na břehu Solných zahrad":"Olina dílna nad šachtou"}/>
    <div>
      <small>{map?"Povodí Lumy":garden?"Solné zahrady":"Měděné doly"}　/　{q.topic?"Hlasování":map?"Za městem":"Posádka"}</small>
      {step==="road" && <>
        <h1>Stejná značka</h1>
        <div className="shLine">Mira položí vedle sebe zrušenou jízdenku a účet za vodu. „Vidíte tu prasklinku? Stejná na obou.“</div>
        <p>Na cisternách ze zahrad je otisk razidla z dolů. Zjistěte, komu dalšímu HARMONY změnila význam podpisu.</p>
        <p>Navštívíte obě místa společně. Vyberete, kde začít. První zastávka vám pomůže na druhé.</p>
        {!q.decision && <p>Každý potvrzuje na svém telefonu. Hostitel pak posune příběh.</p>}
      </>}
      {step==="garden" && <>
        <h1>Kdo osolil chleba?</h1>
        <div className="shLine">Nela rozlomí bochník. „Žádnou sůl jsem do něj nedala. Ochutnejte.“</div>
        <p>Dnešní cisterna přivezla slanou vodu. Ve studni je pořád sladká. Stačí pro všechny čtyři dvory?</p>
        <p>Každý z vás dostane do ruky jeden nebo dva ventily. Domluvte se, kam vodu pustíte.</p>
      </>}
      {step==="mine" && <>
        <h1>Hlas uvnitř zvonu</h1>
        <div className="shLine">„Klidně jim dej moje číslo. Jména dětí jim nedávej.“</div>
        <p>Ola si pamatuje poslední prosbu své sestry. Její výpověď je uvnitř jediného zvonu, ze kterého by šlo odlít ložisko pumpy.</p>
        <p>Ověřte razidlo na vnějším plášti. Zvládnete to bez přehrání nahrávky?</p>
      </>}
      {step==="imprint" && <>
        <h1>Rok osm</h1>
        <div className="shLine">„Tohle razidlo dělal táta,“ řekne Senn. „Už v osmém roce. Ten kaz na okraji bych poznal i potmě.“</div>
        <p>Otisk {v.stamp} sedí. Jména dětí zůstala v bezpečí. Teď rozhodněte, co se zvonem.</p>
        <p>Ložisko zachrání pumpu i pro ostrovy. Tavbou se ale navždy zničí poslední záznam hlasu Oliny sestry.</p>
      </>}
      {q.topic && <>
        <h1>{step==="speaker"?"Slovo má mluvčí":questions[q.topic]}</h1>
        {q.topic==="water" && v.repeated && <p>Poslední hlasování před odjezdem. Původní volba · {proposals.water[v.water]}.</p>}
        {children}
      </>}
      {step==="waterResult" && <>
        <h1>{v.water==="well"?"První směna":"Druhá cisterna"}</h1>
        <Result s={s} topic="water"/>
        <div className="shLine">{v.water==="well"?"Nela načrtne na pytel od mouky rozpis. „Kam se mám napsat?“ ptá se pekař. „Nejdřív si sundej tu zástěru.“":"Nela rozloží návrh nového rozpisu. „A kam mám napsat sousedy, kteří si pro vodu sami nedojdou?“ Úředník hledá na papíře volný řádek."}</div>
        <p>{v.water==="well"?"Studna zásobí ostrovy i při výpadku. Na střechu teď nezbyly ruce.":"Město zajistí střechu i pitnou vodu. Bez sítě se ale cisterny zastaví."}</p>
        {!v.metal && <p>Nela vám půjčila měrku. V dolech ji nasaďte na razidlo.</p>}
      </>}
      {step==="metalResult" && <>
        <h1>{v.metal==="melt"?"Prázdný provaz":"Ještě jeden úder"}</h1>
        <Result s={s} topic="metal"/>
        <div className="shLine">{v.metal==="melt"?"Ola stáhne provaz z háku. Chvíli ho drží v obou rukou. Když se pumpa rozběhne, neotočí se.":"Ola dá klíč od zvonice do kapsy. Pak si omotá dlaň šátkem a vezme za prasklou kliku."}</div>
        <p>{v.metal==="melt"?"Voda poteče až na ostrovy. Hlas už nikdo neuslyší.":"Zvon zůstal celý. Ruční pumpa stačí jen pro horní obec."}</p>
        {!v.water && <p>Otisk od Oly otevře servisní dvířka v zahradách.</p>}
      </>}
    </div>
  </article>;
}
