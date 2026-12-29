import { useRef, useState } from "react";
import { reunion } from "./reunions";
import { conversation, afterword } from "./voices";

function Face({step}) {
  return <img alt="" width="90" height="90" src={"/shore/faces/"+step+".svg"}/>;
}

function Exchange({person,entry,act,locked,scored}) {
  const {asked=0,reply}=entry??{};
  const [last,select]=useState(asked&1?0:1);
  const show=asked&(1<<last)?last:asked&1?0:1;
  return <div className="twExchange">
    {reply==null && !locked && <>
      {person.ask.map(([text],k)=>(
        <button key={text} className="twQuestion" aria-pressed={!!(asked&(1<<k)) && show===k}
          onClick={()=>{
            select(k);
            if(!(asked&(1<<k))) act("ask",k);
          }}>{text}</button>))}
    </>}
    {reply!=null && <p className="twYou">{person.say[reply][0]}</p>}
    <div aria-live="polite">
      {reply!=null ? <blockquote>„{person.say[reply][1]}“</blockquote> :
        !!asked && <blockquote>„{person.ask[show][1]}“</blockquote>}
    </div>
    {locked && reply==null?<p>Zruš své potvrzení, pokud chceš pokračovat v rozhovoru.</p>:
      reply!=null?<p>Rozhovor je uložený. U stolu na tebe počká vzkaz.</p>:
      asked?<><small>Co řekneš na rozloučenou?</small>
        {person.say.map(([text],k)=><button key={text} onClick={()=>act("reply",k)}>{text}</button>)}
      </>:<p>{scored?"První otázka se počítá do průzkumu.":"Kdykoliv můžeš odejít."}</p>}
  </div>;
}

function Reunion({q,act,locked}) {
  const {from,reply,follow}=q.reunion;
  const person=conversation(from,q.album);
  const scene=reunion(q,from,reply);
  const chosen=scene.choices[follow];
  return <div className="twExchange twAgain">
    <small>{scene.where}</small>
    <div className="twRecall">Minule od tebe zaznělo<p className="twYou">„{person.say[reply][0]}“</p></div>
    <blockquote>„{scene.line}“</blockquote>
    {chosen?<div role="status">
      <p className="twYou">{chosen[0]}</p>
      <blockquote>„{chosen[1]}“</blockquote>
      <p>Uloženo v tvém rozhovoru.</p>
    </div>:locked?<p>Pokud chceš odpovědět, zruš své potvrzení.</p>:<>
      {scene.choices.map(([text],k)=><button key={k} onClick={()=>act("follow",k)}>{text}</button>)}
      <p>Odpověď je dobrovolná. Uvidíš ji jen ty.</p>
    </>}
  </div>;
}

function Letters({q}) {
  const list=Object.entries(q.talk);
  const [current,choose]=useState(list.find(([_,e])=>e.reply!=null)?.[0]??list[0][0]);
  const person=conversation(current,q.album), entry=q.talk[current];
  const note=afterword(q,current,entry.reply);
  const later=entry.follow!=null?reunion(q,current,entry.reply):null;
  const chosen=later?.choices[entry.follow];
  return <>
    <div className="twList">
      {list.map(([step])=><button key={step} onClick={()=>choose(step)}
        aria-pressed={step===current}><Face step={step}/>{conversation(step,q.album).name}</button>)}
    </div>
    <div className="twLetter" key={current} aria-live="polite">
      <small>{person.name} · {person.role}</small>
      {note && <blockquote>{note}</blockquote>}
      {chosen && <div className="twPost"><small>P. S.</small><p>{chosen[2]}</p></div>}
      <details open={!note}><summary>Náš rozhovor</summary>
        {person.ask.map(([text,answer],k)=>entry.asked&(1<<k)?
          <div key={k}><p className="twYou">{text}</p><p>„{answer}“</p></div>:null)}
        {entry.reply!=null && <><p className="twYou">{person.say[entry.reply][0]}</p><p>„{person.say[entry.reply][1]}“</p></>}
        {chosen && <>
          <small>{later.where}</small>
          <p>„{later.line}“</p>
          <p className="twYou">{chosen[0]}</p><p>„{chosen[1]}“</p>
        </>}
      </details>
    </div>
  </>;
}

export default function Talk({s,act,error}) {
  const dialog=useRef(null);
  const [open,setOpen]=useState(false);
  const q=s.shore, step=q.reunion?.from??q.step, person=conversation(step,q.album);
  const archive=["table","credits"].includes(step) && q.talk;
  if(s.me<0 || (!person && !archive)) return null;
  const entry=q.talk?.[step], locked=s.players[s.me].ready;
  const title=archive?"Moje rozhovory":person.name;
  return <div className="twPrivate">
    <button className="twInvite" onClick={()=>{setOpen(true);dialog.current.showModal();}}>
      {person && <Face step={step}/>}
      {archive?"Moje rozhovory a vzkazy":q.reunion?person.name+(q.reunion.follow!=null?" · přečíst odpověď":" · navázat na rozhovor"):person.invite}
      <span aria-hidden="true">›</span>
    </button>
    <dialog className="lmPanel twTalk" ref={dialog} onClose={()=>setOpen(false)} aria-label={title}>
      {open && <>
        <header className="lmTop"><small>Jen pro tebe</small>
          <button onClick={()=>dialog.current.close()}>Zavřít</button>
        </header>
        {archive?<Letters q={q}/>:<>
          <div className="twFace"><Face step={step}/><div><h2>{title}</h2><p>{person.role}</p></div></div>
          {q.reunion?<Reunion q={q} act={act} locked={locked}/>:<Exchange person={person} entry={entry} act={act} locked={locked}
            scored={["garden","mine"].includes(step) && q.contest?.eligible[s.me] && !q.contest.visited}/>}
        </>}
        {error && <p role="alert">{error}</p>}
      </>}
    </dialog>
  </div>;
}
