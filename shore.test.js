import test from "node:test";
import assert from "node:assert/strict";
import { covered } from "./app/api/post.js";
import { shore } from "./app/api/shore.js";
import { prints } from "./app/windows.js";

function journey(n = 4) {
  const token = i => (i + 2).toString().repeat(48);
  const r = {
    host: token(-1), tvKey: token(-2), offerShore: true, phase: "lobby",
    players: Array.from({ length:n }, (_, i) => ({ token:token(i), name:"P"+i, last:10 })),
  };
  let id = 0;
  const start = trip => shore(r, {action:"sail", token:r.host, trip}, 10);
  const view = (i=-1, now=10) => shore(r, {action:"sync", token:token(i)}, now);
  const command = (i, op, value) => ({
    action:"shore", step:r.shore.step, revision:r.shore.revision, token:token(i),
    seatVersion:r.shore.post?.seatVersion[i],
    teamVersion:r.shore.post?.teams[r.shore.post.routes[i]]?.version,
    id:String(++id).padStart(24,"0"), op, value,
  });
  const act = (...args) => shore(r, command(...args), 10);
  function next() {
    r.players.forEach((_,i) => act(i,"read",true));
    return act(-1,"next");
  }
  return {r, start, view, act, command, next};
}
test("Druhý břeh vyžaduje novou místnost a všechny přihlášené hráče", () => {
  for (const n of [3,7]) assert.throws(journey(n).start);
  const {r,start,act,view} = journey();
  delete r.offerShore;
  assert.throws(start);
  r.offerShore = true;
  r.players[0].last = -20000;
  assert.throws(start);
  r.players[0].last = 10;
  start();
  assert.throws(() => act(-2,"next"));
  assert.throws(() => act(-1,"read",true));
  assert.throws(() => act(0,"next"));
  for (let i=0;i<3;i++) act(i,"read",true);
  assert.equal(view(-2,60000).players[3].online,false);
  assert.throws(() => act(-1,"next"));
  assert.throws(() => shore(r,{action:"reset",token:r.host}));
  assert.equal(view().shore.step,"gift");
  act(-1,"pause",true);
  assert.throws(() => act(3,"read",true));
  act(-1,"pause",false);
  act(3,"read",true);
  assert.equal(act(-1,"next").shore.step,"night");
});
for (const n of [4,5,6]) test("Celý přístav • " + n + " hráčů, soukromí, opravy a opakování", () => {
  const {r,start,view,act,command,next} = journey(n);
  start();
  const deck = () => {
    const ids = r.players.flatMap((_,i) => {
      const cards = view(i).shore.cards;
      assert.ok(cards.length >= 1);
      return cards.map(c=>c.id);
    });
    assert.equal(ids.sort().join(""),"ABCDEF");
    assert.deepEqual(view().shore.cards,[]);
    assert.deepEqual(view(-2).shore.cards,[]);
  };
  const old = command(0,"read",true);
  for (let k=0;k<6;k++) next();
  assert.equal(view().shore.step,"bell");
  deck();
  assert.throws(()=>shore(r,old));
  assert.throws(()=>act(0,"read",true));
  const move = command(0,"swap",[0,2]);
  const late = command(1,"swap",[1,2]);
  shore(r,move,10);
  shore(r,move,10);
  assert.equal(r.shore.tiles[0],"V");
  assert.throws(()=>shore(r,late));
  for (const [k,v] of [..."VKMLZOS"].entries()) {
    const j = r.shore.tiles.indexOf(v);
    if (k!==j) act(k%n,"swap",[k,j]);
  }
  act(0,"read",true);
  act(1,"swap",[1,2]);
  assert.equal(view().players[0].ready,false);
  act(1,"swap",[1,2]);
  next();
  next();
  deck();
  for (const c of "BDCE") act(0,"files",c);
  for (const c of "CA") act(1,"conflict",c);
  assert.throws(()=>act(-1,"next"));
  act(1,"conflict","A");
  act(1,"conflict","D");
  assert.ok(view().shore.solved);
  next();
  next();
  assert.equal(view().shore.step,"vote");
  const decision = n===5 ? "hearing" : "ferry";
  act(0,"ballot",decision);
  assert.throws(()=>act(0,"ballot","skip"));
  for (const i of [-2,-1,1]) {
    const snapshot = JSON.stringify(view(i));
    assert.ok(!snapshot.includes(decision) && !snapshot.includes(r.players[0].token));
  }
  assert.equal(view(0).shore.ballot,decision);
  for (let i=1;i<n;i++) act(i,"ballot",decision);
  assert.equal(view().shore.decision,decision);
  assert.equal(view().shore.proof,n===5);
  if (n!==5) {
    assert.throws(()=>act(1,"witness","copy"));
    assert.throws(()=>act(1,"read",true));
    act(1,"witness","island");
  }
  assert.ok(view().shore.proof);
  assert.equal(next().shore.step,"end");
  assert.throws(()=>act(-1,"next"));
});
test("Zdržení, dvě remízy a jednomyslně pověřený mluvčí", () => {
  const {r,start,act,view} = journey();
  start();
  r.shore.step="vote";
  for (let i=0;i<4;i++) act(i,"ballot","skip");
  assert.equal(view().shore.ties,0);
  assert.throws(()=>act(0,"delegate",1));
  for (let k=0;k<2;k++) {
    for(let i=0;i<4;i++) act(i,"ballot",i%2?"ferry":"hearing");
    assert.equal(view().shore.step,"vote");
    assert.ok(!view().players.some(p=>p.ready));
  }
  for(let i=0;i<4;i++) act(i,"delegate",i===3?0:1);
  assert.equal(view().shore.step,"vote");
  act(3,"delegate",1);
  assert.equal(view().shore.step,"speaker");
  assert.throws(()=>act(0,"decide","hearing"));
  assert.throws(()=>act(-1,"next"));
  act(1,"decide","hearing");
  assert.equal(view().shore.proof,true);
});

