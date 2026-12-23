export const rooms = [
  "Broadcast Studio",
  "Administrativa",
  "Informace",
  "Game Arena",
  "Central Plaza",
  "Servis",
  "Energetické jádro",
  "Ostraha",
  "Zakázaná zóna",
];
export const spawn = [
  [25, 18],
  [27, 18],
  [29, 19],
  [31, 19],
  [33, 18],
  [35, 18],
];
export const meetings = [
  [24, 19],
  [4, 4],
  [44, 7],
  [25, 7],
  [5, 16],
  [49, 12],
];
export const point = ([x, y]) => ({ x: x * 32 + 16, y: y * 32 + 16 });
export function target(scene, i) {
  if (stations[scene])
    return point(stations[scene][i % stations[scene].length]);
  return point(
    scene === 1 ? [24, 15] : scene === 2 ? [i % 2 ? 14 : 5, 16] : meetings[i],
  );
}
// The renderer and the server use the same tile types.
export function tile(x, y, opened = false) {
  if (opened === "origin")
    return x >= 1 && x <= 30 && y >= 1 && y <= 18 ? "floor" : "wall";
  if (opened === "archive")
    return x >= 1 && x <= 26 && y >= 1 && y <= 15 ? "floor" : "wall";
  if (opened === "service" && x >= 49 && x <= 50 && y === 25) return "locked";
  if (x < 2 || x > 57 || y < 2 || y > 32) return "void";
  if ((y >= 10 && y <= 12) || (y >= 22 && y <= 24)) return "hall";
  const col = Math.floor((x - 2) / 20),
    dx = x - 2 - col * 20;
  if (dx >= 16) return y >= 13 && y <= 21 ? "hall" : "void";
  const middle = y >= 13 && y <= 21;
  const top = middle ? 13 : y < 10 ? 2 : 25;
  const bottom = middle ? 21 : top + 7;
  if (col === 1 && y === 6)
    return opened && (dx === 7 || dx === 8) ? "door" : "wall";
  const doorway =
    ((dx === 7 || dx === 8) &&
      ((y === top && top !== 2) || (y === bottom && bottom !== 32))) ||
    (middle &&
      (y === 16 || y === 17) &&
      ((dx === 0 && col > 0) || (dx === 15 && col < 2)));
  if (doorway)
    return (top === 25 || (middle && col === 2)) && !opened ? "locked" : "door";
  if (dx === 0 || dx === 15 || y === top || y === bottom) return "wall";
  return "floor";
}
export function clear(x, y, opened = false) {
  for (const a of [x - 12, x + 12])
    for (const b of [y - 10, y + 10]) {
      const type = tile(Math.floor(a / 32), Math.floor(b / 32), opened);
      if (!["floor", "hall", "door"].includes(type)) return false;
    }
  return true;
}
export function walk(p, x, y, dist, opened) {
  const len = Math.hypot(x, y);
  if (!len || !Number.isFinite(len)) return;
  for (let i = 0; i < dist; i += 5) {
    const step = Math.min(5, dist - i) / len;
    if (clear(p.x + x * step, p.y, opened)) p.x += x * step;
    if (clear(p.x, p.y + y * step, opened)) p.y += y * step;
  }
}

// Route to a station through open doorways, even when it is off-screen.
// A reverse search serves both the overlay and automatic walking. Only
// rebuild when the destination or the set of accessible doors changes.
let cached;
export function route(from, to, opened = false) {
  const key = (p) => Math.floor(p.y / 32) * 60 + Math.floor(p.x / 32);
  const end = key(to),
    start = key(from);
  if (cached?.end !== end || cached.opened !== opened) {
    const next = new Int16Array(60 * 34).fill(-1);
    const queue = [end];
    next[end] = end;
    for (let k = 0; k < queue.length; k++) {
      const a = queue[k];
      for (const n of [a - 1, a + 1, a - 60, a + 60]) {
        if (
          next[n] !== -1 ||
          !["hall", "door", "floor"].includes(
            tile(n % 60, Math.floor(n / 60), opened),
          )
        )
          continue;
        next[n] = a;
        queue.push(n);
      }
    }
    cached = { end, opened, next };
  }
  if (!(cached.next[start] >= 0)) return [];
  const path = [];
  for (let n = start; ; n = cached.next[n]) {
    path.push(point([n % 60, Math.floor(n / 60)]));
    if (n === end) return path;
  }
}

export function inReach(player, d, scene) {
  const dx = d.x - player.x,
    dy = d.y - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 64) return false;
  const probe = { x: player.x, y: player.y };
  walker(scene)(probe, dx, dy, dist);
  return Math.hypot(probe.x - d.x, probe.y - d.y) < 0.01;
}

export const stations = {
  11: [
    [5, 29],
    [45, 16],
    [34, 28],
  ],
  13: [
    [14, 6],
    [25, 28],
    [14, 29],
  ],
  17: [
    [6, 12],
    [16, 13],
    [25, 12],
  ],
  5: [
    [14, 6],
    [54, 6],
    [45, 16],
    [25, 28],
  ],
  7: [
    [35, 5],
    [34, 28],
    [5, 29],
  ],
  8: [
    [5, 5],
    [22, 5],
    [22, 11],
    [5, 11],
  ],
};
export function access(scene) {
  if (scene >= 16) return "origin";
  return scene === 8 || scene === 15
    ? "archive"
    : scene >= 9
      ? true
      : scene >= 5
        ? "service"
        : false;
}
export function walker(scene) {
  return (p, x, y, d) => walk(p, x, y, d, access(scene));
}
