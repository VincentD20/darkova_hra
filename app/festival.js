import { spawn, target, point, walk } from "./plan.js";
const memories = [
  "Upadl mi modrý odznak. Děkuju. Čtyři jedna sedm. To není moje nové číslo. To je moje původní.",
  "Podržíte mi dveře? Příkaz do servisu přišel ve 12:05, ale odejít jsem měla ve 12:04.",
  "Nechte si tu papírovou mapu. Digitální mapa mi servisní cestu pořád maže.",
  "Vidíte to razítko? Platné. A teď mi říkají, že tu nikdy neplatilo.",
  "Podržte mi obrazovku. Vidíte ten záložní snímek? Když přepnu zpátky, už tam není.",
  "Papírový pták pro štěstí. Kdyby se něco ztratilo ze záznamu, aspoň něco zůstane.",
];
const roles = [
  "Pozorovatel",
  "Ochránce",
  "Průzkumník",
  "Vyjednavač",
  "Tvůrce",
  "Spojovatel",
];
const durations = [0, 120, 180, 180, 120];
function next(r, now) {
  const f = r.festival;
  if (f.scene === 5) return;
  if (f.scene === 4) {
    f.independent =
      r.players.filter((p) => p.choice === 1).length >
      r.players.filter((p) => p.choice === 0).length;
    if (f.independent) f.autonomy++;
  }
  f.scene++;
  f.started = now;
  for (const player of r.players) player.complete = false;
}
export function festival(r, b, p, admin, now) {
  const list = r.players,
    i = list.indexOf(p);
  if (!r.festival) {
    r.festival = { scene: 0, truth: 1, stability: 3, autonomy: 1 };
    list.forEach((a, j) => Object.assign(a, point(spawn[j])));
    next(r, now);
  }
  const f = r.festival;
  if (b.action === "pause") {
    if (r.paused) f.pauseTime = now;
    else {
      const delta = now - f.pauseTime;
      f.started += delta;
      for (const a of list) if (a.quizStart != null) a.quizStart += delta;
    }
  }
  const time = r.paused ? f.pauseTime : now;
  while (f.scene < 5 && time - f.started >= durations[f.scene] * 1000)
    next(r, f.started + durations[f.scene] * 1000);
  const scene = f.scene;
  const near = () =>
    Math.hypot(p.x - target(scene, i).x, p.y - target(scene, i).y) <= 64;
  if (!r.paused && b.scene === scene) {
    if (admin && b.action === "advance") next(r, time);
    else if (p) {
      if (
        b.action === "move" &&
        scene < 4 &&
        !(scene === 2 && p.quizStart != null && !p.complete)
      ) {
        walk(
          p,
          b.x,
          b.y,
          Math.min(42, (time - (p.moved ?? time - 100)) * 0.14),
          scene === 5,
        );
        p.moved = time;
      }
      if (scene <= 3 && !p.complete) {
        if (r.rehearsal && b.action === "travel")
          Object.assign(p, target(scene, i));
        if (scene === 2 && p.quizStart != null && time - p.quizStart >= 30000)
          p.complete = true;
        else if (near()) {
          if (b.action === "interact") {
            if (scene === 2) p.quizStart ??= time;
            else p.complete = true;
          }
          if (
            scene === 2 &&
            p.quizStart != null &&
            b.action === "answer" &&
            Number.isInteger(b.answer)
          ) {
            p.credit = b.answer === (i + 2) * 16;
            p.complete = true;
          }
        }
      }
      if (
        scene === 4 &&
        p.choice == null &&
        b.action === "ballot" &&
        [0, 1].includes(b.choice)
      ) {
        p.choice = b.choice;
        p.complete = true;
      }
      if (
        scene < 5 &&
        (list.every((a) => a.complete) || (r.rehearsal && p.complete))
      )
        next(r, time);
    }
  }
  const current = f.scene;
  const active = p && current < 4 && !p.complete;
  const quiz = p && current === 2 && p.quizStart != null && !p.complete;
  return {
    admin,
    me: i,
    phase: "play",
    paused: r.paused,
    players: list.map(({ name, x, y, last }) => ({
      name,
      x,
      y,
      online: time - last < 6000,
    })),
    story: {
      scene: current,
      remaining:
        current === 5
          ? 0
          : Math.ceil(durations[current] - (time - f.started) / 1000),
      count: list.filter((a) => a.complete).length,
      destination: active ? target(current, i) : null,
      complete: p?.complete,
      testPassed:
        p && current >= 2 && (current > 2 || p.complete) ? !!p.credit : null,
      team: current >= 2 ? p?.team : null,
      role: p ? roles[i] : null,
      memory:
        p && (current >= 4 || (current === 3 && p.complete))
          ? memories[i]
          : null,
      quiz: quiz
        ? { base: i + 2, seconds: Math.ceil(30 - (time - p.quizStart) / 1000) }
        : null,
      independent: current === 5 ? f.independent : null,
    },
  };
}