test("Pošta připouští právě 726 ze všech 1053 rozdělení hráčů", () => {
  let total=0, allowed=0;
  for (const n of [4,5,6]) {
    for(let i=0;i<3**n;i++) {
      const lineup = Array.from({length:n}, (_,j) => Math.floor(i/3**j)%3);
      assert.equal(covered(lineup), new Set(lineup).size === 3);
      total++;
      if (covered(lineup)) allowed++;
    }
  }
  assert.equal(allowed,726);
  assert.equal(total,1053);
  assert.equal(covered([0,1,2,null]),false);
  assert.equal(covered([0,1,2,3]),false);
});

test("Změna sestavy ruší připravenost, výpadek nezmenšuje posádku", () => {
  const {start, r, act, command, next, view}=journey(6);
  assert.throws(()=>start("unknown"));
  start("post");
  next();
  assert.throws(()=>act(1,"path",3));
  assert.throws(()=>act(-1,"path",1));
  const cmds = [0,0,0,0,1,1].map((k,i)=>command(i,"path",k));
  const stale = command(0,"path",2);
  cmds.forEach(b=>shore(r,b,10));
  assert.throws(()=>shore(r,stale,10));
  assert.throws(()=>act(2,"read",true));
  assert.throws(()=>act(-1,"next"));
  act(5,"path",2);
  const old=command(1,"read",true);
  act(0,"read",true);
  act(3,"path",1);
  assert.ok(view().players.every(p=>!p.ready));
  assert.throws(()=>shore(r,old,10));
  for (let i=0;i<6;i++) act(i,"read",true);
  assert.throws(()=>shore(r,command(-1,"next"),60000));
  assert.equal(view().shore.step,"paths");
  assert.equal(act(-1,"next").shore.step,"parcels");
  assert.throws(()=>act(0,"path",1));
});

