import { stepBoard } from "./activities.js";
export function restoreDraft(board, id, data) {
  if (
    !id ||
    data?.id !== id ||
    !Array.isArray(data.moves) ||
    data.moves.length > 128
  )
    return [];
  let state = board.cells;
  for (const move of data.moves) {
    state = stepBoard(board, state, move);
    if (!state) return [];
  }
  return data.moves;
}
