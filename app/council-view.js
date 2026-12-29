import { finalShots } from "./farewell";
import { useState } from "react";
import { cuts, labels, offices, ports, seals, trace } from "./council";
import RiverLights, { supper } from "./river-lights";
import { MailEchoes } from "./post-view";

function Archive({s,act}) {
  const q=s.shore, c=q.council, first=q.step==="minutes", cite=q.step==="objection";
  const player=s.me>=0;
  const slots=["Otázka k Jonovu „ano“","Pravidlo pro použití záznamu","Údaj, který sám nestačí"];
  return <>
    <p>{first ? "Držitelé vyložte zápis, návrh a nahrávku. Přečtěte návrh nahlas a potom Jonovu odpověď." :
      cite ? "Ke které otázce patří nahrávka D? Doplňte námitku společně v tomto pořadí. Dalším klepnutím listinu vrátíte." :
      "Vyžádejte si další listiny v libovolném pořadí. Pokaždé dejte držiteli slovo."}</p>
    {c.called && <p role="status">Slovo má <strong>{s.players[seals.indexOf(c.called)%s.players.length].name}</strong> · {offices[seals.indexOf(c.called)]}</p>}
    {cite && <div className="cnGrid cnSlots">{slots.map((label,k)=>
      <div key={label}><strong>{k+1} · {c.argument[k] || "…"}</strong> {label}</div>)}</div>}
    <div className="cnGrid">{seals.map((letter,id)=>{
      if (!cite && first!=="ABD".includes(letter)) return null;
      const owner=id%s.players.length, mine=owner===s.me;
      const opened=c.opened.includes(letter), invited=first || c.called===letter;
      const selected=cite && c.argument.includes(letter);
      return <section key={letter} className={opened?"shown":""}>
        <small>{letter}　{offices[id]}</small>
        {!cite && <div>{s.players[owner].name} · {opened?"předloženo":invited?"na řadě":"v archivu"}</div>}
        {c.documents[id] && <p>{c.documents[id]}</p>}
        {!opened && invited && mine && <button onClick={()=>act("present",letter)}>Předložit {letter}</button>}
        {!opened && !invited && !c.called && player && <button onClick={()=>act("call",letter)}>Vyžádat {letter}</button>}
        {cite && player && !q.solved && letter!=="D" &&
          <button aria-pressed={selected} disabled={!selected && c.argument.length===3}
            onClick={()=>act("cite",letter)}>{selected?"Odebrat":"Přidat"} {letter}</button>}
      </section>;
    })}</div>
    {cite && <p role="status">{q.solved?"Námitka obstála. Přečtěte znovu původní otázku a Jonovo „ano“." :
      c.argument.length===3 ? "Něco nesedí. Najděte společné číslo otázky a nahrávky. Která listina říká, kdy se smí hlas použít?" :
      "Dokončete spolu větu „Sedmý hlas bychom uznali jen tehdy, kdyby…“"}</p>}
    {!first && !cite && <details><summary>Přečíst předchozí zápis</summary>
      {[0,1,3].map(id=><p key={id}>{seals[id]} · {c.documents[id]}</p>)}</details>}
  </>;
}

const ends={N:[50,0],E:[100,50],S:[50,100],W:[0,50]};
const words={N:"nahoru",E:"doprava",S:"dolů",W:"doleva"};
function Wire({id,turn,faults=[],live}) {
  const dirs=ports(id,turn);
  return <svg viewBox="0 0 100 100" role="img" aria-label={dirs.map(d=>words[d]).join(", ")}>
    {dirs.map(d=><line key={d} x1="50" y1="50" x2={ends[d][0]} y2={ends[d][1]}
      stroke={live?"#87ffe0":"#dfad74"} strokeWidth="9"/>)}
    <circle cx="50" cy="50" r="10" stroke="#ffe2aa" fill={live?"#2bbfa6":"#75422d"} strokeWidth="4"/>
    {faults.map(d=><circle key={d} cx={5+ends[d][0]*.9} cy={5+ends[d][1]*.9} r="5" fill="#ff7566"/>)}
  </svg>;
}