test("Pošta rozlišuje současné tahy skupin a skrývá cizí rozpracované úlohy", () => {
  const {start, r, act, command, next, view}=journey();
  start("post");
  next();
  [0,1,2,0].forEach((k,i)=>act(i,"path",k));
  next();
  const a=command(0,"rotate",1), b=command(1,"stop",3), c=command(2,"drive","D");
  const stale=command(3,"rotate",1);
  for(const entry of [a,b,c,a]) shore(r,entry,10);
  assert.throws(()=>shore(r,stale,10));
  assert.throws(()=>act(0,"drive","D"));
  assert.throws(()=>act(1,"gift",0));
  assert.throws(()=>act(2,"drive","Ů"));
  assert.throws(()=>act(2,"drive","start"));
  assert.throws(()=>act(2,"drive","goal"));
  assert.throws(()=>act(2,"drive","K"));
  assert.deepEqual(view(2).shore.post.puzzle.path,["start","D"]);
  assert.deepEqual(view(1).shore.post.puzzle.stops,[3]);
  assert.equal(view(3).shore.post.puzzle.angle,1);
  assert.equal(view(3).shore.post.puzzle.stops,undefined);
  assert.equal(view().shore.post.puzzle,undefined);
  assert.equal(view(-2).shore.post.puzzle,undefined);
  assert.throws(()=>act(1,"read",true));
  const pausedMove=command(0,"letter",1);
  act(-1,"pause",true);
  assert.throws(()=>act(0,"letter",1));
  act(-1,"pause",false);
  assert.throws(()=>shore(r,pausedMove,10));
  assert.deepEqual(view(1).shore.post.puzzle.stops,[3]);
});

for (const n of [4,5,6]) test("Tři zásilky, nezávislé otisky a doručení • "+n, () => {
  const {start, act, next, view, r}=journey(n);
  start("post");
  next();
  const routes=Array.from({length:n},(_,i)=>i<3?i:0);
  routes.forEach((k,i)=>act(i,"path",k));
  next();
  act(0,"rotate",1);
  for(const idx of [1,5,7,12]) act(0,"letter",idx);
  for(const pos of [3,11,0]) act(1,"stop",pos);
  assert.equal(view(1).shore.post.puzzle.solved,false);
  act(1,"undo");
  act(1,"stop",1);
  for(const stop of ["D","V","Ů","R","goal"]) act(2,"drive",stop);
  const variant=n%2;
  for(let i=0;i<n;i++) act(i,"gift",i===3?1-variant:variant);
  assert.deepEqual(view().shore.post.returned,[false,true,true]);
  assert.throws(()=>act(1,"read",true));
  act(3,"gift",variant);
  assert.throws(()=>act(0,"gift",1-variant));
  next();
  assert.deepEqual(view(-2).shore.post.gifts,[variant,variant,variant]);
  assert.equal(view(-2).shore.post.stamp,undefined);
  assert.equal(view().shore.post.marks,undefined);
  act(0,"mark","8");
  assert.deepEqual(view(3).shore.post.marks,["8"]);
  assert.deepEqual(view(2).shore.post.marks,[]);
  act(3,"mark","8");
  for (const [k,digits] of ["2590","5063","2043"].entries()){
    assert.throws(()=>act(0,"open","0"));
    for(const d of digits) act(k,"mark",d);
  }
  assert.throws(()=>act(0,"open","5"));
  act(2,"open","0");
  assert.ok(view().shore.solved);
  assert.equal(next().shore.step,"office");
  assert.equal(next().shore.step,"vote");
  assert.throws(()=>act(0,"ballot","ferry"));
  const decision=variant?"bag":"window";
  for(let i=0;i<n;i++) act(i,"ballot","skip");
  assert.equal(view().shore.step,"vote");
  for(let i=0;i<n;i++) act(i,"ballot",decision);
  assert.equal(view().shore.delivery,decision);
  assert.equal(view().shore.step,"delivered");
  assert.equal(view().shore.decision,undefined);
  assert.equal(view().shore.counts[decision],n);
  assert.deepEqual(r.shore.ballots,{});
  assert.throws(()=>act(-1,"next"));
});

