import { effect } from "./recordings.js";
import { access, tile } from "./plan.js";

const scenes = {
  4: "error",
  5: "phase",
  9: "meeting",
  10: "alarm",
  14: "meeting",
  15: "reveal",
  18: "meeting",
};
export function cueFor(prev, next) {
  const a = prev?.story,
    b = next?.story;
  if (!a || !b || next.paused || prev.paused || prev.me !== next.me) return;
  if (b.results?.winner != null && a.results?.winner == null) return "winner";
  if (a.scene !== b.scene) {
    if (b.previousSuccess != null)
      return b.previousSuccess ? "success" : "failure";
    if (b.scene === 3 && b.testPassed != null)
      return b.testPassed ? "success" : "failure";
    return scenes[b.scene] ?? "phase";
  }
  if (b.task?.retry && !a.task?.retry) return "failure";
  if (b.task?.relay && !a.task?.relay) return "message";
  if ((b.task && !a.task) || (b.quiz && !a.quiz)) return "terminal";
  if (b.complete && !a.complete)
    return b.success === false || (b.testPassed === false && b.scene === 2)
      ? "failure"
      : "confirm";
  if (!b.canMove) return;
  const p = prev.players[prev.me],
    q = next.players[next.me];
  if (!p || !q || Math.hypot(p.x - q.x, p.y - q.y) > 120) return;
  const door = ({ x, y }) =>
    tile(Math.floor(x / 32), Math.floor(y / 32), access(b.scene)) === "door";
  const entering = door(q);
  if (door(p) !== entering) return entering ? "open" : "close";
}

const notes = {
  click: [740],
  confirm: [494, 740],
  terminal: [440, 660, 880],
  open: [165, 247],
  close: [185, 123],
  success: [523, 659, 784, 1047],
  failure: [330, 247, 165],
  message: [880, 1175],
  meeting: [392, 523, 392],
  error: [247, 233, 165],
  alarm: [220, 330, 220, 330],
  phase: [294, 440, 587],
  reveal: [147, 220, 330, 440, 659],
  winner: [392, 494, 587, 784, 988, 1175],
};
export function playCue(ctx, key, level) {
  if (level && effect(key, level)) return;
  if (!ctx || !level || !notes[key] || ctx.state === "closed") return;
  const soft = key === "open" || key === "close" || key === "click";
  const long = key === "reveal" || key === "winner";
  const duration = soft ? 0.11 : long ? 0.68 : 0.29;
  const volume = Math.min(100, level) * (soft ? 0.00044 : 0.00088);
  notes[key].forEach((hz, i) => {
    const start = ctx.currentTime + i * (long ? 0.15 : soft ? 0.046 : 0.095);
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = key === "error" || key === "alarm" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(hz, start);
    if (key === "open" || key === "close")
      osc.frequency.exponentialRampToValueAtTime(
        hz * (key === "open" ? 1.5 : 0.7),
        start + duration,
      );
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.00001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  });
}
