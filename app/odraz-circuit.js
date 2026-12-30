// North, east, south, west. The middle socket belongs to the central controller.
export const initialTurns = [0, 0, 3, 1, 0, 2, 2, 0, 0];
export function ports(index, rotation) {
  if (index === 4) return [];
  return [rotation, (rotation + (index === 1 || index === 7 ? 2 : 1)) % 4];
}
export function localCircuit(turns) {
  if (
    !Array.isArray(turns) ||
    turns.length !== 9 ||
    !turns.every((x) => Number.isInteger(x) && x >= 0 && x < 4)
  )
    return null;
  const powered = [];
  let index = 3,
    input = 3;
  while (!powered.includes(index)) {
    const pins = ports(index, turns[index]);
    if (!pins.includes(input)) break;
    powered.push(index);
    const exit = pins.find((pin) => pin !== input);
    if (index === 5 && exit === 1) return { powered, connected: true };
    const x = (index % 3) + [0, 1, 0, -1][exit],
      y = Math.floor(index / 3) + [-1, 0, 1, 0][exit];
    if (x < 0 || x > 2 || y < 0 || y > 2) break;
    index = y * 3 + x;
    input = (exit + 2) % 4;
  }
  return { powered, connected: false };
}
