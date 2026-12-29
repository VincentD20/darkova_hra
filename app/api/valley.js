import { amounts, backup, deeds, dialPairs, gauge, medicine, owners, pipes, targets } from "../valley.js";

export const notes = [
  "V okénku 9 je písmeno O.",
  "V okénku 10 je písmeno L.",
  "V okénku 1 nesmí být číslo 2.",
  "V okénku 2 nesmí být číslo 3.",
  "Přesně dvě okénka ukazují K2.",
  "Právě jedno okénko ukazuje O3.",
];
function ensure(ok, text = "Tento tah teď nelze udělat.") {
  if (!ok) throw Error(text);
}
export function createValley() {
  return {
    flow: Array(6).fill(null), offsets:[0,0], flipped:[false,false],
    discs:[0,0], versions:Array(6).fill(0),
  };
}
function exact(flow, goal) {
  return amounts(flow).every((count,i) => count === goal[i]);
}
export function verified(discs) {
  const ring = dialPairs(discs);
  return ring[9][0]==="O" && ring[10][0]==="L" && ring[1][1]!=="2" &&
    ring[2][1]!=="3" && ring.filter(p=>p==="K2").length===2 &&
    ring.filter(p=>p==="O3").length===1;
}
export function valleyReady(step,v) {
  switch(step) {
    case "valves": return exact(v.flow,targets);
    case "divert": return exact(v.flow,medicine);
    case "restore": return v.original.every((to,i)=>to===v.flow[i]);
    case "ledger": return !!v.islandProof;
    case "rings": return !!v.stamp;
    case "dam": return false;
    default: return true;
  }
}

// Independent parts can be adjusted concurrently. Reject stale moves on one part,
// including moves that arrive after a teammate has completed the whole board.
function current(v,b,k) {
  ensure(b.version === v.versions[k], "Někdo právě změnil nastavení. Zkontroluj poslední tah.");
}
function setValve(v,step,b,i,n) {
  const {part:k,value} = b;
  ensure(b.op==="valve" && Number.isInteger(k) && owners(n)[k]===i && pipes[k].includes(value));
  current(v,b,k);
  ensure(v.flow[k]!==value);
  const updated = v.flow.slice();
  updated[k]=value;
  if (step==="divert") ensure(exact(updated,medicine), "Přesuň jedinou kapku ze sadů do lékárny. Ostatní dvory musí mít stejně.");
  if (step==="restore") ensure(v.original.every((to,j)=>to===updated[j]), "Vrať pouze ventil, který změnil příděl lékárny.");
  v.flow=updated;
  if (step==="valves" && exact(v.flow,targets)) v.original = updated.slice();
  v.versions[k]++;
}
function align(v,b) {
  const {part:k,op,value} = b;
  ensure(k===0 || k===1);
  current(v,b,k);
  if (op==="slide") {
    ensure(Number.isInteger(value) && value>=0 && value<=deeds[k].length-gauge.length);
    v.offsets[k]=value;
  } else {
    ensure(op==="flip");
    v.flipped[k]=!v.flipped[k];
  }
  v.versions[k]++;
  v.islandProof=deeds.every((row,j)=>{
    const segment=row.slice(v.offsets[j],v.offsets[j]+gauge.length);
    return (v.flipped[j] ? [...segment].reverse().join("") : segment)===gauge;
  });
}
function turn(v,b) {
  if (b.op==="inspect") {
    ensure(b.value===v.discs.join("/"), "Poloha se změnila. Prohlédněte si kotouče znovu.");
    ensure(verified(v.discs), "Zápisky nesouhlasí s otiskem. Srovnejte všech šest podmínek.");
    v.stamp=dialPairs(v.discs)[0];
    return;
  }
  const {part:k,value} = b;
  ensure(b.op==="disc" && (k===0 || k===1) && Number.isInteger(value) && value>=0 && value<12);
  ensure(k!==0 || !v.islandProof, "Měrka drží velký kotouč v poloze 7.");
  current(v,b,k);
  v.discs[k]=value;
  v.versions[k]++;
}
export function playValley(q,b,i,n) {
  const v=q.valley;
  ensure(!valleyReady(q.step,v));
  switch(q.step) {
    case "valves": case "divert": case "restore": return setValve(v,q.step,b,i,n);
    case "ledger": return align(v,b);
    case "rings": return turn(v,b);
    default: ensure(false);
  }
}

// Transitions that follow an explicit host confirmation. Votes use shore's
// shared secret ballot, abstention, tie and delegation rules.
export function leaveValleyStep(q) {
  const v=q.valley;
  switch(q.step) {
    case "road": return {topic:"order"};
    case "garden": return {step:"valves"};
    case "valves": return {step:"divert"};
    case "divert": return {step:"restore"};
    case "restore": return {step:"ledger"};
    case "ledger": return {topic:"water"};
    case "mine":
      if (v.islandProof) v.discs[0]=7;
      return {step:"rings"};
    case "rings": return {step:"imprint"};
    case "imprint": return {topic:"metal"};
    case "waterResult": return {step:v.metal ? "supply" : "mine"};
    case "metalResult": return {step:v.water ? "supply" : "garden"};
    case "supply":
      ensure(v.water && v.metal && v.stamp && v.islandProof);
      if (v.reconsider && !v.repeated) {
        v.repeated=true;
        v.reconsider=false;
        return {topic:"water"};
      }
      v.departed=true;
      return {step:"dam"};
    default: ensure(false);
  }
}
export function resolveValleyVote(v,topic,value) {
  if (topic==="order") {
    ensure(!v.first);
    v.first=value;
    return value;
  }
  if (topic==="water") {
    ensure(v.islandProof && !v.departed && (!v.water || v.repeated));
    v.water=value;
    return "waterResult";
  }
  ensure(topic==="metal" && v.stamp && !v.metal && !v.departed);
  v.metal=value;
  return "metalResult";
}
export function valleyView(q,i,n) {
  const v=q.valley;
  const water=["valves","divert","restore"].includes(q.step);
  const ledger=q.step==="ledger", rings=q.step==="rings";
  return {
    first:v.first, water:v.water, metal:v.metal,
    manifest:q.step==="dam" && q.delivery ? q.post.teams.map(t=>t.gift) : undefined,
    backup:v.water && v.metal ? backup(v) : undefined,
    islandProof:!!v.islandProof, stamp:v.stamp,
    reconsider:!!v.reconsider, repeated:!!v.repeated,
    flow:water ? v.flow : undefined,
    offsets:ledger ? v.offsets : undefined, flipped:ledger ? v.flipped : undefined,
    versions:water || ledger || rings ? v.versions : undefined,
    discs:rings ? v.discs : undefined,
    notes:rings ? notes.flatMap((text,k)=>k%n===i ? [{label:"ABCDEF"[k],text}] : []) : undefined,
  };
}
