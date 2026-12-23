const teams = ["Ozvěna", "Úsvit"];
export const stations = ["Vysílač", "Laboratoř"];
export function station(p) {
  return stations.findIndex(
    (_, i) => Math.hypot(p.x - (840 + 240 * i), p.y - 180) < 48,
  );
}
export function assign(players) {
  const order = [...players];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  order.forEach((p, i) => {
    p.team = teams[i % 2];
    p.target = Math.floor(i / 2) % 2;
    p.solved = [false, false];
    p.used = false;
    p.pattern = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4));
    p.frequency = 2 + Math.floor(Math.random() * 7);
  });
}
export function privateMission(p) {
  return {
    team: p.team,
    target: p.target,
    solved: p.solved,
    used: p.used,
    ability: p.target === 0 ? "Skok k vysílači" : "Skok do laboratoře",
    pattern: p.pattern,
    frequency: p.frequency,
  };
}
export function results(players) {
  const scores = players.map((p) => ({
    name: p.name,
    team: p.team,
    personal:
      p.solved.filter(Boolean).length * 10 +
      (p.scanned ? 3 : 0) +
      (p.participated ? 2 : 0),
    secret: p.solved[p.target] ? 5 : 0,
  }));
  const totals = teams.map((team) => {
    const members = players.filter((p) => p.team === team);
    return {
      team,
      bonus: Math.round(
        (10 * members.filter((p) => p.solved[p.target]).length) /
          members.length,
      ),
    };
  });
  return scores
    .map((a) => ({
      ...a,
      total:
        a.personal + a.secret + totals.find((t) => t.team === a.team).bonus,
      bonus: totals.find((t) => t.team === a.team).bonus,
    }))
    .sort((a, b) => b.total - a.total);
}
