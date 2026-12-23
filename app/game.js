export const walls = [
  [235, 0, 14, 145],
  [235, 215, 14, 145],
  [471, 0, 14, 145],
  [471, 215, 14, 145],
  [60, 60, 90, 35],
  [570, 265, 90, 35],
  [325, 65, 70, 30],
  [60, 267, 120, 35],
  [540, 60, 120, 35],
  [325, 270, 70, 30],
];
export const colors = [
  "#ffc16d",
  "#68eddb",
  "#fa849c",
  "#999aff",
  "#b5fa76",
  "#63c7ff",
];
export function move(p, x, y, d) {
  const length = Math.hypot(x, y);
  if (!length || !Number.isFinite(length)) return;
  for (let i = 0; i < d; i += 4) {
    for (const axis of ["x", "y"]) {
      const next = { ...p };
      next[axis] += ((axis === "x" ? x : y) * Math.min(4, d - i)) / length;
      const { x: a, y: b } = next;
      if (
        a >= 14 &&
        a <= 706 &&
        b >= 14 &&
        b <= 346 &&
        !walls.some(
          ([l, t, w, h]) =>
            a > l - 14 && a < l + w + 14 && b > t - 14 && b < t + h + 14,
        )
      )
        p[axis] = next[axis];
    }
  }
}
export function room(host) {
  return { host, players: [], phase: "lobby", paused: false, done: false };
}
const clues = [
  "Režisérka mi řekla, že ve studiu je sedm lidí.",
  "Ve vysílání jsem slyšel sedmý hlas.",
  "V archivu chybí poslední sekunda záznamu.",
  "Režisérka mě požádala, ať zálohuji přenos.",
  "Na seznamu hostů chybí jméno režisérky.",
  "Kamery ukazují prázdnou režii.",
];
function check(ok, msg = "Akce není dostupná.") {
  if (!ok) throw new Error(msg);
}
export function play(r, { action, token, name, x, y, vote }, now = Date.now()) {
  check(
    typeof token === "string" && /^[a-f0-9]{48}$/.test(token),
    "Neplatné přihlášení.",
  );
  const admin = r.host === token,
    list = r.players;
  let p = list.find((a) => a.token === token);
  if (action === "join" && !p && !admin) {
    check(
      r.phase === "lobby" && list.length < 6,
      "Místnost je plná nebo hra už začala.",
    );
    check(
      typeof name === "string" &&
        name.trim().length > 0 &&
        name.length <= 16 &&
        !list.some((a) => a.name === name.trim()),
      "Zvol jiné jméno.",
    );
    p = {
      name: name.trim(),
      token,
      x: 300 + (list.length % 3) * 60,
      y: list.length < 3 ? 160 : 200,
      last: now,
    };
    list.push(p);
  }
  check(p || admin, "Připoj se znovu.");
  if (p) p.last = now;
  if (action === "pause") {
    check(admin && r.phase === "play");
    r.paused = !r.paused;
  }
  if (action === "start") {
    check(admin && r.phase === "lobby" && list.length >= 4);
    r.phase = "play";
  }
  if (action === "reset") {
    check(admin);
    Object.assign(r, room(token));
    return play(r, { action: "sync", token }, now);
  }
  if (action === "meeting") {
    check(admin && r.phase === "play" && !r.paused);
    r.phase = "vote";
  }
  if (action === "move" && p && r.phase === "play" && !r.paused) {
    move(p, x, y, Math.min(32, (now - (p.moved ?? now - 100)) * 0.18));
    p.moved = now;
  }
  if (action === "scan") {
    check(
      p &&
        r.phase === "play" &&
        !r.paused &&
        Math.hypot(p.x - 620, p.y - 180) < 48,
    );
    r.done = true;
    r.phase = "vote";
  }
  if (action === "vote") {
    check(
      p && r.phase === "vote" && typeof vote === "boolean" && p.vote == null,
    );
    p.vote = vote;
  }
  if (
    (r.phase === "vote" && list.every((a) => a.vote != null)) ||
    action === "close"
  ) {
    check(action !== "close" || (admin && r.phase === "vote"));
    r.phase = "result";
  }
  if (action === "resume") {
    check(admin && r.phase === "result");
    r.phase = "play";
    list.forEach((a) => delete a.vote);
  }
  return {
    admin,
    phase: r.phase,
    paused: r.paused,
    done: r.done,
    me: list.indexOf(p),
    clue: p && r.phase !== "lobby" ? clues[list.indexOf(p)] : null,
    players: list.map(({ name, x, y, last, vote }) => ({
      name,
      x,
      y,
      online: now - last < 6000,
      voted: vote != null,
    })),
    yes: r.phase === "result" ? list.filter((a) => a.vote).length : null,
  };
}
