import { inspectPrint, windowsView } from "./windows.js";
import {
  createAlbum, photoSteps, photoReady, playPhoto, nextPhoto, albumView, deal, personal, doTask,
} from "./album.js";
import {
  createContest, contestMove, contestView, finishSteps, finishReady, finishNext,
} from "./contest.js";
import { converse, conversationView, followUp, reunionView } from "./conversations.js";
import { createLights, lightsView, playLights, docked } from "./lights.js";
import { labels } from "../council.js";
import {
  createCouncil, councilSteps, councilReady, afterCouncilStep, eligible,
  playCouncil, resolveCouncilVote, councilView,
} from "./council.js";
import { proposals, valleySteps } from "../valley.js";
import {
  notes, createValley, leaveValleyStep, playValley, resolveValleyVote, valleyReady, valleyView,
} from "./valley.js";
import { createPost, chooseRoute, playPost, postReady, postView, explore, cinemaReady } from "./post.js";
import { crewAtPier, streetView, travel, investigate, onStreet } from "./streets.js";
import { isOnline } from "../connection.js";

const clues = [
  "Hned za vlnou následuje klíč.",
  "Hned za zvonem následuje oko.",
  "Hned za listem následuje zvon.",
  "Hned za okem následuje slunce.",
  "Hned za klíčem následuje měsíc.",
  "Vlna leží vlevo od listu. Nemusí spolu sousedit.",
];
const records = [
  "Výdejna · Lístek 14. Poukaz 18. Cestující žádá o trvalou změnu bydliště.",
  "Ivina jízdenka · Lístek 41. Návrat povolen. Zbývá jedna cesta.",
  "Kniha · Poukaz 81. Trvalý přesun. Žádost 63 uzavřena automaticky. Podpis chybí.",
  "Mira · Iva podepsala poukaz 81 na jednu noc. Tady mám kopii s číslem lístku 41.",
  "Dispečink · Po odebrání žádosti 63 už nikdo nežádá o převoz. Spoj zrušen.",
  "Kniha změn · Poukaz 18. Žádost 36 uzavřena na vlastní přání. Podepsáno.",
];
const steps = ["gift", "night", "boat", "keys", "today", "iva", "bell", "echo", "forms", "seal", "vote", "evidence", "end", "mail", "paths", "parcels", "lock", "office"];
function check(ok, text = "Tento krok není dostupný.") {
  if (!ok) throw Error(text);
}
function revise(q, step = q.step) {
  q.step = step;
  q.revision++;
  q.read = [];
}
function solved(q) {
  if (q.step==="lights") return docked(q.lights);
  if (photoSteps.includes(q.step)) return photoReady(q);
  if (finishSteps.includes(q.step)) return finishReady(q);
  if (q.step==="dam" && q.decision && q.valley?.departed) return true;
  if (councilSteps.includes(q.step)) return councilReady(q);
  if (valleySteps.includes(q.step)) return valleyReady(q.step, q.valley);
  switch (q.step) {
    case "bell": return q.tiles.join("") === "VKMLZOS";
    case "forms": return q.files.join("") === "BDCE" && q.conflict.slice().sort().join("") === "CD";
    case "evidence": return q.proof;
    case "end": return !!(q.post || q.valley);
    case "delivered": return !!q.valley;
    case "paths": case "parcels": case "lock": return postReady(q);
    case "vote": case "speaker": return false;
    default: return true;
  }
}
function startVote(q, topic) {
  q.topic = topic;
  q.mailVote = topic === "mail";
  q.ties = 0;
  q.delegates = {};
  q.ballots = {};
  delete q.speaker;
  delete q.runoff;
  delete q.counts;
  revise(q, "vote");
}
function choices(q) {
  if (labels[q.topic]) {
    const allowed = Object.keys(labels[q.topic]).filter(key=>key!=="C" || eligible(q));
    return q.runoff ? allowed.filter(key=>q.runoff.includes(key)) : allowed;
  }
  if (proposals[q.topic]) return Object.keys(proposals[q.topic]);
  return q.mailVote ? ["window", "bag"] : ["ferry", "hearing"];
}
function tally(q, n) {
  const values = Object.values(q.ballots);
  if (values.length !== n) return;
  const candidates = choices(q);
  q.counts = Object.fromEntries([...candidates,"skip"].map(key =>
    [key, values.filter(value => value===key).length]));
  q.ballots = {};
  const top = Math.max(...candidates.map(key=>q.counts[key]));
  const leaders = candidates.filter(key=>q.counts[key]===top);
  if (!top || leaders.length>1) {
    if (top) {
      q.ties++;
      q.runoff=leaders;
    }
    q.delegates = {};
    revise(q);
    return;
  }
  finishVote(q, leaders[0]);
}
function finishVote(q, decision) {
  delete q.runoff;
  if (labels[q.topic]) {
    const next=resolveCouncilVote(q,decision);
    delete q.topic;
    revise(q,next);
    return;
  }
  if (proposals[q.topic]) {
    const next = resolveValleyVote(q.valley, q.topic, decision);
    delete q.topic;
    revise(q, next);
    return;
  }
  if (q.mailVote) {
    q.delivery = decision;
    revise(q, "delivered");
    return;
  }
  q.decision = decision;
  q.proof = decision === "hearing";
  revise(q, "evidence");
}
function act(q, b, i, admin, n) {
  const { op, value } = b;
  const picking = q.step === "paths" && op === "path";
  check((picking || b.revision === q.revision) && b.step === q.step,
    "Mezitím se změnil společný krok. Zkontroluj aktuální stav.");
  if (op === "pause") {
    check(admin && typeof value === "boolean");
    q.paused = value;
    if (q.step === "paths") q.post.seatVersion = q.post.seatVersion.map(v => v + 1);
    q.revision++;
    return;
  }
  check(!q.paused, "Výprava je pozastavená.");
  if (op === "next") {
    check(admin && solved(q) && q.read.length === n, "Čekáme na všechny hráče.");
    if (q.step==="gift" && q.walkers) revise(q,"iva");
    else if (photoSteps.includes(q.step)) revise(q,nextPhoto(q));
    else if (finishSteps.includes(q.step)) revise(q,finishNext(q));
    else if (q.step==="lights") revise(q,"table");
    else if (q.step==="table" && q.contest) revise(q,"exam");
    else if (q.step==="dam") {
      q.council=createCouncil();
      revise(q,"hall");
    } else if (valleySteps.includes(q.step) || councilSteps.includes(q.step)) {
      const { topic, step } = councilSteps.includes(q.step) ? afterCouncilStep(q) : leaveValleyStep(q);
      if (topic) startVote(q, topic);
      else if (step==="table" && q.lights) revise(q,"lights");
      else revise(q, step==="homecoming" && q.album ? "studio" : step);
    } else if (q.step === "office") startVote(q, "mail");
    else if (q.step === "delivered" || (q.step === "end" && !q.post)) {
      q.mailVote = false;
      delete q.topic;
      revise(q, q.album?"scraps":"road");
    } else revise(q, steps[steps.indexOf(q.step) + 1]);
    return;
  }
  check(i >= 0);
  if (op === "read") {
    check(solved(q) && typeof value === "boolean");
    q.read = q.read.filter(k => k !== i);
    if (value) q.read.push(i);
    return;
  }
  if (q.step==="lights") return playLights(q.lights,b,i);
  if (op==="ask" || op==="reply") return converse(q,i,op,value);
  if (op==="follow") return followUp(q,i,value);
  if (op==="imprint") return inspectPrint(q,i,b.part,value);
  if (op==="salvage" || op==="tip") return explore(q,b,i);
  if (op==="task") return doTask(q,i,value);
  if (["share","discover","submit","claim"].includes(op)) {
    check(!q.read.includes(i),"Nejdřív zruš své potvrzení.");
    return contestMove(q,b,i);
  }
  if (photoSteps.includes(q.step)) return playPhoto(q,b,i,n);
  if (q.step === "supply" && op === "reconsider") {
    check(!q.valley.reconsider && !q.valley.repeated);
    q.valley.reconsider = true;
    revise(q);
    return;
  }
  if (valleySteps.includes(q.step)) {
    playValley(q,b,i,n);
    return;
  }
  if (councilSteps.includes(q.step)) {
    playCouncil(q,b,i,n);
    return;
  }
  if (picking) {
    chooseRoute(q.post, i, b);
    revise(q);
    return;
  }
  if (q.step === "parcels" || q.step === "lock") {
    playPost(q, b, i);
    return;
  }
  if (q.step === "bell" && op === "swap") {
    check(Array.isArray(value) && value.length === 2 &&
      value.every(k => Number.isInteger(k) && k >= 0 && k < 7) && value[0] !== value[1]);
    const [a, c] = value;
    [q.tiles[a], q.tiles[c]] = [q.tiles[c], q.tiles[a]];
    revise(q);
    return;
  }
  if (q.step === "forms" && ["files", "conflict"].includes(op)) {
    check(typeof value === "string" && /^[A-F]$/.test(value));
    const list = q[op];
    if (list.includes(value)) list.splice(list.indexOf(value), 1);
    else {
      check(list.length < (op === "files" ? 4 : 2), "Nejdřív odeber jednu zprávu.");
      list.push(value);
    }
    revise(q);
    return;
  }
  if (q.step === "vote") {
    if (op === "ballot") {
      check([...choices(q), "skip"].includes(value) && q.ballots[i] == null);
      q.ballots[i] = value;
      tally(q, n);
      return;
    }
    // A second tied vote allows unanimous delegation instead of another round.
    if (op === "delegate") {
      check(q.ties >= 2 && Number.isInteger(value) && value >= 0 && value < n);
      q.delegates[i] = value;
      if (Object.values(q.delegates).filter(k => k === value).length === n) {
        q.speaker = value;
        q.ballots = {};
        revise(q, "speaker");
      }
      return;
    }
  }
  if (q.step === "speaker" && op === "decide") {
    check(i === q.speaker && choices(q).includes(value));
    finishVote(q, value);
    return;
  }
  if (op === "witness" && q.step === "evidence" && !q.proof) {
    check(value === "island", "Opis jen opakuje Valeova slova. Kdo loď skutečně viděl?");
    q.proof = true;
    revise(q);
    return;
  }
  check(false);
}

