import { restored } from "../lanes.js";
import { beats, dial, doors, exits, holes } from "../post.js";

const stamps = [[1,2,3,4], [2,4,7,8], [1,4,5,8]];
const routeIds = [0,1,2];
const complete = team => team.gift != null;

export function createPost(n) {
  const team = () => ({ version: 0, solved: false, preferences: {}, marks: [] });
  return {
    routes: Array(n).fill(null), seatVersion: Array(n).fill(0),
    teams: [
      { ...team(), angle: 0, letters: [] },
      { ...team(), stops: [] },
      { ...team(), path: ["start"] },
    ],
  };
}
export function covered(routes) {
  return routes.every(k => routeIds.includes(k)) && routeIds.every(k => routes.includes(k));
}
export function postReady(q) {
  if (q.step === "paths") return covered(q.post.routes);
  if (q.step === "parcels") return q.post.teams.every(complete);
  if (q.step === "lock") return q.post.open === true;
  return false;
}
function requireMove(ok, message = "Tento tah teď nelze udělat.") {
  if (!ok) throw Error(message);
}

// Changing one seat must not discard simultaneous choices on other phones.
export function chooseRoute(post, i, b) {
  requireMove(routeIds.includes(b.value) && b.seatVersion === post.seatVersion[i]);
  requireMove(post.routes[i] !== b.value);
  post.routes[i] = b.value;
  post.seatVersion[i]++;
}

function market(t, op, value) {
  if (op === "rotate") {
    requireMove(value === 1 || value === -1);
    t.angle = (t.angle + value + 4) % 4;
    t.letters = [];
    return;
  }
  const visible = holes(t.angle);
  requireMove(op === "letter" && visible.includes(value));
  if (t.letters.includes(value)) t.letters = t.letters.filter(k => k !== value);
  else t.letters.push(value);
  t.solved = t.angle === 1 && visible.every((k, i) => t.letters[i] === k);
}

function shipyard(t, op, value) {
  if (op === "undo") {
    requireMove(t.stops.length);
    t.stops.pop();
    return;
  }
  requireMove(op === "stop" && Number.isInteger(value) && value >= 0 &&
    value < dial.length && t.stops.length < beats.length);
  t.stops.push(value);
  t.solved = beats.every(([forward, back], i) =>
    t.stops[i] === ((t.stops[i-1] ?? 0) + forward - back + dial.length) % dial.length);
}

function greenhouse(t, op, value) {
  if (op === "undo") {
    requireMove(t.path.length > 1);
    t.path.pop();
    return;
  }
  const gate = exits(t.path).find(g => g.to === value);
  requireMove(op === "drive" && gate);
  requireMove(gate.w >= 2, "Vozík je širší než brána. Zkuste jiný průjezd.");
  requireMove(gate.h >= 3, "Do větví by narazil překlad. Hledejte vyšší bránu.");
  t.path.push(value);
  t.solved = value === "goal";
}

// Atomic, monotonic discoveries are independent of changes to the parcel.
// A teammate can finish the delivery at the same time as another finds a part.
export function explore(q,b,i) {
  const post=q.post, k=post?.routes[i];
  requireMove(q.step==="parcels" && routeIds.includes(k) && !q.read.includes(i),
    "Nejdřív zruš své potvrzení, pokud chceš dál prozkoumávat okolí.");
  const team=post.teams[k];
  if(b.op==="tip") {
    team.tip=true;
    return;
  }
  requireMove(b.op==="salvage" && restored(k,b.value),"Mechanismus ještě není správně nastavený.");
  team.relic=true;
}

export function cinemaReady(post) {
  return post?.teams.every(t=>t.relic===true)??false;
}

export function playPost(q, b, i) {
  const { op, value } = b;
  const { routes, teams } = q.post;
  const k = routes[i];
  const t = teams[k];
  requireMove(t && b.teamVersion === t.version, "Spoluhráč už udělal tah. Podívej se, kde jste.");
  if (q.step === "parcels") {
    requireMove(!complete(t));
    if (t.solved) {
      requireMove(op === "gift" && [0,1].includes(value));
      t.preferences[i] = value;
      if (routes.every((route,j) => route !== k || t.preferences[j] === value)) t.gift = value;
      // Independent preferences arrive together. Lock only on unanimity.
      if (!complete(t)) return;
    } else {
      [market, shipyard, greenhouse][k](t, op, value);
    }
  } else {
    requireMove(q.step === "lock" && !q.post.open && teams.every(complete) && doors.includes(value));
    if (teams.every(group => group.stamped)) {
      requireMove(op === "open");
      requireMove(teams.every(group => group.marks.includes(value)),
        "Tohle číslo některé skupině chybí. Porovnejte všechny tři řady.");
      q.post.open = true;
    } else {
      requireMove(!t.stamped && op === "mark");
      if (t.marks.includes(value)) t.marks = t.marks.filter(x => x !== value);
      else {
        requireMove(t.marks.length < 4, "Nejdřív odeber nesprávné číslo.");
        t.marks.push(value);
      }
      t.stamped = stamps[k].every(pos => t.marks.includes(doors[pos]));
    }
  }
  t.version++;
}

export function postView(q, i) {
  const { routes, teams, seatVersion, open } = q.post;
  const k = routes[i];
  const t = teams[k];
  const parcels = q.step === "parcels", lock = q.step === "lock";
  // No other team's puzzle, preferences or unverified numbers on the wire.
  return {
    routes, seatVersion: seatVersion[i],
    relics:parcels?teams.map(team=>!!team.relic):undefined,
    sent:parcels && t?!!t.tip:undefined,
    tip:parcels && t?!!teams[(k+2)%3].tip:undefined,
    teamVersion: t?.version,
    puzzle: parcels && t ? { angle:t.angle, letters:t.letters, stops:t.stops, path:t.path,
      solved:t.solved, preferences:t.preferences } : undefined,
    stamp: lock && t ? stamps[k] : undefined,
    marks: lock && t ? t.marks : undefined,
    returned: teams.map(complete),
    found: parcels ? teams.map(group => group.solved) : undefined,
    gifts: parcels || q.step === "paths" ? undefined : teams.map(group => group.gift),
    rows: lock ? teams.map(group => group.stamped ? group.marks : null) : undefined,
    open,
  };
}
