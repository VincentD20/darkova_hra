import { randomBytes } from "node:crypto";
import { shore } from "./shore.js";

export function soloRoom(host,now=Date.now()) {
  const room={host,solo:true,phase:"lobby",offerShore:true,
    players:["Alex","Nela","Max","Ema"].map(name=>({
      name,token:randomBytes(24).toString("hex"),last:now,
    })),
  };
  shore(room,{token:host,action:"sail",walk:true,trip:"campaign",album:true,lights:true},now);
  return room;
}

// One private rehearsal owner can take all seats. A normal room can never
// request this adapter. Practice never records an entry for the family prize.
export function soloView(r,b,now=Date.now()) {
  if (r.solo!==true || b.token!==r.host) throw Error("Soukromá zkouška.");
  const i=b.actor??0;
  if (!Number.isInteger(i) || !r.players[i]) throw Error("Neznámá postava.");
  const q=r.shore;
  const play=(j,request)=>shore(r,{...request,token:j<0?r.host:r.players[j].token},now);
  const sync=j=>play(j,{action:"sync"});
  if (b.action==="shore") {
    const key="solo:"+b.id;
    if (!/^[a-f0-9]{24}$/.test(b.id)) throw Error("Neplatný tah.");
    if (!q.recent.includes(key)) {
      if (b.op==="read") {
        if (b.step!==q.step || b.revision!==q.revision || !sync(i).shore.solved)
          throw Error("Nejdřív dokonči úkol.");
        for (const [j,p] of r.players.entries()) {
          p.last=now;
          play(j,b);
        }
        play(-1,{...b,op:"next"});
      } else {
        play(i,b);
        if (b.op==="streetVisit") {
          q.walkers.forEach((p,j)=>{
            if (q.step!=="parcels" || q.post.routes[i]===q.post.routes[j]) p.visited=q.step;
          });
        }
        if (b.op==="ballot" || b.op==="propose") {
          for (const j of r.players.keys()) if (j!==i)
            play(j,{...b,version:q.album?.votes[j]});
        }
      }
      q.recent.push(key);
      if (q.recent.length>64) q.recent.splice(0,q.recent.length-64);
    }
  } else if (b.action==="move") play(i,b);
  else if (!["sync","create","switch"].includes(b.action)) throw Error("Soukromá zkouška.");
  const view=sync(i);
  view.solo=true;
  view.players.forEach(p=>{p.online=true;});
  if (view.shore.cards.length) view.shore.cards=r.players.flatMap((_,j)=>sync(j).shore.cards)
    .sort((a,b)=>a.id.localeCompare(b.id));
  return view;
}