// Runs on the same locked room row as joins and recovery. No progression on sync.
export function shore(r, b, now = Date.now()) {
  const admin = b.token === r.host;
  const i = r.players.findIndex(p => p.token === b.token);
  const n = r.players.length;
  check(typeof b.token === "string" && /^[a-f0-9]{48}$/.test(b.token) &&
    (admin || i >= 0 || (b.token === r.tvKey && b.action === "sync")), "Připoj se znovu.");
  if (b.action === "sail" && !r.shore) {
    check(admin && r.offerShore && r.phase === "lobby" && !r.presentingGift && r.cinemaAt == null);
    check(n >= 4 && n <= 6 && r.players.every(p => isOnline(now, p.last, "lobby")),
      "K vyplutí potřebujete 4 až 6 hráčů, všichni musí být připojení.");
    const trip = b.trip ?? "both";
    check(["port", "post", "both", "campaign", "short", "valley", "council", "councilDry", "album"].includes(trip));
    const full=trip==="campaign" || trip==="short";
    check(b.contest!==true || full);
    const contest=b.contest===true?createContest(r):undefined;
    r.phase = "shore";
    r.shore = {
      walkers:b.walk===true ? crewAtPier(now) : undefined,
      lights:full && b.lights===true?createLights(n):undefined,
      contest, personal:full?deal(n):undefined,
      album:trip==="album" || (full && b.album===true)?createAlbum(n):undefined,
      post: ["post","both","campaign"].includes(trip) ? createPost(n) : null,
      valley: ["campaign","short","valley"].includes(trip) ? createValley() : null,
      step: trip === "post" ? "mail" : trip === "valley" ? "road" : "gift", revision: 1, read: [], tiles: [..."OMVSZKL"], files: [], conflict: [],
      ballots: {}, delegates: {}, ties: 0, recent: [], paused: false,
    };
    // A standalone rehearsal has explicit starting conditions. Existing rooms
    // can never request a preset or overwrite the choices made upstream.
    if (trip === "council" || trip === "councilDry" || trip === "album") {
      Object.assign(r.shore, {
        step:"hall", council:createCouncil(true), decision:"ferry", proof:true,
        valley:{water:trip==="councilDry" ? "supply" : "well", metal:"bell", islandProof:true, departed:true},
      });
      if (trip==="album") {
        r.shore.step="studio";
        r.shore.council.ending="C";
        r.shore.council.tiles=[1,3,2,5,6,4].map((cell,k)=>({cell,turn:+(k===1||k===5),version:0}));
        r.shore.council.cut="4/5";
      }
    }
  }
  const q = r.shore;
  check(q);
  if (b.action==="move" && q.walkers && i>=0) {
    travel(q,b,i,now);
  } else if (b.action === "shore") {
    check(typeof b.id === "string" && /^[a-f0-9]{24}$/.test(b.id));
    const key = i + ":" + b.id;
    if (!q.recent.includes(key)) {
      if (q.step === "paths" && b.op === "next") {
        check(r.players.every(p => isOnline(now, p.last, "lobby")),
          "Počkejte, až se všichni znovu připojí.");
      }
      if (b.op==="streetVisit") {
        travel(q,b,i,now);
        investigate(q,b,i);
      } else {
        check(!onStreet(q,i), "Nejdřív dojdi na místo a prozkoumej ho.");
        act(q, b, i, admin, n);
      }
      q.recent.push(key);
      if (q.recent.length > 64) q.recent.shift();
    }
  } else check(b.action === "sync" || (admin && b.action === "sail"));
  if (!r.solo && i >= 0 && now - r.players[i].last >= 3000) r.players[i].last = now;
  const vote = q.step === "vote";
  const field=streetView(q,i,n);
  const deck = field?.active ? [] : q.step === "bell" ? clues : q.step === "forms" ? records : [];
  return {
    field, phase: "shore", admin, me: i, paused: q.paused,
    tvKey: admin ? r.tvKey : undefined,
    players: r.players.map((p, index) => ({
      ...(field && {x:q.walkers[index].x, y:q.walkers[index].y}),
      name: p.name, online: isOnline(now, p.last, "lobby"),
      ready: vote ? q.ballots[index] != null : q.read.includes(index),
    })),
    shore: {
      walking: q.walkers ? true : undefined,
      step: q.step, revision: q.revision, solved: solved(q),
      cards: deck.flatMap((text, k) =>
        (k + (deck === records ? 1 : 0)) % n === i
          ? [{ id: "ABCDEF"[k], text }] : []),
      tiles: q.step === "bell" ? q.tiles : undefined,
      files: q.step === "forms" ? q.files : undefined,
      conflict: q.step === "forms" ? q.conflict : undefined,
      ballot: vote ? q.ballots[i] : undefined,
      delegate: vote ? q.delegates[i] : undefined,
      lights:lightsView(q,i), talk:conversationView(q,i), reunion:reunionView(q,i),
      album:albumView(q,i,n), personal:personal(q,i), contest:field?.active ? undefined : contestView(q,i,[clues,records,notes]),
      dedication:q.step==="credits" && q.contest?.winner!=null && r.family ?
        (r.family.dedication || r.family.script?.[19]?.lines?.[5]
          ?.replace("[N]",String(n)).replace("[Jméno]",()=>r.players[q.contest.winner].name)) : undefined,
      council: q.council ? councilView(q,i,n) : undefined,
      candidates: q.council && (vote || q.step==="speaker") ? choices(q) : undefined,
      ties: q.ties, speaker: q.speaker, counts: q.counts,
      decision: q.decision, proof: q.proof,
      withValley: !!q.valley,
      valley: q.valley && (valleySteps.includes(q.step) || proposals[q.topic])
        ? valleyView(q,i,n) : undefined,
      topic: q.topic,
      windows: windowsView(q),
      cinema: cinemaReady(q.post) || undefined,
      withPost: !!q.post, mailVote: q.mailVote, delivery: q.delivery,
      post: q.post && (q.mailVote || ["mail","paths","parcels","lock","office"].includes(q.step))
        ? postView(q, i) : undefined,
    },
  };
}
