import { frames } from "./harbor.js";
// Older saves collected frames strictly from left to right.
export function collected(p) {
  return p.reels ?? frames.map((_, i) => i).slice(0, p.found ?? 0);
}
export function nextFrame(p) {
  return p.routeFrame ?? frames.findIndex((_, i) => !collected(p).includes(i));
}
export function plot(p, index) {
  const k =
    index === undefined
      ? frames.findIndex((_, i) => !collected(p).includes(i))
      : index;
  if (
    !Number.isInteger(k) ||
    k < 0 ||
    k >= frames.length ||
    collected(p).includes(k)
  )
    return;
  p.routeFrame = k;
  p.tour = true;
  p.frameCard = false;
}
export function recover(p) {
  const k = nextFrame(p);
  p.reels = [...new Set([...collected(p), k])].sort();
  p.found = p.reels.length;
  p.frameCard = true;
  p.tour = false;
  delete p.routeFrame;
}
export function taskSeconds(p, scene) {
  return (
    (scene >= 11 ? 60 : 45) +
    (p.task?.casework ? 20 : 0) +
    (p.punched === scene ? 15 : 0)
  );
}
export function pack(p, scene, f) {
  if (!p) return null;
  return {
    pieces: p.pieces ?? 0,
    seek: p.seek,
    marks: p.marks,
    developed: p.developed,
    shared: !!f.printShared,
    note: p.note,
    reels: collected(p),
    ticket: !!p.ticket,
    punched: p.punched,
    parcel: p.parcel,
    delivered: p.delivered,
    expired: scene > 3 && p.delivered == null,
  };
}
