import {cityTile} from "./odraz-world.js";
import { shelves } from "./vault.js";
import { shoreline, piers, scenery } from "./harbor.js";
export const columns = 81;
export const rows = 34;
// Each footprint is a union of inclusive floor rectangles. A one-tile
// perimeter forms the facade. Entrances cut through it at street level.
export const venues = [
  {
    name: "Studio 07",
    label: [9, 2],
    floor: [
      [3, 3, 15, 7],
      [6, 7, 11, 9],
      [16, 5, 18, 7],
    ],
    doors: [
      [8, 10],
      [9, 10],
      [19, 6],
    ],
  },
  {
    name: "Radnice",
    label: [31, 2],
    floor: [
      [24, 5, 30, 8],
      [28, 3, 36, 7],
      [33, 8, 36, 10],
    ],
    doors: [
      [25, 9],
      [26, 9],
      [34, 11],
      [35, 11],
    ],
  },
  {
    name: "Infocentrum",
    label: [48, 4],
    floor: [
      [43, 6, 47, 9],
      [46, 5, 55, 8],
      [52, 4, 55, 4],
    ],
    doors: [
      [44, 10],
      [45, 10],
      [51, 9],
    ],
  },
  {
    name: "Aréna",
    label: [8, 13],
    floor: [
      [3, 15, 15, 19],
      [6, 14, 13, 14],
      [5, 20, 11, 21],
      [16, 16, 17, 18],
    ],
    doors: [
      [18, 16],
      [3, 20],
      [18, 17],
      [12, 13],
      [13, 13],
      [9, 22],
      [10, 22],
    ],
  },
  {
    name: "Servisní dvůr",
    label: [45, 14],
    floor: [
      [44, 15, 51, 19],
      [48, 14, 52, 17],
      [52, 16, 56, 21],
      [41, 17, 44, 19],
    ],
    doors: [
      [49, 13],
      [50, 13],
      [40, 18],
      [54, 22],
    ],
    restricted: true,
  },
  {
    name: "Elektrárna",
    label: [13, 25],
    floor: [
      [4, 27, 9, 31],
      [8, 26, 15, 30],
      [16, 28, 18, 30],
    ],
    doors: [
      [9, 25],
      [10, 25],
    ],
    restricted: true,
  },
  {
    name: "Strážnice",
    label: [26, 27],
    floor: [
      [24, 28, 35, 30],
      [28, 26, 31, 28],
      [33, 30, 35, 31],
    ],
    doors: [
      [29, 25],
      [30, 25],
      [23, 28],
    ],
    restricted: true,
  },
  {
    name: "Staré depo",
    label: [45, 26],
    floor: [
      [45, 27, 54, 30],
      [48, 26, 51, 26],
      [42, 28, 46, 31],
    ],
    doors: [
      [49, 25],
      [50, 25],
    ],
    restricted: true,
    vault: true,
  },
];
export const gardens = [
  [20, 12],
  [21, 12],
  [21, 13],
  [37, 13],
  [38, 13],
  [38, 14],
  [31, 14],
  [31, 15],
  [32, 14],
  [32, 15],
  [22, 21],
  [23, 21],
  [23, 22],
  [36, 21],
  [37, 21],
  [38, 21],
  [18, 22],
  [19, 22],
  [20, 22],
  [41, 8],
  [41, 9],
  [17, 10],
  [3, 12],
  [4, 12],
  [5, 12],
  [56, 11],
  [56, 12],
];
export const district = Array.from({ length: rows }, (_, y) =>
  Array.from({ length: columns }, (_, x) =>
    x < 2 || x > 57 || y < 2 || y > 32 ? "void" : "hall",
  ),
);
for (const [index, venue] of venues.entries()) {
  for (const [x, y, right, bottom] of venue.floor)
    for (let j = y - 1; j <= bottom + 1; j++)
      for (let i = x - 1; i <= right + 1; i++) {
        if (i >= x && i <= right && j >= y && j <= bottom)
          district[j][i] = index;
        else if (typeof district[j][i] !== "number") district[j][i] = "wall";
      }
}
for (const venue of venues)
  for (const [x, y] of venue.doors) district[y][x] = venue;
