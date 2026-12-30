import Streets from "./streets-view";
import Windows from "./windows-view";
import Talk from "./talk-view";
import ShoreTools, { panorama } from "./shore-tools";
import AlbumView, { photoScene } from "./album-view";
import { Extras, Finish } from "./contest-view";
import CouncilView, { CouncilCosts } from "./council-view";
import { labels } from "./council";
import ValleyView, { Costs } from "./valley-view";
import { proposals } from "./valley";
import { Cinema } from "./explore-view";
import PostView from "./post-view";
import { useEffect, useState } from "react";

import { scenes } from "./shore-story";
const symbols = { O: "Oko", M: "Měsíc", V: "Vlna", S: "Slunce", Z: "Zvon", K: "Klíč", L: "List" };
const portOptions = { ferry: "Převoz", hearing: "Slyšení", skip: "Zdržuji se" };

function Tiles({ q, player, act }) {
  const [picked, pick] = useState(null);
  return <>
    <div className="shTiles">
      {q.tiles.map((tile, i) => <button key={tile} disabled={!player}
        aria-pressed={i === picked} onClick={() => {
          if (picked == null) return pick(i);
          if (picked !== i) act("swap", [picked, i]);
          pick(null);
        }}>
        <img alt="" src={"/shore/" + tile + ".svg"} />{symbols[tile]}
      </button>)}
    </div>
    {!q.solved && player && <p>{picked === null ? "Klepni na dvě destičky, které chceš prohodit." : "Vybráno • " + symbols[q.tiles[picked]] + ". Vyber druhou destičku."}</p>}
  </>;
}

function Files({ q, player, act }) {
  return ["files", "conflict"].map((key, index) => {
    const selection = q[key];
    return <div key={key} className="shRow">
      <strong>{index ? "Které dvě zprávy si odporují v délce pobytu?" : "Jízdenka → podepsaný poukaz → zápis v knize → zrušení spoje"}</strong>
      <div className="shSlots">{Array.from({ length: index ? 2 : 4 }, (_, i) =>
        <span key={i}>{selection[i] || "·"}</span>)}</div>
      {player && <div className="shChoices">{[..."ABCDEF"].map(id =>
        <button key={id} onClick={() => act(key, id)} aria-pressed={selection.includes(id)}
          disabled={!selection.includes(id) && selection.length >= (index ? 2 : 4)}>{id}</button>)}</div>}
    </div>;
  });
}

function Vote({ s, act }) {
  const options = s.shore.council ? {...labels[s.shore.topic],skip:"Zdržuji se"} : s.shore.valley ? {...proposals[s.shore.topic],skip:"Zdržuji se"} : s.shore.mailVote ? { window:"Okno", bag:"Brašna", skip:"Zdržuji se" } : portOptions;
  const q = s.shore, speaker = q.step === "speaker";
  return <>
    {speaker ? <p>Za posádku rozhoduje {s.players[q.speaker].name}.</p> :
      q.counts && <p role="status">{(q.counts.skip !== s.players.length) ? "O první místo se dělí více návrhů." : "Všichni se zdrželi."} Promluvte si a hlasujte znovu.</p>}
    {q.council ? <CouncilCosts q={q}/> : q.valley ? <Costs v={q.valley} topic={q.topic}/> : q.mailVote ? <>
      <p><strong>Okno</strong>　Zásilky lze vyzvednout u hodin každý den. Sousedé uvidí, kdo přijde.</p>
      <p><strong>Brašna</strong>　Marta zajistí soukromí. Kdo ji mine, počká na další obchůzku.</p>
    </> : <>
    <p><strong>Převoz</strong>　Iva pojede dnes. Pro další rodiny budete potřebovat dva nezávislé zdroje.</p>
    <p><strong>Slyšení</strong>　Kniha zůstane celá pro všechny. Iva stráví další noc ve městě.</p>
    </>}
    {s.me >= 0 && (!speaker || s.me === q.speaker) && (q.ballot ?
      <p>Tvůj hlas je uložený • {options[q.ballot]}</p> :
      <div className="shChoices">{Object.entries(options).map(([k, label]) =>
        (!speaker || k !== "skip") && (!q.candidates || k==="skip" || q.candidates.includes(k)) && <button key={k} onClick={() => act(speaker ? "decide" : "ballot", k)}>{label}</button>)}</div>)}
    {s.me >= 0 && q.ties >= 2 && !speaker && <details>
      <summary>Pověřit mluvčího</summary>
      <p>Pokud se všichni shodnete na stejném člověku před dokončením hlasování, rozhodne za vás.</p>
      <div className="shChoices">{s.players.map((p, i) =>
        <button key={i} aria-pressed={q.delegate === i} onClick={() => act("delegate", i)}>{p.name}</button>)}</div>
    </details>}
  </>;
}

