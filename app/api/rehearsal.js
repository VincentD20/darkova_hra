import { room, play } from "../game.js";
export function newToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(24)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}

export function rehearsal(host, story = false) {
  const r = room(host);
  r.rehearsal = true;
  r.story = story;
  for (const name of ["Alex", "Nela", "Max", "Ema"]) {
    play(r, { action: "join", name, token: newToken() });
  }
  play(r, { action: "start", token: host });
  return r;
}

export function preview(r, b) {
  if (b.token !== r.host) throw Error("Soukromá zkouška.");
  const actor = Number.isInteger(b.actor) ? r.players[b.actor] : null;
  for (const a of r.players) a.last = Date.now();
  if (b.action === "restart") Object.assign(r, rehearsal(r.host, r.story));
  if (
    !r.story &&
    b.action === "warp" &&
    actor &&
    r.phase === "play" &&
    !r.paused &&
    [620, 840, 1080].includes(b.destination)
  ) {
    actor.x = b.destination;
    actor.y = 180;
  }
  const token =
    b.action === "restart" ? r.players[0].token : (actor?.token ?? r.host);
  if (b.action === "reset") throw Error("Použij novou zkoušku.");
  const view = play(r, { ...b, token });
  if (b.action === "vote" && r.phase === "vote") {
    for (const [i, p] of r.players.entries())
      if (p.vote == null)
        play(r, { action: "vote", token: p.token, vote: i !== 2 });
    return play(r, { action: "sync", token });
  }
  return view;
}