for (const [x, y] of gardens) district[y][x] = "garden";
export const bridges = [
  [2, 2],
  [34, 2],
  [8, 4],
  [22, 3],
  [28, 4],
  [50, 4],
];
for (const y of [23, 24]) {
  for (let x = 2; x <= 57; x++)
    if (!bridges.some(([start, width]) => x >= start && x < start + width))
      district[y][x] = "water";
}
for (const [x, y, right, bottom, prop] of [
  ...shoreline,
  ...piers,
  ...scenery,
]) {
  for (let j = y; j <= bottom; j++)
    for (let i = x; i <= right; i++) district[j][i] = prop ? "wall" : "hall";
}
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
  if (["city","citySplit","cityFall","tunnels","chamber","lumen","hall"].includes(opened)) return cityTile(opened,x,y);
  if (opened === "origin")
    return x >= 1 && x <= 30 && y >= 1 && y <= 18 ? "floor" : "wall";
  if (opened === "archive")
    return !shelves.some(
      ([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h,
    ) &&
      x >= 1 &&
      x <= 26 &&
      y >= 1 &&
      y <= 15
      ? "floor"
      : "wall";
  const cell = district[y]?.[x] ?? "void";
  if (typeof cell === "number") return "floor";
  if (typeof cell === "object")
    return cell.restricted && (!opened || (opened === "service" && cell.vault))
      ? "locked"
      : "door";
  return cell === "garden" ? "wall" : cell;
}
export function clear(x, y, opened = false, margin = 0) {
  for (const a of [x - 12 - margin, x + 12 + margin])
    for (const b of [y - 10 - margin, y + 10 + margin]) {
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
  const key = (p) => Math.floor(p.y / 32) * columns + Math.floor(p.x / 32);
  const end = key(to),
    start = key(from);
  if (cached?.end !== end || cached.opened !== opened) {
    const next = new Int16Array(columns * rows).fill(-1);
    const queue = [end];
    next[end] = end;
    for (let k = 0; k < queue.length; k++) {
      const a = queue[k];
      for (const n of [a - 1, a + 1, a - columns, a + columns]) {
        if (
          next[n] !== -1 ||
          !["hall", "door", "floor"].includes(
            tile(n % columns, Math.floor(n / columns), opened),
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
    path.push(point([n % columns, Math.floor(n / columns)]));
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
  if(typeof scene==="string")return scene;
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

// Skip grid corners only where the entire avatar has line of sight.
// Keep a small margin for rounding and the navigation arrival tolerance.
export function walkingRoute(from, to, zone = false) {
  const path = route(from, to, zone);
  if (path.length < 3) return path;
  const turns = path.filter(
    (p, i) =>
      !i ||
      i === path.length - 1 ||
      2 * p.x !== path[i - 1].x + path[i + 1].x ||
      2 * p.y !== path[i - 1].y + path[i + 1].y,
  );
  const result = [turns[0]];
  for (let i = 1; i < turns.length; i++) {
    const start = result.at(-1);
    let end = i;
    while (end + 1 < turns.length) {
      const dx = turns[end + 1].x - start.x,
        dy = turns[end + 1].y - start.y;
      const steps = Math.ceil(Math.hypot(dx, dy) / 3);
      let blocked = false;
      for (let j = 1; j < steps; j++) {
        if (
          !clear(
            start.x + (dx * j) / steps,
            start.y + (dy * j) / steps,
            zone,
            3,
          )
        ) {
          blocked = true;
          break;
        }
      }
      if (blocked) break;
      end++;
    }
    result.push(turns[end]);
    i = end;
  }
  return result;
}
