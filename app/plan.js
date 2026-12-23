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
  return point(
    scene === 1 ? [24, 15] : scene === 2 ? [i % 2 ? 14 : 5, 16] : meetings[i],
  );
}
// The renderer and the server use the same tile types.
export function tile(x, y, opened = false) {
  if (x < 2 || x > 57 || y < 2 || y > 32) return "void";
  if ((y >= 10 && y <= 12) || (y >= 22 && y <= 24)) return "hall";
  const col = Math.floor((x - 2) / 20),
    dx = x - 2 - col * 20;
  if (dx >= 16) return y >= 13 && y <= 21 ? "hall" : "void";
  const middle = y >= 13 && y <= 21;
  const top = middle ? 13 : y < 10 ? 2 : 25;
  const bottom = middle ? 21 : top + 7;
  if (col === 1 && y === 6) return "wall";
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
export function route(from, to) {
  const key = (p) => Math.floor(p.y / 32) * 60 + Math.floor(p.x / 32);
  const queue = [key(from)],
    end = key(to),
    prev = new Map([[queue[0], null]]);
  for (let k = 0; k < queue.length; k++) {
    const a = queue[k];
    if (a === end) {
      const path = [];
      for (let n = end; n !== null; n = prev.get(n))
        path.unshift(point([n % 60, Math.floor(n / 60)]));
      return path;
    }
    for (const n of [a - 1, a + 1, a - 60, a + 60]) {
      if (
        prev.has(n) ||
        !["hall", "door", "floor"].includes(tile(n % 60, Math.floor(n / 60)))
      )
        continue;
      prev.set(n, a);
      queue.push(n);
    }
  }
  return [];
}
