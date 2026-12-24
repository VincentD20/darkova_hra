// Tile rectangles shared by the collision map and archive scenery.
export const shelves = [
  [2, 2, 6, 1],
  [9, 2, 1, 6],
  [2, 8, 5, 1],
  [8, 11, 1, 4],
  [12, 4, 5, 1],
  [18, 1, 1, 6],
  [21, 8, 5, 1],
  [18, 10, 1, 5],
  [21, 14, 4, 1],
];
export const plates = [
  { x: 112, y: 432 },
  { x: 784, y: 112 },
];
export const evidence = [
  "Archiv",
  "Žádost 417. Ponechat původní vzpomínku. Podpis žadatelky ověřen. Žádost zamítnuta bez projednání.",
];
export function scan(r, p, time) {
  const f = r.festival;
  if (f.unsealed) return;
  // A suspended tab cannot finish a scan by reconnecting after the deadline.
  if (f.charging != null && time - f.lastScan >= 1800) delete f.charging;
  f.lastScan = time;
  if (p) p.contact = time;
  const operators = plates.map((d, k) =>
    r.players.find(
      (a) =>
        a.pad === k &&
        !(time - f.started < a.blockedUntil) &&
        time - a.contact < 1800 &&
        Math.hypot(d.x - a.x, d.y - a.y) <= 64,
    ),
  );
  f.operators = operators.map((a) => a?.name ?? null);
  const occupied = operators.map(Boolean);
  const active = occupied.map((v, k) => v || f.latched === k);
  f.lights = active;
  const ready = r.rehearsal
    ? occupied.some((v, k) => v && k !== f.latched)
    : active.every(Boolean);
  if (!ready) {
    delete f.charging;
    return;
  }
  f.charging ??= time;
  if (time - f.charging < 3000) return;
  delete f.charging;
  if (r.rehearsal && f.latched == null) {
    f.latched = occupied.indexOf(true);
    for (const a of r.players) delete a.pad;
    return;
  }
  f.unsealed = true;
  f.truth = Math.min(5, f.truth + 1);
  for (const a of r.players) delete a.pad;
}
