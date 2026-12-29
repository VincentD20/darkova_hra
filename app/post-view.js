import { Exploration } from "./explore-view";
import { beats, dial, districts, doors, exits, gates, gifts, holes, letters, nodes } from "./post";

const places = [
  {
    label: "Otáčení záplaty", title: "Mouka na rukávu",
    start: "Pekař vytáhne z kapsy záplatu se čtyřmi dírami. „Róza mi ji tu nechala. Prý kdybych ji někdy potřeboval najít.“",
    hint: "Otvor z horní řady musí skončit na pravém okraji. Čti zleva doprava.",
    person: "Róza na půdě", visit: "V obálce je střih na dětský kabátek. „Tohle jsem kreslila já. Poslala jsem ho dceři před třiceti lety. Teď mi k němu připsala, že mám přidat čtyři centimetry. Budu babička.“",
    question: "Přibalíte knoflík po mamince, nebo křídu, aby si dcera střih upravila?",
    after: ["Róza na první fotce pozná knoflík dřív než vlastní steh.", "Střih se vrátí s dětskou čárou až přes okraj papíru."],
  },
  {
    label: "Signály na věži", title: "Kladívko pod stolem",
    start: "„Brácha už zvony neslyší,“ říká hodinář. „Tak jsme pod podlahou natáhli trubku. On klepe od vody, já mu odpovídám patou.“",
    hint: "První řádek tě posune celkem o tři místa po směru. Odtud počítej dál. I horní tečka je krok.",
    person: "Jarek v doku", visit: "V obálce najde maličké kladívko. „Tady sedávala moje malá. Teď má vlastní dílnu. Tohle je její první práce, co jsem jí odmítl podepsat. Koukněte, jak pěkně srovnala hlavu.“",
    question: "Vtisknete do vosku jeho značku, nebo mu přidržíte papír na první dopis?",
    after: ["Jarkova dcera na pracovní stůl připevní dvě značky vedle sebe.", "Pod ponkem to dvakrát klepne. Dcera si přitáhla židli k tátovi."],
  },
  {
    label: "Trasa pro vozík", title: "Strom na kolečkách",
    start: "„Už dvakrát se s ním vrátili,“ povzdechne si zahradnice. „Prý se tam s vozíkem nedá projet. Vždyť ho tudy Emil přivezl sám!“",
    hint: "Začni u praporku. Kterou z posledních dvou bran projde strom bez naklánění?",
    person: "Emil na dvoře", visit: "Emil pozná květináč podle drátu. „Já se bál, že mi ho poslali zpátky prázdný.“ Na větvi visí jediný citron. „Takhle voněla v neděli celá naše ulice.“",
    question: "Pošlete zahradnici citron do nedělního koláče, nebo řízek pro další strom?",
    after: ["Marta doručuje první obálku s mastným flekem od koláče.", "V okně skleníku se objeví cedulka „Emilův druhý strom“."],
  },
];

function Market({ t, act }) {
  const visible = holes(t.angle);
  return <>
    <p>Otoč záplatu šipkou vzhůru. Pak klepni na odkrytá písmena po řádcích odshora.</p>
    <div className="pmTurn">
      <button onClick={() => act("rotate",-1)}>↶ Vlevo</button>
      <span>{["←","↑","→","↓"][t.angle]}</span>
      <button onClick={() => act("rotate",1)}>Vpravo ↷</button>
    </div>
    <div className="pmFabric">
      {letters.map((letter,i) =>
        <button key={i} disabled={!visible.includes(i)} aria-pressed={t.letters.includes(i)}
          onClick={() => act("letter",i)}>{letter}</button>)}
    </div>
    <div className="pmWord">{t.letters.map(k => letters[k]).join("") || "····"}</div>
    {t.letters.length === 4 && <p>Tohle nesedí. Zkontroluj šipku a pořadí. Klepnutím můžeš písmeno odebrat.</p>}
  </>;
}

function Shipyard({ t, act }) {
  const row = t.stops.length, position = t.stops.at(-1) ?? 0;
  return <>
    <p>Začni na tečce. Počítej údery věže po směru hodin, pak údery mol zpět. Klepni na místo, kde skončíš. Další řádek začíná tam.</p>
    {row < beats.length ? <div className="pmBeat">
      <small>Řádek {row+1} / 3</small>
      <span>Věž ↻ {beats[row][0]}</span><span>Mola ↺ {beats[row][1]}</span>
    </div> : <p>Odtud nikdo neodpovídá. Zkontroluj počty úderů. Počítá se i tečka.</p>}
    <div className="pmDial">
      {dial.map((letter,i) => {
        const a = i * Math.PI / 6;
        return <button key={i} onClick={() => act("stop",i)} disabled={row===3}
          style={{left:50+41*Math.sin(a)+"%",top:50-41*Math.cos(a)+"%"}}
          aria-pressed={i===position}>{letter}</button>;
      })}
      <div className="pmWord">{t.stops.map(k=>dial[k]).join("") || "···"}</div>
    </div>
    <button disabled={!row} onClick={() => act("undo")}>Vrátit poslední řádek</button>
  </>;
}