function Chapter({ s, act, error }) {
  const q = s.shore, step = q.step, player = s.me >= 0;
  const [copy, showCopy] = useState(false);
  if (photoScene(step)) return <AlbumView s={s} act={act}/>;
  if (["exam","tiebreak","awards"].includes(step)) return <Finish s={s} act={act}/>;
  if (q.council) return <CouncilView s={s} act={act}>
    {q.topic && <Vote s={s} act={act}/>}
  </CouncilView>;
  if (q.valley) return <ValleyView s={s} act={act}>
    {q.topic && <Vote s={s} act={act}/>}
  </ValleyView>;
  if ((q.post && !q.mailVote) || step === "delivered") return <PostView error={error} s={s} act={act}/>;
  const [image, tag, title, line] = q.mailVote && step === "vote"
    ? [4, "Pošta beze jmen   /   Tajné hlasování", "Kam pověsit vlaštovku?", "Každý rozhoduje na svém telefonu."]
    : scenes[step];
  const puzzle = step === "bell" || step === "forms";
  const ferry = q.decision === "ferry";
  return <>
    {!panorama(q) && step !== "forms" && step !== "bell" && <div className="shScene"><img src={"/shore/prolog-" + image + ".svg"} alt="" /></div>}
    <article>
      <small>{tag}</small>
      <h1>{title}</h1>
      {step==="gift" && q.walking ? <>
        <div className="shLine">Na tabuli svítí „Nikdo nečeká“. Pod ní stojí žena s lístkem číslo 41.</div>
        <p>Před 54 lety zhaslo město a zastavily se pumpy. Sedm Vyvolených pak svěřilo síť systému HARMONY. Vrátil lidem vodu a světlo. Dnes rozhoduje i o tom, kdo smí přes řeku.</p>
        <p>Jste posádka posledního přívozu. Najděte u branky Ivu a zjistěte, proč ji HARMONY nepustí domů.</p>
      </> : line && <div className="shLine">{line}</div>}
      {step === "gift" && !q.walking && <p>Až všichni potvrdíte na telefonu, hostitel otočí stránku. Času máte dost.</p>}
      {step==="iva" && q.walking && <p>„Dřív jsem ten přívoz řídila já. Zvonek na molu ukládá žádosti cestujících. Opravte ho a uslyšíte, o co jsem včera prosila.“</p>}
      {step === "iva" && !q.walking && <p>Poznáváte hlas z vyprávění. Iva tu kdysi vozila lidi přes řeku. Teď má platný lístek 41 a na tabuli místo odjezdu pomlčku. Zjistěte proč.</p>}
      {step === "echo" && <><p>„Potřebuju nocleh. Jen na jednu noc, prosím. Ráno se vrátím.“</p><p>Iva přikývne. „To jsem já. Včera jsme měli vodu až v kuchyni. Dneska už Ondra vytírá.“</p></>}
      {q.cards.length > 0 && <div className="shCards">
        <small>{s.solo?"Stopy celé posádky":"Jen pro tebe　/　popiš ostatním"}</small>
        {q.cards.map(c => <p key={c.id}><strong>{c.id}</strong>　{c.text}</p>)}
      </div>}
      {step === "bell" && <Tiles q={q} key={q.revision} act={act} player={player} />}
      {step === "forms" && <>
        {player && <p>Skládejte společné řady po písmenech. Druhým klepnutím zprávu odebereš.</p>}
        <Files q={q} player={player} act={act} />
      </>}
      {puzzle && (q.solved ?
        <p role="status">{step === "bell" ? "Západka zapadla. Dvakrát klepněte na stůl." : "Lístek 41 → poukaz 81 → žádost 63. Našli jste nesrovnalost."}</p> :
        player && <details><summary>Chci nápovědu</summary>
          {step === "bell" ? <><p>Spojte nejprve dvojice se slovem „hned“.</p>
            <details><summary>Ještě jednu</summary><p>Jeden řetěz začíná vlnou. Druhý začíná listem. Který patří vlevo?</p></details></> :
            <><p>Sledujte číslo 41. Kdo zmiňuje lístek i poukaz?</p>
              <details><summary>Ještě jednu</summary><p>Porovnejte, co slyšela Mira a co se u stejného poukazu píše v knize.</p></details></>}
        </details>)}
      {step === "seal" && <p>Iva si sundá brýle. „Ukažte jim, co mi udělali. Adresu škrtněte. Jestli to pomůže i těm vzadu, jednu noc tady ještě zvládnu.“</p>}
      {["vote", "speaker"].includes(step) && <Vote s={s} act={act} />}
      {step === "evidence" && <>
        <small>Převoz {q.counts.ferry}　·　Slyšení {q.counts.hearing}　·　Zdržení {q.counts.skip}</small>
        {q.speaker != null && <p>Rozhodl mluvčí • {s.players[q.speaker].name}</p>}
        <div className="shLine">{ferry ? "Ada z okna odpovídá na babiččiny dva údery. Vedle ní mává Ivin syn Ondřej pantoflemi." : "Iva poprosí Miru, aby spolu zavolaly synovi. Ráno u přepážky čeká dalších sedm rodin. Sněmovna převzala zapečetěnou knihu."}</div>
        {!q.proof && <>
          <p>Valeův protokol uvádí, že při druhém úderu vyplul Teren. Kdo to může nezávisle potvrdit?</p>
          <div className="shChoices">
            <button disabled={!player} onClick={() => showCopy(true)}>Kancelář · Podle Valeova protokolu při druhém úderu vyplul Teren.</button>
            <button disabled={!player} onClick={() => act("witness", "island")}>Celnice · Z okna jsem po dvojím zazvonění viděla přistát Teren.</button>
          </div>
          {copy && <p role="status">Kancelář opisuje Valeův protokol. Kdo další viděl loď na vlastní oči?</p>}
        </>}
        {q.proof && <p>Doklad řeky je v deníku. {ferry ? "Vale i celnice viděli tutéž loď ze dvou míst." : "Pečeť zůstala celá."}</p>}
      </>}
      {step === "end" && <div className="shCards">
        <small>Deník posádky　/　Přístav</small>
        <p>{ferry ? "Iva je doma. Pro ostatní máme dvě svědectví." : "Iva čeká ve městě. Rodinám zůstala kniha s pečetí."}</p>
        <p>{q.withPost ? "Pod hodinami vás zastaví pošťačka Marta. Až budete připravení, vydejte se za ní." : q.withValley ? "Po stopách razidla zamíříte za město." : "Tady vaše cesta přístavem končí."}</p>
      </div>}
    </article>
  </>;
}

