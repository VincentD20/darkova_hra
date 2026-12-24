export const capacity = [8, 5, 3];
export function transfer(amounts, move) {
  if (!Number.isInteger(move) || move < 0 || move > 8) return null;
  const from = Math.floor(move / 3),
    to = move % 3;
  const amount = Math.min(amounts[from], capacity[to] - amounts[to]);
  if (from === to || !amount) return null;
  const next = amounts.slice();
  next[from] -= amount;
  next[to] += amount;
  return next;
}
export function supply(f, p, b) {
  if (
    f.scene !== 18 ||
    f.epilogue ||
    f.runoff ||
    p.complete ||
    f.backup != null ||
    ![0, 1, 2].includes(b.choice) ||
    f.modules?.[b.choice] !== false ||
    !Array.isArray(b.moves) ||
    b.moves.length > 48
  )
    return;
  let state = [8, 0, 0];
  for (const move of b.moves) {
    state = transfer(state, move);
    if (!state) return;
  }
  if (state[0] !== 4 || state[1] !== 4) return;
  f.backup = b.choice;
  const key = ["stability", "autonomy", "truth"][b.choice];
  f[key] = Math.min(5, f[key] + 1);
}