test("Samostatný přístav a stará uložená hra zůstanou bez Pošty", () => {
  const {r,start,view,act}=journey();
  start("port");
  r.shore.step="end";
  assert.equal(view().shore.withPost,false);
  delete r.shore.post;
  assert.throws(()=>act(1,"read",true));
  assert.equal(view().shore.step,"end");
});

test("Kino pod hodinami sdílí nálezy a zachová souběžnou zásilku i soukromí vzkazů",()=>{
  const {start,r,act,command,next,view}=journey();
  start("post");
  assert.throws(()=>act(0,"tip"));
  next();
  [0,1,2,0].forEach((k,i)=>act(i,"path",k));
  next();
  const part=command(3,"salvage",[4,2]), turn=command(0,"rotate",1);
  assert.throws(()=>act(-1,"tip"));
  act(0,"tip");
  assert.equal(view(1).shore.post.tip,true);
  assert.equal(view(2).shore.post.tip,false);
  assert.equal(view(3).shore.post.sent,true);
  assert.equal(view(-2).shore.post.tip,undefined);
  assert.throws(()=>act(1,"salvage",[4,2]));
  assert.throws(()=>act(2,"salvage",[1,1,0,1,0,1,1]));
  shore(r,turn,10);
  shore(r,part,10);
  assert.deepEqual(view(-2).shore.post.relics,[true,false,false]);
  assert.equal(view(3).shore.post.puzzle.angle,1);
  assert.equal(view(3).shore.post.teamVersion,1);
  act(-1,"pause",true);
  assert.throws(()=>act(2,"salvage",[1,1,0,0,0,1,1]));
  act(-1,"pause",false);
  act(1,"salvage",[2,3,3,2,2,1,1,-5,-5,-4,-4,1,1]);
  assert.ok(!view().shore.cinema);
  act(2,"salvage",[1,1,0,0,0,1,1]);
  assert.equal(view(-2).shore.cinema,true);
  assert.equal(view().shore.solved,false);
  for(const idx of [1,5,7,12]) act(0,"letter",idx);
  for(const pos of [3,11,1]) act(1,"stop",pos);
  for(const stop of ["D","V","Ů","R","goal"]) act(2,"drive",stop);
  for(let i=0;i<4;i++) act(i,"gift",0);
  act(0,"read",true);
  assert.throws(()=>act(0,"tip"));
  next();
  assert.throws(()=>act(2,"tip"));
  assert.equal(view(2).shore.cinema,true);
});

test("Pátrání odmítne cizí roli, pozdní přenos po pauze i tah ze staré kapitoly",()=>{
  const {start,r,act,command,next,view}=journey(5);
  start("short");
  Object.assign(r.shore,{decision:"hearing",step:"end",proof:true});
  const send=i=>({...command(i,"imprint",prints[0].marks),part:0});
  assert.throws(()=>shore(r,send(-2),10));
  assert.throws(()=>shore(r,send(-1),10));
  const pending=send(0);
  act(-1,"pause",true);
  assert.throws(()=>shore(r,send(2),10));
  act(-1,"pause",false);
  assert.throws(()=>shore(r,pending,10));
  act(0,"read",true);
  assert.throws(()=>shore(r,send(0),10));
  const first=send(2),second=send(1),late=send(3);
  for(const request of [first,second,first]) shore(r,request,10);
  assert.equal(view(-2).shore.windows.pages[0].by,2);
  assert.equal(view(-2).players[0].ready,true);
  assert.equal(view(-2).shore.windows.letter,undefined);
  assert.equal(next().shore.step,"road");
  assert.throws(()=>shore(r,late,10));
  assert.equal(view(4).shore.windows,undefined);
  assert.deepEqual(r.shore.imprints,[2,null,null]);
});
