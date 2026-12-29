import { sleeveLine } from "./farewell";
import { useState } from "react";

const names=["A","B","C","D","E","F"];
const pictures={window:"sklo",bulb:"spoust"};
const variants={window:"U výlohy",bulb:"Mezi dcerami"};
const titles={
  scraps:"Obálka pod lavičkou",studio:"Poslední políčko",photo:"Šest útržků",
  reflection:"Koho čtečka přehlédla?",develop:"Jedna skleněná deska",
  portrait:"Po letech",sleeve:"Tři jména",
};
export function photoScene(step) {
  return Object.hasOwn(titles,step);
}

function Fragment({image}) {
  const pos=(image%3)*50+"% "+Math.floor(image/3)*100+"%";
  return <span className="alPart" style={{backgroundPosition:pos}}/>;
}
function Puzzle({s,act}) {
  const q=s.shore, pieces=q.album.pieces;
  const [picked,pick]=useState(s.me);
  const own=pieces[picked];
  const editable=own && !q.solved;
  const full=pieces.every(p=>p?.slot!=null);
  return <>
    <p>{q.solved?"Fotografie drží pohromadě. Nechte každého, ať si ji v klidu prohlédne.":
      full?"Hrany nesedí. Vyjměte své díly, které na sebe nenavazují, a zkuste je prohodit." :
      own?"Vyber útržek a potom volné místo na snímku. Přesunout můžeš jen vlastní díly.":"Domluvte se, které hrany na sebe navazují. Držitelé přikládají útržky na telefonech."}</p>
    <div className="alWork">
      <div className={"alFrame"+(q.solved?" complete":"")}>
        {names.map((_,slot)=>{
          const id=pieces.findIndex(p=>p?.slot===slot);
          return <button key={slot} aria-label={"Místo "+(slot+1)} disabled={!editable || id>=0}
            onClick={()=>act("mount",slot,picked)}>
            {id<0?slot+1:<><Fragment image={pieces[id].image}/>
              {!q.solved && <b>{names[id]}</b>}</>}
          </button>;
        })}
      </div>
      {!q.solved && (own ? <div>
        <div className="alTray">{pieces.map((p,id)=>id%s.players.length===s.me && <button
          key={id} aria-label={"Útržek "+names[id]} aria-pressed={id===picked} onClick={()=>pick(id)}>
          <Fragment image={p.image}/>{names[id]} · {p.slot==null?"v ruce":"místo "+(p.slot+1)}
        </button>)}</div>
        <button disabled={own.slot==null} onClick={()=>act("mount",null,picked)}>Vyjmout {names[picked]}</button>
      </div>:<div className="alRoster">{names.map((name,k)=><p key={name}>
        <strong>{name}</strong>　{s.players[k%s.players.length].name} {pieces[k] && "✓"}</p>)}</div>)}
    </div>
    {!q.solved && <details><summary>Potřebujeme vodítko</summary>
      <p>Začněte štítem cukrárny U Dvou lip. Zkuste navázat svislé hrany rámu výlohy a prkna pod nohama.</p>
    </details>}
  </>;
}

function Reflection({s,act}) {
  const done=s.shore.album.found, player=s.me>=0;
  function locate(e) {
    const rect=e.currentTarget.getBoundingClientRect();
    if (e.detail) act("detail",[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]);
  }
  return <>
    <p>{done?"Ve výloze se odráží fotografka. Na rukávu má hvězdu. Týna měla pravdu.":
      player?"Dotkni se na snímku místa, které dokazuje, že tu byly tři.":"Na telefonech označte důkaz, že tu byly tři."}</p>
    <button className="alGlass" aria-label="Najít detail na snímku" onClick={locate} disabled={done || !player}
      onKeyDown={e=>{if(e.key==="Enter" || e.key===" "){e.preventDefault();e.currentTarget.nextElementSibling.open=true;}}}>
      <img src="/shore/album-okno.svg" alt="Dvě dívky před cukrárnou a velké skleněné okno."/>
      {done && <i/>}
    </button>
    {player && !done && <details><summary>Vybrat místo podle popisu</summary>
      <div className="shChoices">{["Štít cukrárny","Lístek v ruce","Odraz v okně"].map((item,i)=>
        <button key={item} onClick={()=>act("detail",[[.2,.25],[.2,.72],[.8,.4]][i])}>{item}</button>)}</div>
    </details>}
    {done && <div className="shLine">Ema přejede prstem po snímku. „Tady jsem jí dělala uši. A ona mi pak celý roky tvrdila, že mě na tý fotce má.“</div>}
  </>;
}

