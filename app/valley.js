// Fixed geometry of the six inlet pipes and the two engraved dials (D49).
export const yards = ["Domy", "Sady", "Lékárna", "Pekárna"];
export const pipes = [[0,1], [0,2], [0,3], [1,2], [1,3], [2,3]];
export const drops = [2,3,1,1,3,2];
export const targets = [3,4,3,2];
export const medicine = [3,3,4,2];
export const gauge = "31422";
export const deeds = ["13142241","41224131"];
export const proposals = {
  order: {garden:"Solné zahrady", mine:"Měděné doly"},
  water: {well:"Studna", supply:"Dovoz"},
  metal: {melt:"Tavba", bell:"Uchování"},
};
export const valleySteps = [
  "road","garden","valves","divert","restore","ledger","waterResult",
  "mine","rings","imprint","metalResult","supply","dam",
];

export function owners(n) {
  return n === 4 ? [0,2,1,1,3,0] : n === 5 ? [1,2,0,0,3,4] : [0,1,2,3,4,5];
}
export function amounts(flow) {
  return yards.map((_,y) => flow.reduce((sum,d,k) => sum + (d === y ? drops[k] : 0),0));
}
export function dialPairs([outer,inner]) {
  return Array.from({length:12},(_,i) =>
    "KVOLKOLVVKLO"[(i-outer+12)%12] + "123312232113"[(i-inner+12)%12]);
}
export function backup(v) {
  return v.water === "well" || v.metal === "melt";
}