export default function ShoreView({ s, send, leave, error, posting, movement }) {
  const q = s.shore, n = s.players.length, me = s.players[s.me];
  const count = s.players.filter(p => p.ready).length;
  const street=!s.paused && s.field?.active;
  const art=!s.paused && !street && panorama(q);
  const finished = q.step === "credits" || (q.step === "dam" && !q.solved) || (!q.withValley &&
    (q.step === "delivered" || (q.step === "end" && !q.withPost)));
  const act = (op, value, part) => send("shore", {
    part, version:q.step==="lights" ? q.lights.version : q.step==="photo" ? q.album.pieces[part]?.version :
      q.step==="develop" ? q.album.mine : q.council ?
      (q.step==="wiring" ? q.council.tiles[part]?.version : q.step==="objection" ? q.council.argument.join("") : q.council.cut??"")
      : q.valley?.versions?.[part],
    step: q.step, revision: q.revision, op, value,
    seatVersion:q.post?.seatVersion, teamVersion:q.post?.teamVersion,
  });
  useEffect(() => { window.scrollTo(0, 0); }, [q.step, q.ties, q.post?.puzzle?.solved, q.post?.open]);
  return <main data-street={street || undefined} data-step={q.step} data-art={art || undefined} className={"shore " + (me ? "personal" : "shared")}>
    <ShoreTools s={s} leave={leave} posting={posting} canPause={s.admin && !finished} pause={()=>act("pause",!s.paused)}/>
    {s.solo && <div className="soloSeats">
      {((!street && q.step!=="gift") || q.step==="parcels") && <label>Sólo · Hraješ za <select disabled={posting} value={s.me} onChange={e=>send("switch",{actor:Number(e.target.value)})}>
        {s.players.map((p,i)=><option key={i} value={i}>{p.name}</option>)}
      </select></label>}
      {!street && q.step!=="gift" && <button disabled={posting} onClick={()=>{
        if(confirm("Začít zkoušku od začátku? Přepíšeš pouze svůj sólo postup.")) send("create",{solo:true,actor:0});
      }}>Od začátku</button>}
      {s.noTabSave && <span>Prohlížeč neuložil přístup ke zkoušce.</span>}
    </div>}
    {street ? <Streets key={q.step+s.me} s={s} act={act} posting={posting} movement={movement} error={error}/> : <>
    {art && <div className="lmVista" key={"art-"+q.step} aria-hidden="true">
      <img src={"/shore/luma/"+art+".svg"} alt="" fetchPriority="high"/>
      <div className="lmDust"/>
    </div>}
    <fieldset className="shControls" disabled={posting} aria-busy={posting}>
    {s.paused ? <article><h1>Pauza u řeky</h1><p>Posádka počká. Hostitel může pokračovat ve stejném kroku.</p></article> :
      <Chapter error={error} key={q.step+s.me} s={s} act={act} />}
    {!s.paused && me && <Talk key={"talk-"+q.step+s.me} s={s} act={act} error={error}/>}
    {!s.paused && q.windows && <Windows key={"windows-"+q.step+s.me} s={s} act={act} error={error}/>}
    {!s.paused && q.cinema && ["parcels","office","delivered","table","credits"].includes(q.step) && <Cinema key={"cinema-"+q.step}/>}
    {!s.paused && !(s.solo && q.step==="gift") && <Extras key={"extras-"+q.step+s.me} s={s} act={act}/>}
    {error && <div className="shAlert" role="alert">{error}</div>}
    {s.solo && !q.solved && !finished && <p>Pokud úkol vyžaduje dalšího hráče, přepni nahoře postavu.</p>}
    {!s.paused && !finished && <div className="shDock">
      <div>
        {!s.solo && q.solved && <div className="lmProgress" aria-hidden="true">{s.players.map((p,i)=><i key={i} data-ready={p.ready}/>)}</div>}
        {s.solo ? <small>Zkouška pro jednoho</small> : <><small>{q.step === "vote" ? "Hlasy" : q.solved ? "Připraveno" : "Posádka"}　{(q.solved || q.step === "vote") && count + " / " + n}</small>
        <div className="shPeople" aria-live="polite">{s.players.map(p =>
          <span key={p.name} className={p.ready ? "checked" : ""}>{p.ready ? "✓ " : ""}{p.name}{!p.online && " · offline"}</span>)}</div></>}
      </div>
      {q.solved && (me ? <button className="shGo" aria-pressed={me.ready} onClick={() => act("read", !me.ready)}>
        {s.solo ? (q.step==="gift"?"Vstoupit do přístavu":"Pokračovat →") : me.ready ? "✓ Čekám • zrušit" : "Můžeme dál"}</button> :
        s.admin ? <button className="shGo" disabled={count !== n || (q.step === "paths" && s.players.some(p=>!p.online))} onClick={() => act("next")}>{q.step==="supply" && !q.valley.reconsider ? "Odjet k hrázi →" : "Pokračovat →"}</button> :
        <p>{count === n ? "Pokračuje hostitel" : "Potvrďte na telefonech"}</p>)}
    </div>}
    </fieldset>
    </>}
    {posting && <div role="status" className="shSaving">Ukládám tah…</div>}
    {s.admin && !street && <a target="_blank" rel="noopener noreferrer" href={"/tv#" + s.code + "-" + s.tvKey}>Otevřít TV ↗</a>}
  </main>;
}
