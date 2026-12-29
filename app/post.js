// Display geometry shared with the server, which validates each team's actions.
export const districts = ["Tržnice", "Loděnice", "Skleníky"];
export const gifts = [["Knoflík", "Křída"], ["Značka", "Dopis"], ["Citron", "Řízek"]];
export const dial = [..."•KRDPAEMSTVO"];
export const beats = [[5, 2], [1, 5], [4, 2]];
export const letters = [..."KPITŽŮRDVELNAMOS"];
export const doors = [..."825904163"];
export const nodes = {
  start: [67,330], D:[244,99], K:[236,558], V:[445,328], L:[442,567],
  Ů:[637,99], T:[655,508], R:[899,229], goal:[911,587],
};
export const gates = [
  ["start","D",3,3], ["start","K",2,4], ["D","K",1,4], ["D","V",2,3],
  ["D","Ů",3,2], ["K","V",2,2], ["K","L",3,3], ["V","L",1,4],
  ["V","Ů",4,3], ["V","T",3,2], ["Ů","R",2,4], ["Ů","T",1,5],
  ["L","T",4,2], ["R","T",3,4], ["R","goal",2,3], ["T","goal",2,2],
];
export function holes(angle) {
  let cells = [1,8,9,15];
  for (let turn = 0; turn < angle; turn++)
    cells = cells.map(k => (k % 4) * 4 + 3 - Math.floor(k / 4));
  return cells.sort((a,b) => a-b);
}
export function exits(path) {
  return gates.flatMap(([a,b,w,h]) => {
    const current = path.at(-1);
    const to = current === a ? b : current === b ? a : null;
    return to && !path.includes(to) ? [{to,w,h}] : [];
  });
}
