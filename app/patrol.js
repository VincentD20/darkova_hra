import { shelves } from "./vault.js";

// The scanner travels along the only continuous east-west archive aisle.
export function guard(ms) {
  const t = (ms % 18000) / 9000;
  return {
    x: Math.round(96 + 704 * (1 - Math.abs(1 - t))),
    y: 304,
    dir: t < 1 ? 1 : -1,
  };
}
// Return the horizontal distance to the first shelf hit by a ray.
function reach(g, slope) {
  let end = Math.min(210, g.dir > 0 ? 864 - g.x : g.x - 32);
  for (const [x, y, w, h] of shelves) {
    const left = g.dir > 0 ? 32 * x - g.x : g.x - 32 * (x + w);
    const right = left + w * 32;
    if (right <= 0 || left >= end) continue;
    const top = y * 32 - g.y,
      bottom = top + h * 32;
    if (!slope) {
      if (top <= 0 && bottom >= 0) end = Math.max(0, left);
      continue;
    }
    const a = Math.max(0, left, Math.min(top / slope, bottom / slope));
    if (a <= Math.min(right, Math.max(top / slope, bottom / slope)))
      end = Math.min(end, a);
  }
  return end;
}
export function beam(g) {
  const points = ["0,0"];
  for (let j = -15; j <= 15; j++) {
    const slope = j / 24,
      d = reach(g, slope);
    points.push(Math.round(d) + "," + Math.round(d * slope));
  }
  return points.join(" ");
}
export function visible(g, p) {
  const dx = (p.x - g.x) * g.dir,
    dy = p.y - g.y;
  return dx > 0 && Math.abs(dy) <= dx * 0.625 && dx < reach(g, dy / dx);
}
export function patrol(f, p, b, time) {
  const t = time - f.started;
  if (p.pad == null || p.task || p.complete || f.unsealed) {
    delete p.seenSince;
    return;
  }
  if (b.action === "hide" && t >= (p.readyAt ?? 0)) {
    p.coverUntil = t + 4000;
    p.readyAt = t + 12000;
  }
  if (
    t < p.coverUntil ||
    t < p.blockedUntil ||
    !visible(guard(t), p) ||
    t - p.lastLook > 1500
  )
    delete p.seenSince;
  else {
    p.seenSince ??= t;
    if (t - p.seenSince >= 1000) {
      p.blockedUntil = t + 5000;
      delete p.seenSince;
    }
  }
  p.lastLook = t;
}
export function watch(f, p, time) {
  const t = time - f.started;
  const remaining = (until) =>
    Math.max(0, Math.ceil(((until ?? 0) - t) / 1000));
  return {
    guard: guard(t),
    warning: p?.seenSince != null,
    hidden: remaining(p?.coverUntil),
    cooldown: remaining(p?.readyAt),
    blocked: remaining(p?.blockedUntil),
  };
}