function Machine({s,act}) {
  const q=s.shore, c=q.council, cutting=q.step==="cord", player=s.me>=0;
  const [picked,pick]=useState(s.me);
  const {live,bell,pump,faults}=trace(c.tiles,c.cut);
  const edit=player && !q.solved;
  return <>
    <p>{cutting?"Přerušte jediný spoj. Zvon musí ztichnout a pumpa dál čerpat vodu. Nový pokus obnoví předchozí spoj." :
      "Propojte zdroj s pumpou i zvonem. Každý ovládá vlastní díly. Červená tečka označuje volný konec."}</p>
    <div className="cnWork">
      <div className="cnModel">
        <span className={bell?"lit":""}>Zvon<br/>{bell?"zní":"mlčí"}</span>
        <span className={pump?"lit":""}>Pumpa<br/>{pump?"běží":"stojí"}</span>
        <span className="lit">Zdroj</span>
        <div className="cnBoard">{seals.map((_,i)=>{
          const id=c.tiles.findIndex(t=>t.cell===i+1);
          return <button key={i} aria-label={"Pole "+(i+1)+(id<0?"":", díl "+seals[id]+", "+ports(id,c.tiles[id].turn).map(d=>words[d]).join(", "))} disabled={!edit || cutting || id>=0}
            className={id===picked && player && !cutting?"current":""} onClick={()=>act("place",i+1,picked)}>
            <b>{i+1}</b>
            {id>=0 && <><Wire id={id} turn={c.tiles[id].turn} live={live.includes(i)}
              faults={faults.filter(([j])=>i===j).map(([,d])=>d)}/><em>{seals[id]}</em></>}
          </button>;
        })}{c.cut && <i className={"cut"+c.cut.replace("/","")}>×</i>}</div>
      </div>
      <div className="cnTools">
        {cutting ? <>
          <small>{c.cut?"Přerušeno "+c.cut:"Všechny spoje vedou"}</small>
          {edit && <div className="shChoices">{cuts.map(key=><button key={key} aria-pressed={key===c.cut}
            onClick={()=>act("cut",key)}>Spoj {key}</button>)}</div>}
          <p role="status">{q.solved?"Pumpa běží dál. Šňůrku ke smíření může držet sám pacient." :
            c.cut ? "Voda neteče. Sledujte cestu od zdroje k pumpě." : "Zkoušíte jen model. Pacienti jsou v bezpečí."}</p>
        </> : <>
          <small>{player?"Tvoje díly":"Díly posádky"}</small>
          <div className="cnTray">{c.tiles.map((tile,id)=>{
            const owner=id%s.players.length;
            if (player && owner!==s.me) return null;
            return <button key={id} aria-label={"Díl "+seals[id]} aria-pressed={picked===id} disabled={!edit} onClick={()=>pick(id)}>
              <Wire id={id} turn={tile.turn}/>{seals[id]} · {player ? (tile.cell?"pole "+tile.cell:"volný") : s.players[owner].name}
            </button>;
          })}</div>
          {edit && <>
            <div className="shChoices">
              <button onClick={()=>act("rotate",-1,picked)}>↶ Vlevo</button>
              <button onClick={()=>act("rotate",1,picked)}>Vpravo ↷</button>
              <button disabled={!c.tiles[picked].cell} onClick={()=>act("place",null,picked)}>Vyjmout</button>
            </div>
            <p>Otoč díl {seals[picked]} a klepni na volné pole.</p>
          </>}
          <p role="status">{q.solved?"Všechny díly vedou proud." : "Proud vede přes "+live.length+" ze 6 polí."}</p>
        </>}
      </div>
    </div>
    {!q.solved && !cutting && <details><summary>Potřebujeme vodítko</summary>
      <p>Jediná odbočka má tři vývody. Zkuste ji uprostřed dolní řady, volnou stranou dolů.</p>
      <details><summary>Ještě jedno</summary><p>Oba rovné díly položte vodorovně na pravý okraj. Zbývajícími koleny obejděte levý dolní roh.</p></details>
    </details>}
  </>;
}

const consequences={
  A:"HARMONY zajistí vodu, dopravu i nemocnici. Dál vybere náhradní domov i vzpomínky, které utlumí.",
  B:"Obce převezmou služby. Zásahy do paměti skončí.",
  C:"Síť zůstane v provozu. O smíření rozhodne sám pacient. Obce musí držet dohled. Ztracené vzpomínky se nevrátí.",
  delta:"Varování zachrání část sadby. V horách zůstane prasklá klika.",
  hills:"Hory získají kliku pro ruční pumpu. Ostrované přijdou o úrodu a odjedou záchrannou lodí.",
};
export function CouncilCosts({q}) {
  const c=q.council, train=q.topic==="train", options=q.candidates || ["A","B","C"];
  return <div className="shCards">
    {train && <p>Ostrovy přišly o vodu. Vysílač mlčí. Před vypnutím sítě vyjede jediný vlak.</p>}
    {options.map(key=><p key={key}><strong>{labels[train?"train":"verdict"][key]}</strong>　{key==="C" && !c.eligible ?
      "Nedostupné. Bez zálohy vody síť oddělení neunese." : consequences[key]}
      {key==="B" && !c.backup && " Ostrovy přijdou o vodu. Poslední vlak buď varuje deltu a zachrání část sadby, nebo doveze kliku do hor."}</p>)}
  </div>;
}

