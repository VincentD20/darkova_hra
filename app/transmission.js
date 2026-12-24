export const testimony = [
  "Rowan",
  "Slyším přístav. Promítač si oddechl, když mu přečetli jeho vlastní vzkaz. Prý už zase může spát. Teď mají kopii i oni.",
];
function shuffle() {
  const row = [0, 1, 2, 3, 4];
  for (let i = 4; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [row[i], row[j]] = [row[j], row[i]];
  }
  if (row.every((v, k) => v === k)) row.push(row.shift());
  return row;
}
export function broadcast(r, i, b, time, limit) {
  const f = r.festival;
  const elapsed = time - f.started;
  if (!f.link) {
    const duration = Math.min(40000, limit * 1000 - elapsed);
    if (duration < 10000) return;
    const first = shuffle(),
      second = shuffle();
    if (first.every((v, k) => second[k] === v)) {
      second.push(second.shift());
      if (second.every((v, k) => v === k)) second.push(second.shift());
    }
    f.link = {
      owner: i,
      scene: f.scene,
      end: elapsed + duration,
      restore: elapsed + duration / 2,
      targets: [first, second],
      locked: [false, false],
    };
  }
  const link = f.link;
  if (
    b.action !== "transmit" ||
    link.scene !== f.scene ||
    link.end <= elapsed ||
    f.relayed
  )
    return;
  const lane = b.lane;
  if (
    ![0, 1].includes(lane) ||
    link.locked[lane] ||
    (!r.rehearsal &&
      elapsed < link.restore &&
      lane !== Number(i !== link.owner))
  )
    return;
  if (
    !Array.isArray(b.order) ||
    b.order.length !== 5 ||
    ![0, 1, 2, 3, 4].every((n) => b.order.includes(n))
  )
    return;
  if (!link.targets[lane].every((v, k) => v === b.order[k])) {
    r.players[i].rejectedStrip = lane + ":" + b.order.join("");
    return;
  }
  link.locked[lane] = true;
  if (link.locked.every(Boolean)) {
    f.relayed = true;
    f.autonomy = Math.min(5, f.autonomy + 1);
  }
}
export function channel(r, i, time) {
  const f = r.festival,
    t = f.link;
  if (i < 0 || !t || t.scene !== f.scene) return null;
  const elapsed = time - f.started;
  if (f.relayed) return { status: "saved" };
  if (elapsed >= t.end) return { status: "lost" };
  const lane = Number(i !== t.owner),
    both = r.rehearsal || elapsed >= t.restore;
  return {
    status: "live",
    rejected: r.players[i].rejectedStrip,
    seconds: Math.ceil((t.end - elapsed) / 1000),
    wait: both ? 0 : Math.ceil((t.restore - elapsed) / 1000),
    lane,
    owner: r.players[t.owner].name,
    locked: t.locked.slice(),
    targets: t.targets.map((a, k) => (both || lane !== k ? a : null)),
  };
}
