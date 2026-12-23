// Inputs describe time spent moving, never a client-supplied position.
export const speed = { festival: 285, studio: 215 };
export const backlogMs = 2200;

export function integrate(player, input, story, move) {
  const [x, y, ms] = input;
  move(player, x, y, (ms * (story ? speed.festival : speed.studio)) / 1000);
}

// A small allowance absorbs jitter between requests. The budget replenishes
// only with elapsed server time, including when several turns arrive together.
export function consume(player, b, now, story, move) {
  const elapsed = Math.max(0, now - (player.moved ?? now - 100));
  if (!Array.isArray(b.inputs)) {
    if (b.action === "move" && Number.isFinite(b.x) && Number.isFinite(b.y)) {
      integrate(player, [b.x, b.y, Math.min(180, elapsed)], story, move);
      player.moved = now;
      player.budget = 0;
    }
    return;
  }
  if (!b.inputs.length) return;
  let left = Math.min(backlogMs, (player.budget ?? 0) + elapsed);
  for (const input of b.inputs.slice(0, 160)) {
    if (
      !Array.isArray(input) ||
      input.length !== 3 ||
      !input.every(Number.isFinite) ||
      input[2] <= 0
    )
      continue;
    const [x, y, ms] = input;
    if (Math.abs(x) > 1 || Math.abs(y) > 1) continue;
    const dt = Math.min(left, ms);
    integrate(player, [x, y, dt], story, move);
    left -= dt;
    if (left <= 0) break;
  }
  player.moved = now;
  player.budget = left;
}