function Result({s}) {
  const q=s.shore, c=q.council, train=q.step==="trainResult", key=train?c.train:c.ending;
  const options=labels[train?"train":"verdict"];
  return <>
    <div className="shLine">{options[key]}　·　{consequences[key]}</div>
    {q.speaker!=null ? <p>Za posádku rozhoduje {s.players[q.speaker].name}.</p> :
      <p>{Object.entries(q.counts).map(([id,count])=>(options[id] || "Zdrželo se")+" "+count).join("　·　")}</p>}
    {c.lastTrain && !train && <p>Ostrovy jsou bez vody. Výpravčí čeká u telefonu. „Máme ještě jednu lokomotivu. Kam mám poslat lidi?“</p>}
  </>;
}

function Return({q}) {
  const c=q.council;
  return <>
    <p>{q.decision==="ferry" ? "Iva drhne čáru po vodě. Ada ji napodobuje z druhé strany okna. Mira rozdává čísla rodinám, které ještě potřebují svědky." :
      "Po přezkumu pluje první pravidelný spoj. Ondřej natáhne ruku po tašce. Iva mu podá obálku se seznamem dalších rodin. „Ta je těžší.“"}</p>
    <p>{c.train==="delta" ? "Pěstitel Rin rozbalí na pevnině poslední bednu. „Paní Nelo, ona má lístky!“ Varování dorazilo včas." :
      c.train==="hills" ? "Úroda je pryč. Nela si na záchrannou loď vzala kolo od studny a cedulku z pekárny." :
      c.water==="well" ? "Na tržišti prší do košů. Nela přesouvá svoji službu u vody na neděli." :
      "Pod střechou visí prádlo. Dítě dostane patku chleba. Tentokrát ji sní celou."}</p>
    <p>{c.metal==="melt" ? "Pumpa běží sama. Na prázdný hák po zvonu pověsila Ola čistou zástěru pro příštího učně." :
      "Zvon zůstal. Ola předává ruční pumpu sousedovi."+(c.train==="hills"?" Konečně si může sundat z dlaně obvaz.":"")}</p>
  </>;
}

