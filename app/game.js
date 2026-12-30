import { isOnline } from "./connection.js";
import { consume } from "./motion.js";
import { festival } from "./festival.js";
import { assign, station, privateMission, results } from "./chapter.js";
// Shared geometry for the renderer and authoritative movement.
export const partitions = [
  ...[-2, 350].flatMap((y) =>
    [0, 240, 480, 720, 960].flatMap((x) => [
      [x, y, 25, 12],
      [x + 95, y, 145, 12],
    ]),
  ),
  [394, 362, 14, 42],
  [394, 466, 14, 54],
  [794, 362, 14, 42],
  [794, 466, 14, 54],
  [547, -115, 106, 52],
  [950, 418, 100, 35],
  [143, 399, 114, 34],
];
export const walls = [
  [235, 0, 14, 145],
  [235, 215, 14, 145],
  [471, 0, 14, 145],
  [471, 215, 14, 145],
  [714, 0, 14, 145],
  [714, 215, 14, 145],
  [954, 0, 14, 145],
  [954, 215, 14, 145],
  [805, 60, 95, 35],
  [805, 265, 85, 35],
  [1045, 60, 95, 35],
  [1045, 265, 95, 35],
  [85, 60, 90, 35],
  [570, 265, 90, 35],
  [325, 65, 70, 30],
  [85, 267, 95, 35],
  [565, 60, 95, 35],
  [325, 270, 70, 30],
  ...partitions,
];
export const colors = [
  "#39D5FF",
  "#FF657F",
  "#48DE9C",
  "#FFD166",
  "#B58CFF",
  "#FF985C", "#c5e87d",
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
        a <= 1186 &&
        b >= -146 &&
        b <= 506 &&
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
  return {
    host,
    players: [],
    phase: "lobby",
    paused: false,
    done: false,
    published: null,
  };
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
export function play(r, b, now = Date.now()) {
  const { action, token, vote, answer } = b;
  check(
    typeof token === "string" && /^[a-f0-9]{48}$/.test(token),
    "Neplatné přihlášení.",
  );
  const admin = r.host === token,
    list = r.players;
  let p = list.find((a) => a.token === token);
  if (action === "join" && !p && !admin) {
    const profile = r.family?.profiles.find((x) => x.id === b.familyProfileId);
    check(
      !r.family ||
        (r.family.invite === b.invite &&
          profile &&
          !list.some((a) => a.familyProfileId === profile.id)),
      "Zkontroluj pozvánku a dostupnost profilu.",
    );
    const name = r.family ? profile.name : b.name;
    check(
      r.phase === "lobby" && list.length < (r.offerShore ? 7 : 6),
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
      seat: (r.nextSeat = (r.nextSeat ?? 0) + 1),
      name: name.trim(),
      ...(profile
        ? { familyProfileId: profile.id, winnerEligible: profile.eligible }
        : {}),
      token,
      x: 300 + (list.length % 3) * 60,
      y: list.length < 3 ? 160 : 200,
      last: now,
    };
    if (r.party)
      p.portrait = [0, 1, 2, 3, 4, 5, 6].find(
        (i) => !list.some((a) => a.portrait === i),
      );
    list.push(p);
  }
  check(
    p || admin || (r.tvKey === token && action === "sync"),
    "Připoj se znovu.",
  );
  if (
    p &&
    (action !== "sync" || now - p.last >= (r.phase === "lobby" ? 4000 : 2000))
  )
    p.last = now;
  if (action === "leaveLobby") {
    check(p && r.phase === "lobby", "Hra už začala. Zůstáváš připojený.");
    list.splice(list.indexOf(p), 1);
    return { left: true, players: [] };
  }
  if (action === "releaseSeat") {
    check(admin && r.phase === "lobby" && Number.isInteger(b.seat));
    const at = list.findIndex((a) => a.seat === b.seat);
    check(
      at >= 0 && !isOnline(now, list[at].last, "lobby"),
      "Místo je už volné nebo se hráč vrátil.",
    );
    list.splice(at, 1);
  }
  if (action === "ready") {
    check(p && r.phase === "lobby");
    p.ready = !p.ready;
  }
  if (action === "pause") {
    check(admin && r.phase === "play");
    r.paused = !r.paused;
  }
  if (["presentGift","cinema","start"].includes(action)) check(list.length<=6,"Pro sedm hráčů spusť Odraz.");
  if (action === "presentGift") {
    check(
      admin &&
        (r.family || r.party) &&
        r.phase === "lobby" &&
        typeof b.open === "boolean",
    );
    r.presentingGift = b.open;
    if (!b.open) delete r.cinemaAt;
  }
  if (action === "cinema") {
    check(
      admin &&
        r.story &&
        r.phase === "lobby" &&
        list.filter((a) => isOnline(now, a.last, "lobby")).length >= 4,
    );
    r.cinemaAt ??= now;
  }
  if (action === "start") {
    check(
      admin &&
        r.phase === "lobby" &&
        list.filter((a) => isOnline(now, a.last, "lobby")).length >= 4,
    );
    if (r.family || r.party)
      for (let k = list.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [list[k], list[j]] = [list[j], list[k]];
      }
    delete r.cinemaAt;
    delete r.presentingGift;
    assign(list);
    for (const a of list) a.moved = now - 100;
    r.phase = "play";
  }
  if (action === "rematch") {
    check(
      admin &&
        r.story &&
        !r.rehearsal &&
        r.phase === "play" &&
        r.festival?.scene === 19 &&
        r.festival.winner != null,
      "Nejdřív dokončete vyhlášení výsledků.",
    );
    const players = list.map(
      (
        {
          name,
          token,
          seat,
          last,
          portrait,
          familyProfileId,
          winnerEligible,
          recovery,
        },
        i,
      ) => ({
        name,
        token,
        seat,
        last,
        familyProfileId,
        portrait,
        winnerEligible,
        recovery,
        x: 300 + (i % 3) * 60,
        y: i < 3 ? 160 : 200,
      }),
    );
    delete r.festival;
    Object.assign(r, room(token), { players });
    return play(r, { action: "sync", token }, now);
  }
  if (action === "reset") {
    check(admin);
    delete r.festival;
    delete r.cinemaAt;
    delete r.presentingGift;
    Object.assign(r, room(token));
    return play(r, { action: "sync", token }, now);
  }
  if (r.story && r.phase === "play") return festival(r, b, p, admin, now);
  if (action === "meeting") {
    check(admin && r.phase === "play" && !r.paused);
    r.phase = "vote";
  }
  if (p && r.phase === "play" && !r.paused) consume(p, b, now, false, move);
  if (r.phase !== "lobby" && list.some((a) => !a.team)) assign(list);
  if (action === "jump" || action === "solve") {
    check(p && r.phase === "play" && !r.paused && r.done);
    if (action === "jump") {
      check(!p.used);
      p.used = true;
      p.x = 840 + p.target * 240;
      p.y = 180;
    } else {
      const k = station(p);
      check(k >= 0 && !p.solved[k]);
      const correct =
        k === 0
          ? answer === p.frequency
          : JSON.stringify(answer) === JSON.stringify([...p.pattern].reverse());
      check(correct, "Signál nesouhlasí. Zkus to znovu.");
      p.solved[k] = true;
      if (list.every((a) => a.solved.every(Boolean))) r.phase = "final";
    }
  }
  if (action === "finish") {
    check(
      admin &&
        r.phase === "play" &&
        !r.paused &&
        r.done &&
        [0, 1].every((k) => list.some((a) => a.solved[k])),
    );
    r.phase = "final";
  }
  if (action === "scan") {
    check(!r.done);
    check(
      p &&
        r.phase === "play" &&
        !r.paused &&
        Math.hypot(p.x - 620, p.y - 180) < 48,
    );
    p.scanned = true;
    r.done = true;
    r.phase = "vote";
  }
  if (action === "vote") {
    check(
      p && r.phase === "vote" && typeof vote === "boolean" && p.vote == null,
    );
    p.vote = vote;
    if (r.done && r.published == null) p.participated = true;
  }
  if (
    (r.phase === "vote" && list.every((a) => a.vote != null)) ||
    action === "close"
  ) {
    check(action !== "close" || (admin && r.phase === "vote"));
    if (r.done && r.published == null)
      r.published =
        list.filter((a) => a.vote === true).length > list.length / 2;
    r.phase = "result";
  }
  if (action === "resume") {
    check(admin && r.phase === "result");
    r.phase = "play";
    list.forEach((a) => delete a.vote);
  }
  return {
    admin,
    cinemaMs: r.cinemaAt == null ? undefined : Math.max(0, now - r.cinemaAt),
    tvKey: admin ? r.tvKey : undefined,
    mission: p && p.team ? privateMission(p) : null,
    published: r.published,
    progress: [0, 1].map((k) => list.filter((a) => a.solved?.[k]).length),
    ranking: r.phase === "final" ? results(list) : null,
    phase: r.phase,
    paused: r.paused,
    done: r.done,
    me: list.indexOf(p),
    clue: p && r.phase !== "lobby" ? clues[list.indexOf(p)] : null,
    players: list.map(({ name, x, y, last, vote, ready, seat }) => ({
      seat: admin && r.phase === "lobby" ? seat : undefined,
      name,
      x,
      y,
      online: isOnline(now, last, r.phase),
      ready: !!ready,
      voted: vote != null,
    })),
    yes: r.phase === "result" ? list.filter((a) => a.vote).length : null,
  };
}