const stationName = id => id === "goal" ? "Cíl" : id === "start" ? "Start" : id;
function Greenhouse({ t, act }) {
  const options = exits(t.path);
  return <>
    <p>Vozík potřebuje bránu širokou aspoň 2 a vysokou aspoň 3. Dojeď k praporku bez opakování zastávek.</p>
    <svg className="pmRoad" viewBox="0 0 1000 675" role="img" aria-label="Plán bran od startu k praporku">
      {gates.map(([a,b,w,h]) => {
        const [x,y] = nodes[a], [u,v] = nodes[b];
        const used = t.path.includes(a) && t.path.includes(b) && Math.abs(t.path.indexOf(a)-t.path.indexOf(b))===1;
        return <g key={a+b}>
          <path d={`M${x} ${y}L${u} ${v}`} stroke={used?"#ffca75":"#527880"} strokeWidth={used?15:7}/>
          <g transform={`translate(${(x+u)/2} ${(y+v)/2})`}>
            <rect x="-47" y="-25" width="94" height="50" rx="8" fill="#163341"/>
            <text y="13">{w}×{h}</text>
          </g>
        </g>;
      })}
      {Object.entries(nodes).map(([id,[x,y]])=><g key={id} transform={`translate(${x} ${y})`}>
        <circle r="50" stroke={id===t.path.at(-1)?"#ffd488":"#58958d"} strokeWidth="8" fill="#10222c"/>
        <text y="15" style={{fontSize:47}}>{id==="goal"?"⚑":id==="start"?"S":id}</text>
      </g>)}
    </svg>
    <small>Šířka × výška　/　{t.path.map(stationName).join(" → ")}</small>
    <div className="shChoices">{options.map(({to,w,h})=>
      <button key={to} onClick={() => act("drive",to)}>{stationName(to)} · {w}×{h}</button>)}</div>
    {options.every(g=>g.w<2 || g.h<3) && <p>Vozík dál neprojede. Vrať se k odbočce.</p>}
    <button disabled={t.path.length===1} onClick={() => act("undo")}>Couvnout</button>
  </>;
}

function Team({ s, act }) {
  const p = s.shore.post, t = p.puzzle, k = p.routes[s.me];
  const place = places[k], Board = [Market,Shipyard,Greenhouse][k];
  if (!t.solved) return <>
    <h1>{place.title}</h1>
    <details open><summary>{districts[k]} · Příběh zásilky</summary><p>{place.start}</p></details>
    <Board t={t} act={act}/>
    <details><summary>Chci nápovědu</summary><p>{place.hint}</p></details>
  </>;
  return <>
    <div className="pmWord">{["PŮDA","DOK","DVŮR"][k]}</div>
    <h1>{place.person}</h1>
    <div className="shLine">{place.visit}</div>
    {p.returned[k] ? <div className="shCards">
      <small>Otisk získán　/　{gifts[k][t.preferences[s.me]]}</small>
      <p>{s.shore.solved ? "Všichni jsou zpátky. Podělte se o svůj příběh." : "Vraťte se k hodinám. Ostatní ještě hledají adresáty."}</p>
    </div> : <>
      <p>{place.question}</p>
      <p>Každý na cestě vybere stejný dárek. Shodou zásilku uzavřete.</p>
      <div className="shChoices">{gifts[k].map((gift,v) =>
        <button key={v} aria-pressed={t.preferences[s.me]===v} onClick={() => act("gift",v)}>{gift}</button>)}</div>
      {s.players.map((player,i)=>p.routes[i]===k && <p key={i}>{player.name} · {gifts[k][t.preferences[i]] || "vybírá"}</p>)}
    </>}
  </>;
}

function Routes({ s, act }) {
  const p = s.shore.post, picking = s.shore.step === "paths";
  return <div className="pmRoutes">{districts.map((district,k) => {
    const people = s.players.filter((_,i)=>p.routes[i]===k);
    const chosen = p.routes[s.me]===k;
    return <div key={k} className={chosen?"chosen":""}>
      <strong>{district}</strong>
      <span>{places[k].label}</span>
      <p>{people.map(x=>x.name).join(" · ") || "Cesta je prázdná"}</p>
      {picking && s.me>=0 && <button aria-pressed={chosen} disabled={chosen}
        aria-label={district} onClick={() => act("path",k)}>{chosen?"✓ Moje cesta":"Jít sem"}</button>}
      {!picking && <small>{p.returned[k] ? "✓ Zpět" : p.found[k] ? "Volí dárek" : "Na cestě"}</small>}
    </div>;
  })}</div>;
}

