import { useState } from "react";

const labels=["Zvonek","Přepážka","Razidlo"];
const categories=["Pátrání","Spolupráce","Průzkum","Zkouška"];
const memories=[["prolog-2","Světlo v okně"],["garden","Solné zahrady"],["mine","Měděné doly"],["hall","Sněmovna"]];

function Letter({card,q}) {
  const [picked,pick]=useState(null);
  return <details className="alNote">
    <summary>{card.ending?"Otevřít soukromý vzkaz":"Vybrat si vzpomínku na cestu"}</summary>
    {card.ending?<><small>{card.title}</small><div className="shLine">{card.ending}</div></>:
      <><div className="shChoices">{[...memories,...(q.album?.print?[["album-"+(q.album.print==="window"?"sklo":"spoust"),"Ateliér"]]:[])].map(([img,label])=>
        <button key={img} aria-pressed={img===picked} onClick={()=>pick(img)}>{label}</button>)}</div>
        {picked && <a href={"/shore/"+picked+".svg"} download><img className="alPhoto" src={"/shore/"+picked+".svg"} alt="Uložit obrázek na památku"/>Uložit obrázek</a>}</>}
  </details>;
}
function Task({card,q,act}) {
  if (!card) return null;
  if (q.step==="gift") return <details className="lmCard"><summary>Tvoje karta · <strong>{card.title}</strong></summary>
    <p>Úkol dostaneš cestou jen na svůj telefon. Smíš ho vynechat.</p></details>;
  if (!card.options) return <Letter card={card} q={q}/>;
  return <div className="alNote">
    <small>Jen pro tebe　/　{card.title}</small>
    {card.choice===null?<><p>{card.task}</p>
      <div className="shChoices">{card.options.map((label,k)=><button key={label} onClick={()=>act("task",k)}>{label}</button>)}
        <button onClick={()=>act("task",-1)}>Vynechat</button></div></>:
      <p>{card.choice<0?"Kartu necháváš stranou.":card.options[card.choice]+" · U stolu tě čeká soukromý vzkaz."}</p>}
  </div>;
}

function Reconstruction({item,act,locked}) {
  const [sequence,select]=useState([]);
  const {options,prompt,k}=item;
  const length=options.length-1;
  return <section className="alNote">
    <small>Pátrání　/　záznam {k+1}</small>
    <p>{prompt} Jeden dílek zůstane stranou.</p>
    <p aria-live="polite">{Array.from({length},(_,i)=>options[sequence[i]]??"…").join(" → ")}</p>
    <div className="shChoices">{options.map((label,i)=>{
      const active=sequence.includes(i);
      return <button key={i} aria-pressed={active} disabled={locked || (!active && sequence.length===length)}
        onClick={()=>select(active?sequence.filter(v=>v!==i):[...sequence,i])}>{label}</button>;
    })}</div>
    <div className="shChoices">
      <button disabled={locked || sequence.length!==length} onClick={()=>act("submit",sequence,k)}>Odevzdat záznam {k+1}</button>
      {k>=3 && <button disabled={locked} onClick={()=>act("submit",null,k)}>Vynechat záznam {k+1}</button>}
    </div>
    <small>Odevzdání je konečné</small>
  </section>;
}

export function Extras({s,act}) {
  const q=s.shore, c=q.contest, me=s.players[s.me], locked=me?.ready;
  const tasks=c?.quizzes.length>0;
  const pending=c?.quizzes.find(item=>!item.submitted);
  if (!q.personal && !tasks && !c?.relay.length && !(c && q.step==="gift")) return null;
  return <div className="alExtras">
    <Task card={q.personal} q={q} act={act}/>
    {c && q.step==="gift" && <details className="lmCard">
      <summary>Soutěž o dárek · pravidla</summary>
      <p>Hrají {s.players.filter((_,i)=>c.eligible[i]).map(p=>p.name).join(", ")}. {c.count?"Počet kategorií · "+c.count:"Výherce si dárek domluví s rodinou."}</p>
      <p>Získat můžeš 100 bodů, za každý z deseti úkolů 10. Třikrát spoj stopy, třikrát předej informaci, dvakrát se vyptávej a po večeři vyřeš dvě rekonstrukce.</p>
      <p>Rychlost, příběhové volby ani soukromé karty se nepočítají. Při shodě rozhodne rozstřel, pak jediný los.</p>
    </details>}
    {c?.relay.map(r=><div key={r.k}>
      {r.own && <button disabled={locked} onClick={()=>act("share",r.k)}>Předat stopu bez jména · {labels[r.k]}</button>}
      {!!r.shared.length && <details><summary>{labels[r.k]} · předané stopy ({r.shared.length})</summary>
        {r.shared.map((line,i)=><p key={i}>{line}</p>)}</details>}
    </div>)}
    {tasks && (pending ? <Reconstruction key={pending.k} item={pending} act={act} locked={locked}/> :
      <p role="status">Tvoje záznamy jsou uzavřené.</p>)}
    {locked && (tasks || c?.relay.some(r=>r.own)) && <p>Pokud chceš ještě něco odevzdat, zruš své potvrzení.</p>}
  </div>;
}

export function Finish({s,act}) {
  const q=s.shore, c=q.contest, [index,pick]=useState(null);
  const tie=q.step==="tiebreak";
  if(q.step!=="awards") return <article className="pmPage">
    <small>{tie?"Shoda nejlepších":"Soutěž o dárek"}</small>
    <h1>{tie?"Rozstřel u zdroje":"Poslední zápis"}</h1>
    <p>{tie?"Stejný počet bodů mají "+c.finalists.map(i=>s.players[i].name).join(", ")+". Rozhoduje jedna soukromá hádanka. Pokud shoda potrvá, rozhodne jeden los.":
      "Na telefonech obnovte dvě události z cesty. Na pořadí záleží. Každý záznam můžete odevzdat jen jednou nebo ho vynechat."}</p>
    <p role="status">{c.outstanding?"Čekáme na odpovědi · "+c.outstanding:"Všechny záznamy jsou uzavřené."}</p>
    <details><summary>Otevřít deník posádky</summary>
      <p>U zvonku šla za vlnou klíčová destička. Za klíčem měsíc a pak list. Za listem zazněl zvon.</p>
      <p>Zdroj byl vpravo dole na poli 6. Z něj vedl proud doleva k odbočce 5. K pumpě směřoval nahoru a doprava. Ke zvonu doleva a nahoru. Pole čteme po řádcích od 1 do 6.</p>
    </details>
  </article>;
  return <article className="pmPage">
    <small>{c.draw?"Rozhodl jediný los":c.finalists.length>1?"Rozhodl rozstřel":"Nejvyšší počet bodů"}</small>
    <h1>Dárek získává {s.players[c.winner].name}</h1>
    <div className="alScores">
      <small>{categories.join(" · ")}</small>
      {c.scores.map((score,i)=>score && <p key={i}><strong>{s.players[i].name}</strong>　{score.points.join(" + ")} = {score.total}</p>)}
    </div>
    {c.gift?<div className="shLine">Vybraný dárek · {c.gift}</div>:!c.count?<p>Výherce si dárek domluví s rodinou osobně.</p>:
      c.options?<><p>Vyber si jednu kategorii. Po potvrzení ji uvidí všichni a nepůjde změnit.</p>
        <div className="shChoices">{c.options.map((name,i)=><button key={i} aria-pressed={i===index} onClick={()=>pick(i)}>{name}</button>)}</div>
        <button disabled={index===null} onClick={()=>act("claim",index)}>Potvrdit dárek</button></>:<p>Výherce vybírá dárek na svém telefonu.</p>}
  </article>;
}