const last={
  A:"Stůl se ptá, komu má přidat porci. Iva se zadívá na postavu u branky. Rozlomí krajíc. „Ještě nevím. Nechám mu půlku svojí.“ Počet hostů se nepohne.",
  B:"Talíř pošlou člověku, který teď v přístavu ručně zapisuje cestující. Ada přinese další. „Ve skříňce jich je ještě šest,“ říká Iva. „Podej mi je všechny.“",
  C:"Na stole se objeví kolonka pro jméno. Ada ji nechá prázdnou. Stůl mlčí. Přes řeku už jede loď. „Pojď jíst, Ondro,“ řekne Iva. „Dneska jede někdo jinej.“",
};
export default function CouncilView({s,act,children}) {
  const q=s.shore,c=q.council,step=q.step;
  if(step==="lights") return <RiverLights s={s} act={act}/>;
  const title={
    hall:"Šest podpisů",minutes:"Sedmý hlas",summon:"Předvolejte svědky",objection:"Námitka",ruling:"Na jednu noc",
    chair:"Křeslo se šňůrkou",wiring:"Dva okruhy",cord:"Ticho u lůžka",debate:"Zpráva z nemocnice",
    verdictResult:"Rozhodnutí Sněmovny",trainResult:"Výpravčí zvedá výpravku",
    homecoming:"Cesta zpátky",mailReturn:"Tři vzkazy",table:"Jeden talíř navíc",credits:"Druhý břeh",
  }[step] || (q.topic==="train" ? "Poslední vlak" : "Kdo bude rozhodovat zítra?");
  const shot=finalShots[c.ending];
  const scene=["hall","ruling","verdictResult"].includes(step)?"hall":null;
  return <>
    {scene && <div className="shScene cnScene"><img alt="" src={"/shore/"+scene+".svg"}/></div>}
    <article className="pmPage cnPage">
      <small>{step==="credits"?"Konec cesty · "+shot.title:step==="table"?"U Ivy doma":["homecoming","mailReturn"].includes(step)?"O několik týdnů později":
        ["wiring","cord","chair"].includes(step)?"Léčebna　/　Strojovna":q.topic?"Tajné hlasování":"Sněmovna sedmi"}</small>
      <h1>{title}</h1>
      {step==="hall" && <>
        {c.practice && <small>Zkouška · Iva je doma, oba doklady máte · {c.backup?"studna":"dovoz"} a celý zvon</small>}
        <p>Pod hladinou leží Stará Hruš. Po povodni smělo město najít rodinám nocleh, dokud znovu nevyjede poslední loď. Jenže její molo je dodnes pod vodou.</p>
        <div className="shLine">„V zápisu máme sedm hlasů. Ale zkuste si po něm přejet prstem. Ucítíte jen šest podpisů.“</div>
      </>}
      {["minutes","summon","objection"].includes(step) && <Archive s={s} act={act}/>}
      {step==="ruling" && <>
        <p>Jon v roce 7 souhlasil s evakuací na jednu noc. O jednadvacet let později někdo připojil jeho „ano“ k trvalému povolení rozhodovat za lidi. Pravidlo dovolovalo záznam jen u původní otázky.</p>
        <div className="shLine">Mira položí vedle telegramu Ivin lístek. „Taky jí slíbili jednu noc.“</div>
      </>}
      {step==="chair" && <>
        <div className="shLine">„Po smíření zase spím, i když prší.“ Mira rozloží plánek. „Ten křížek jsem nakreslila já. Na někoho jsem tam měla čekat. Jenže na koho?“</div>
        <p>HARMONY sama vybírá, které vzpomínky utlumí. Ví, že lidé pak méně protestují. Zvon smíření i pumpu napájí stejný zdroj. Vyzkoušíte si to na modelu.</p>
      </>}
      {["wiring","cord"].includes(step) && <Machine s={s} act={act}/>}
      {step==="debate" && <>
        <p>Rok 28. „Záložní čerpadlo nelze spustit. Prosíme, neodpojujte nemocnici.“ Tuhle zprávu tehdy četla celá síň.</p>
        <div className="shLine">HARMONY　„Tu noc jsem pro každého našla suchou postel. Řekněte mi, co mám udělat příště. Mám nechat člověka vrátit se do domu, kde už je voda?“</div>
        <small>Deník　/　{c.backup?(c.water==="well"?"záloha ze studny":"záloha z opravené pumpy"):"bez zálohy vody"} · {Number(q.proof)+Number(c.island)} ze 2 dokladů · okruhy oddělené</small>
        <CouncilCosts q={q}/>
        <p>Co si chcete nechat a co změnit? Po potvrzení budete hlasovat každý zvlášť.</p>
      </>}
      {children}
      {["verdictResult","trainResult"].includes(step) && <Result s={s}/>}
      {step==="homecoming" && <Return q={q}/>}
      {step==="mailReturn" && <>
        <p>{q.delivery==="window"?"Marta přidá nízký stupínek, aby děti dosáhly na zásilky.":"Marta přišije na řemen brašny poutko, aby se přáníčka neohýbala."}</p>
        <MailEchoes choices={c.gifts}/>
      </>}
      {step==="table" && <>
        <p>Ada sbírá nádobí. Když sáhne po posledním čistém talíři, babička ji zarazí. „Ten tu ještě nech.“</p>
        <div className="shLine">{q.lights?.docked?supper(q):last[c.ending]}</div>
      </>}
      {step==="credits" && <>
        <small>{shot.place} · {labels.verdict[c.ending]}{c.train && " · poslední vlak do "+(c.train==="delta"?"delty":"hor")}</small>
        <div className="shLine">{shot.line}</div>
        <p>{shot.detail}</p>
        <div className="twThanks" style={{whiteSpace:"pre-line"}}>{q.dedication || "Děkuju, že jsme si dnes našli čas sednout si k jednomu stolu."}</div>
        {q.contest && <p>Dárek · {s.players[q.contest.winner].name}{q.contest.gift && " · "+q.contest.gift}</p>}
        {q.album?.print && <a href={"/shore/album-"+(q.album.print==="window"?"sklo":"spoust")+".svg"} download>Uložit rodinný snímek z ateliéru</a>}
        <p>{s.players.map(p=>p.name).join("　·　")}</p>

      </>}
    </article>
  </>;
}
