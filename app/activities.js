// The server keeps the initial board and replays bounded, discrete player moves.
const pairs = [
  ["Titanic", "Ledovec"],
  ["Matrix", "Červená pilulka"],
  ["Jurský park", "Jantar s komárem"],
  ["Počátek", "Káča"],
  ["Návrat do budoucnosti", "DeLorean"],
  ["Pán prstenů", "Hora osudu"],
  ["Marťan", "Brambory na Marsu"],
  ["Truman Show", "Město v televizním studiu"],
];
const random = (n) => Math.floor(Math.random() * n);
function shuffled(size) {
  const a = Array.from({ length: size }, (_, i) => i);
  for (let i = size - 1; i > 0; i--) {
    const j = random(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function makeBoard(scene) {
  if (scene === 2 || scene === 8) {
    const count = scene === 2 ? 4 : 6;
    let cells;
    do cells = shuffled(count);
    while (cells.some((v, i) => v === i));
    return scene === 2
      ? {
          kind: "films",
          rows: shuffled(pairs.length)
            .slice(0, 4)
            .map((i) => pairs[i]),
          cells,
        }
      : { kind: "cut", cells };
  }
  if (scene === 5 || scene === 13) {
    const target = Array.from({ length: 3 }, () => random(7) + 1);
    return {
      kind: scene === 5 ? "sync" : "wave",
      target,
      cells: target.map((v) => (v + 1 + random(7)) % 9),
    };
  }
  if (scene === 11) {
    const board = { kind: "grid", cells: Array(9).fill(1) };
    for (const index of shuffled(9).slice(0, 3))
      board.cells = stepBoard(board, board.cells, index);
    return board;
  }
  // Edges N=1, E=2, S=4, W=8. The conduit visits every tile once.
  const path =
    scene === 7
      ? random(2)
        ? [12, 6, 12, 5, 5, 5, 3, 9, 3]
        : [10, 10, 12, 6, 10, 9, 3, 10, 10]
      : [10, 12, 6, 12, 6, 9, 5, 5, 3, 10, 9, 3];
  // Feed is west of tile 0 and the outlet is east of the final tile.

  const cells = path.map((v) => {
    let k = random(4);
    while (k--) v = turn(v);
    return v;
  });
  if (powered(cells).length === cells.length) cells[0] = turn(cells[0]);
  return { kind: "wire", cells };
}
export function turn(mask) {
  return ((mask << 1) & 15) | (mask >> 3);
}
export function powered(cells) {
  const width = cells.length / 3,
    lit = [];
  let index = 0,
    entry = 8;
  while (
    index >= 0 &&
    index < cells.length &&
    !lit.includes(index) &&
    cells[index] & entry
  ) {
    lit.push(index);
    const exit = cells[index] ^ entry;
    if (
      (exit === 2 && index % width === width - 1) ||
      (exit === 8 && index % width === 0)
    )
      break;
    index += exit === 1 ? -width : exit === 2 ? 1 : exit === 4 ? width : -1;
    entry = exit === 1 ? 4 : exit === 2 ? 8 : exit === 4 ? 1 : 2;
  }
  return lit;
}
export function stepBoard(board, values, move) {
  const next = values.slice();
  if (!Number.isInteger(move) || move < 0) return null;
  if (board.kind === "films" || board.kind === "cut") {
    const a = Math.floor(move / 10),
      b = move % 10;
    if (a >= next.length || b >= next.length || a === b) return null;
    [next[a], next[b]] = [next[b], next[a]];
  } else if (board.kind === "sync" || board.kind === "wave") {
    if (move >= 27) return null;
    const i = Math.floor(move / 9),
      v = move % 9;
    if (board.kind === "sync" && i < 2)
      next[i + 1] = (next[i + 1] + v - next[i] + 9) % 9;
    next[i] = v;
  } else if (move >= next.length) return null;
  else if (board.kind === "wire") next[move] = turn(next[move]);
  else if (board.kind === "grid") {
    next.forEach((v, i) => {
      if (
        Math.abs((i % 3) - (move % 3)) +
          Math.abs(Math.floor(i / 3) - Math.floor(move / 3)) <=
        1
      )
        next[i] = 1 - v;
    });
  } else return null;
  return next;
}
export function solved(board, cells) {
  if (board.kind === "wire")
    return powered(cells).length === cells.length && !!(cells.at(-1) & 2);
  return cells.every(
    (value, i) =>
      value === (board.kind === "grid" ? 1 : (board.target?.[i] ?? i)),
  );
}
export function verifyBoard(board, moves) {
  if (!board || !Array.isArray(moves) || !moves.length || moves.length > 128)
    return false;
  let cells = board.cells;
  for (const move of moves) {
    cells = stepBoard(board, cells, move);
    if (!cells) return false;
  }
  return solved(board, cells);
}