export default function AlbumView({s,act}) {
  const q=s.shore, a=q.album, step=q.step;
  const image={scraps:"pristav",studio:"atelier",portrait:pictures[a.print],sleeve:pictures[a.print]}[step];
  return <article className="pmPage alPage">
    <small>Album　/　{step==="scraps"?"Pod hodinami":step==="studio"?"Po zasedání":"U Dvou lip"}</small>
    <h1>{titles[step]}</h1>
    {image && <img className="alPhoto" src={"/shore/album-"+image+".svg"} alt={["portrait","sleeve"].includes(step)?variants[a.print]:""}/>}
    {step==="scraps" && <>
      <p>Děti pod lavičkou našly šest útržků. {q.delivery==="window"?"Předají je Martě u okénka.":q.delivery==="bag"?"Doběhnou Martu s brašnou u mostu.":"Donesou je rovnou Miře."}</p>
      <div className="shLine">„Jsme tu všechny tři.“ Pod tím razítko archivu. Dvě osoby.</div>
      <p>„To je Týnina fotka z dětství. Nesla jsem ji do opravy.“ Mira ukáže díru v obálce. Zůstala v ní mouka a mosazná spona. Schovejte útržky do návratu ze Sněmovny.</p>
    </>}
    {step==="studio" && <>
      {q.council.practice && <small>Zkouška Alba · Rozdělení pravomocí</small>}
      <div className="shLine">„Máte je všechny? Já jsem ten snímek chtěla dát mámě. Je to jediná fotka, na který jsme spolu.“</div>
      <p>Týna podá Miře potrhanou obálku. Na čtečce svítí dvě tečky. Týna přitom napsala „Jsme tu všechny tři.“</p>
    </>}
    {step==="photo" && <Puzzle s={s} act={act}/>}
    {step==="reflection" && <Reflection s={s} act={act}/>}
    {step==="develop" && <>
      <div className="shLine">„Co kdybychom se dnes vyfotily znovu?“</div>
      <p>Emě zbývá poslední deska. Ola jí přinese dávno zaplacenou spoušť s hadičkou. Je na ní stejná mosazná spona jako v obálce.</p>
      <div className="alOptions">{Object.entries(variants).map(([id,title],k)=>
        <section key={id}><strong>{title}</strong>
          <p>{k?"Hadička dosáhne až k židli mezi dcerami. Ema může spoušť stisknout sama.":"Sestry si stoupnou jako tenkrát. Ema se znovu objeví v odrazu."}</p>
          {s.me>=0 && <button aria-pressed={a.mine===id} onClick={()=>act("propose",id)}>{title}</button>}
          <p>{a.totals[k]} z {s.players.length}</p>
        </section>)}</div>
      <p role="status">{q.solved?(a.changed?"Návrh se změnil. Před vyvoláním snímku prosím všichni potvrďte znovu.":"Shodli jste se. Potvrďte, že se snímek může vyvolat."):"Vyslechněte každého. Návrh můžete měnit, dokud se všichni neshodnete. Deska počká."}</p>
    </>}
    {step==="portrait" && <div className="shLine">{a.print==="window"?
      "Ema zvedne nad hlavu dva prsty. V odraze se směje tak, že poprvé v životě zapomene dát povel k úsměvu.":
      "Tentokrát udělají uši obě dcery mamince. Ema si sedne mezi ně a stiskne balónek."}</div>}
    {step==="sleeve" && <div className="shLine">{sleeveLine(q.council.ending,a.print)}</div>}
  </article>;
}
