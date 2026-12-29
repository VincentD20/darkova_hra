import { shuffle } from "./edition.js";

// Four shutters, in reading order from the low bit. Each neighbour has
// exactly one row. The public state never contains the answer key.
export function createLights(n) {
  return {
    targets:shuffle(Array.from({length:14},(_,i)=>i+1)).slice(0,n),
    lamps:Array(n).fill(null), sent:Array(n).fill(false), versions:Array(n).fill(0),
  };
}
export function docked(lights) {
  return lights.lamps.every((lamp,i)=>lamp===lights.targets[i]);
}
function clue(lights,from,row) {
  const seat=(from+(row===0?1:-1)+lights.lamps.length)%lights.lamps.length;
  return {seat,row,bits:(lights.targets[seat]>>(2*row))&3};
}
export function lightsView(q,i) {
  const l=q.lights;
  if (!l) return;
  if (q.step!=="lights") return docked(l)?{docked:true}:undefined;
  const done=docked(l), full=!l.lamps.includes(null);
  const shared={lamps:l.lamps.slice(),docked:done};
  if (i<0 || done) return shared;
  return {
    ...shared,version:l.versions[i],sent:l.sent[i],
    clues:[0,1].map(row=>clue(l,i,row)),
    inbox:l.sent.flatMap((sent,from)=>sent?[0,1].flatMap(row=>{
      const c=clue(l,from,row);
      return c.seat===i?[{row,bits:c.bits,from}]:[];
    }):[]).sort((a,b)=>a.row-b.row),
    recheck:full && l.lamps[i]!==l.targets[i],
  };
}
export function playLights(l,b,i) {
  if (docked(l)) throw Error("Loď už je u mola.");
  if (b.op==="sendRows" && !l.sent[i]) {
    l.sent[i]=true;
    return;
  }
  if (b.op!=="light" || !Number.isInteger(b.value) || b.value<1 || b.value>14)
    throw Error("Rozsviť jedno až tři okénka.");
  if (b.version!==l.versions[i]) throw Error("Bóje se změnila. Zkontroluj okénka.");
  l.lamps[i]=b.value;
  l.versions[i]++;
}