function Lock({ s, act }) {
  const p=s.shore.post, k=p.routes[s.me], ready=p.rows.every(Boolean);
  const mark=p.stamp && !p.rows[k];
  return <>
    <h1>Dvířka pod hodinami</h1>
    <p>{p.open ? "Zámek cvakl. Marta za mosaznými dvířky nahmatá konec provázku." :
      ready ? "Které jediné číslo vidí všechny tři skupiny? Dohodněte se a otevřete příslušná dvířka." :
      "Každý tým přenese čtyři světlé otvory svého otisku na stejně položená dvířka. Otisk neotáčejte."}</p>
    {!p.open && <div className="pmLock">
      {!ready && p.stamp && <div><small>{districts[k]} ↑</small>
        <div className="pmStamp">{doors.map((d,i)=><span key={d} className={p.stamp.includes(i)?"hole":""}/>)}</div>
      </div>}
      <div><small>Dvířka ↑</small>
        <div className="pmDoors">{doors.map(d=>
          <button key={d} disabled={s.me<0 || (!ready && !mark)} aria-pressed={!ready && !!p.marks?.includes(d)}
            onClick={()=>act(ready?"open":"mark",d)}>{d}</button>)}</div>
      </div>
    </div>}
    {mark && p.marks.length===4 && <p>Některý otvor nesedí. Klepnutím odebereš vybrané číslo.</p>}
    <div className="pmRoutes">{districts.map((name,i)=><div key={name}>
      <strong>{name} · {gifts[i][p.gifts[i]]}</strong>
      <div className="pmWord">{p.rows[i]?.join(" ") || "· · · ·"}</div>
    </div>)}</div>
  </>;
}

export function MailEchoes({choices}) {
  return <div className="shCards"><small>O pár týdnů později</small>
        {places.map((place,k)=><p key={k}><strong>{gifts[k][choices[k]]}</strong>　{place.after[choices[k]]}</p>)}
      </div>;
}

export default function PostView({s, act, error}) {
  const q=s.shore, p=q.post, player=s.me>=0;
  const onRoute=q.step==="parcels", map=q.step==="paths" || (onRoute && !player);
  return <article className="pmPage">
    <small>Pošta beze jmen　/　{onRoute && player ? districts[p.routes[s.me]] : "Metropolis"}</small>
    {q.step==="mail" && <>
      <h1>Tři nedoručené obálky</h1>
      <img className="pmMap" src="/shore/posta-mesto.svg" alt="Od hodin vedou cesty na tržnici, do loděnice a ke skleníkům."/>
      <p>HARMONY slibuje, že každý dopis najde svého adresáta. Dnes ráno pod hodinami ležely tři obálky. Na všech stálo „Adresát neexistuje“.</p>
      <div className="shLine">Marta z první vysype mouku. Druhá cinkne. Ze třetí vykukuje lístek citroníku. „Včera jsem se všemi třemi mluvila. Pomůžete mi je najít?“</div>
      {!q.decision && <p>Hrajete společně. Každý potvrzuje na telefonu a hostitel posouvá příběh. Žádné stopky.</p>}
    </>}
    {map && <>
      <h1>{onRoute?"Zásilky na cestě":"Vyberte si cestu"}</h1>
      {!onRoute && <p>Každý si zvolí jednu cestu. Na každé musí být aspoň jeden člověk. Změnu sestavy musí všichni znovu potvrdit.</p>}
      <img className="pmMap" src="/shore/posta-mesto.svg" alt="Tři trasy na mapě Lumy"/>
      <Routes s={s} act={act}/>
    </>}
    {onRoute && p.relics && <Exploration s={s} act={act} error={error}/>}
    {onRoute && player && <Team s={s} act={act}/>}
    {q.step==="lock" && <Lock s={s} act={act}/>}
    {q.step==="office" && <>
      <h1>Vyzvednu si osobně</h1>
      <div className="shLine">Pod nulou visí na provázku keramická vlaštovka. Na křídle má tři slova. „Vyzvednu si osobně.“</div>
      <p>Marta vloží starý poukaz do čtečky. Doručení domů nežádá. Řádek pro osobní převzetí HARMONY při přepisu vynechala. Město tak ztratilo všechny, kdo si chtěli adresu nechat pro sebe.</p>
      <p>„To je můj rukopis,“ řekne Marta. „Já jim tehdy pomáhala vyplnit ty lístky.“</p>
    </>}
    {q.step==="delivered" && <>
      <h1>Pošta znovu doručuje</h1>
      <small>Okno {q.counts.window}　·　Brašna {q.counts.bag}　·　Zdržení {q.counts.skip}</small>
      {q.speaker != null && <p>Mluvčí posádky · {s.players[q.speaker].name}</p>}
      <div className="shLine">{q.delivery==="window" ?
        "Marta věší vlaštovku do okna. První se do řady postaví sama. Podá provázek někomu za sebou." :
        "Marta přiváže vlaštovku na brašnu. Na klopě se při každém kroku pohne keramické křídlo."}</div>
      {q.withValley ? <p>Marta podá Miře zbylé poukazy. „Podívej, na všech je ta stejná značka. Kdo nám tu dělal razítka?“</p> :
      <MailEchoes choices={p.gifts}/>}
      {q.decision && <p>Deník přístavu · {q.decision==="ferry" ? "Iva je doma. Máme obě svědectví." : "Sněmovna převzala knihu s pečetí."}</p>}
      <small>Konec kapitoly　/　Pošta beze jmen</small>
    </>}
  </article>;
}
