import { consume } from "./motion.js";
import { inReach, spawn, target, point, walker, stations } from "./plan.js";
import { resolve, investigate, taskView } from "./investigation.js";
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
const durations = [0, 120, 180, 180, 120, 180, 180, 180, 180, 55];
function next(r, now) {
  const f = r.festival;
  if (f.scene === 10) return;
  resolve(r);
  if (f.scene === 4) {
    f.independent =
      r.players.filter((p) => p.choice === 1).length >
      r.players.filter((p) => p.choice === 0).length;
    if (f.independent) f.autonomy++;
  }
  f.scene++;
  f.started = now;
  for (const player of r.players) {
    player.complete = false;
    delete player.task;
  }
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
      for (const a of list) {
        if (a.quizStart != null) a.quizStart += delta;
        if (a.task) a.task.start += delta;
      }
    }
  }
  const time = r.paused ? f.pauseTime : now;
  while (f.scene < 10 && time - f.started >= durations[f.scene] * 1000)
    next(r, f.started + durations[f.scene] * 1000);
  const scene = f.scene;
  const discussion =
    scene === 9 && !r.rehearsal
      ? Math.max(0, Math.ceil(30 - (time - f.started) / 1000))
      : 0;
  for (const a of list)
    if (a.task && time - a.task.start >= 45000) a.complete = true;
  const canMove = () =>
    !!p &&
    (scene < 4 || !!stations[scene]) &&
    !p.task &&
    !(scene === 2 && p.quizStart != null && !p.complete);
  const near = () => inReach(p, target(scene, i), scene);
  if (!r.paused && b.scene === scene) {
    if (admin && b.action === "advance") next(r, time);
    else if (p) {
      if (canMove()) consume(p, b, time, true, walker(scene));
      if (scene >= 5 && scene < 10 && !discussion) {
        if (r.rehearsal && stations[scene] && !p.task && b.action === "travel")
          Object.assign(p, target(scene, i));
        investigate(p, i, scene, b, time, stations[scene] && near());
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
    }
  }
  if (
    !r.paused &&
    scene === f.scene &&
    scene < 10 &&
    (list.every((a) => a.complete) || (r.rehearsal && p?.complete))
  )
    next(r, time);
  const current = f.scene;
  const active =
    p && (current < 4 || stations[current]) && !p.complete && !p.task;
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
        current === 10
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
      independent: current >= 5 ? f.independent : null,
      canMove: !!p && (current < 4 || !!stations[current]) && !p.task && !quiz,
      task: taskView(p, i, current, time),
      success: p?.investigations?.[current],
      faction: p?.factionChoice,
      verified: f.verified,
      fool: f.fool,
      publish: f.publish,
      reason: f.reason,
      discussion:
        current === 9 ? (scene === 9 ? discussion : r.rehearsal ? 0 : 30) : 0,
    },
  };
}
