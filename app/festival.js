import { isOnline } from "./connection.js";
import { patrol, watch } from "./patrol.js";
import { broadcast, channel } from "./transmission.js";
import { rooms, examine } from "./negative.js";
import { pack, nextFrame, plot, recover, taskSeconds } from "./pack.js";
import { supply } from "./reserve.js";
import { scan, plates } from "./vault.js";
import { dispatcher } from "./dispatch.js";
import { makeBoard, verifyBoard } from "./activities.js";
import { frames } from "./harbor.js";
import { festivalFilms } from "./films.js";
import { dialogue, epilogue, memories } from "./story.js";
import { special, abilityView, alternate, feed } from "./abilities.js";
import { finishScene, decide, duel, jobs, questions } from "./campaign.js";
import { consume } from "./motion.js";
import {
  access,
  clear,
  inReach,
  spawn,
  target,
  point,
  walker,
  stations,
} from "./plan.js";
import { resolve, investigate, taskView } from "./investigation.js";
const goalScenes = [
  [5, 12],
  [11, 12],
  [6, 13],
  [6, 12],
  [7, 13],
  [8, 13],
];
const goals = [
  ["Ověř důkaz o Miře.", "Potvrď anonymní svědectví."],
  ["Ochraň základní služby.", "Nabídni Miře podporu."],
  ["Spoj se s Free Ports.", "Přenes ověřený dokument."],
  ["Požaduj veřejný dohled.", "Nech rozhodnutí na Miře."],
  ["Rozlušti pořadí příkazů.", "Odděl služby od přepisů."],
  ["Ověř archivní záznam.", "Dokonči veřejný audit."],
];
const roles = [
  "Pozorovatel",
  "Ochránce",
  "Průzkumník",
  "Vyjednavač",
  "Tvůrce",
  "Spojovatel",
];
const durations = [
  0, 120, 180, 180, 120, 180, 180, 180, 180, 55, 180, 300, 240, 240, 55, 180,
  180, 240, 55,
];
function voting(f) {
  return !f.epilogue && [4, 9, 14, 18].includes(f.scene);
}
function debate(r, time) {
  const f = r.festival;
  return voting(f) && !f.runoff && !r.rehearsal
    ? Math.max(0, Math.ceil(30 - (time - f.started) / 1000))
    : 0;
}
function acceptsTicket(p, f) {
  return (
    p.ticket &&
    !p.punched &&
    p.task &&
    !p.complete &&
    p.task.start -
      f.started +
      (taskSeconds(p, f.scene) + bonus(f) + 15) * 1000 <=
      limit(f) * 1000
  );
}
function bonus(f) {
  return f.extended === f.scene ? 30 : 0;
}
function limit(f) {
  if (f.scene === 4) return 55;
  if (f.epilogue) return 35;
  return f.scene === 18 && f.runoff ? 20 : durations[f.scene] + bonus(f);
}
function next(r, now) {
  const f = r.festival;
  if (f.scene === 19 || !finishScene(r, now)) return;
  resolve(r);
  if (f.scene === 4) {
    f.independent =
      r.players.filter((p) => p.choice === 1).length >
      r.players.filter((p) => p.choice === 0).length;
    if (f.independent) f.autonomy++;
  }
  f.scene++;
  delete f.channels;
  if ([5, 13].includes(f.scene) && r.players.length > 1) {
    // Rotate recipients between missions, including odd-sized teams.
    f.channels = r.players.map(() => makeBoard(f.scene));
  }
  f.started = now;
  for (const player of r.players) {
    player.complete = false;
    delete player.task;
    delete player.quizBoard;
    delete player.seek;
    delete player.note;
    delete player.pad;
    delete player.contact;
    delete player.routeFrame;
    delete player.tour;
    delete player.errand;
    delete player.talking;
    delete player.miraUntil;
    delete player.frameCard;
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
  f.runId ??= now.toString(36) + "-" + Math.random().toString(36).slice(2);
  // An old save can place a player inside a newly built wall.
  if (!f.districtLayout) {
    const zone = access(f.scene);
    if (zone !== "archive" && zone !== "origin")
      list.forEach((a, j) => {
        if (!clear(a.x, a.y, zone)) Object.assign(a, point(spawn[j]));
      });
    f.districtLayout = true;
  }
  if (f.scene === 8 && !f.shelving) {
    list.forEach((a, j) => {
      if (!clear(a.x, a.y, "archive")) Object.assign(a, point([11 + j, 13]));
    });
    f.shelving = true;
  }
  if (b.action === "pause") {
    if (r.paused) {
      f.pauseTime = now;
      delete f.charging;
    } else {
      delete f.huddle;
      delete f.rescued;
      const delta = now - f.pauseTime;
      f.started += delta;
      if (f.pulse) f.pulse.until += delta;
      if (f.offlineUntil) f.offlineUntil += delta;
      for (const a of list) {
        if (a.quizStart != null) a.quizStart += delta;
        if (a.task) a.task.start += delta;
        if (a.miraUntil) a.miraUntil += delta;
      }
    }
  }
  const time = r.paused ? f.pauseTime : now;
  while (f.scene < 19 && time - f.started >= limit(f) * 1000)
    next(r, f.started + limit(f) * 1000);
  const scene = f.scene;
  const discussion = debate(r, time);
  const rescueZone = scene <= 3 || !!stations[scene];
  if (admin && b.scene === scene && scene < 19) {
    if (b.action === "huddle" && !r.paused && !voting(f) && !f.epilogue) {
      r.paused = true;
      f.huddle = true;
      delete f.charging;
      f.pauseTime = now;
    }
    if (
      b.action === "rescue" &&
      r.paused &&
      !f.huddle &&
      rescueZone &&
      Number.isInteger(b.player) &&
      list[b.player]
    ) {
      const j = b.player,
        a = list[j],
        zone = access(scene);
      const safe =
        zone === "archive"
          ? [11 + j, 13]
          : zone === "origin"
            ? [13 + j, 8]
            : spawn[j];
      const atStation =
        !a.complete && (a.task || (scene === 2 && a.quizStart != null));
      Object.assign(
        a,
        atStation
          ? a.detour === scene
            ? alternate
            : target(scene, a.jobs?.[scene] ?? j)
          : point(safe),
      );
      a.budget = 0;
      a.moved = now;
      f.rescued = j;
    }
  }
  if (scene === 3)
    for (const a of list) {
      if (a.miraUntil && time >= a.miraUntil) {
        delete a.miraUntil;
        a.complete = true;
      }
    }
  // Check every deadline on every heartbeat, even if the owner went offline.
  for (const a of list) {
    if (
      scene === 2 &&
      a.quizStart != null &&
      time - a.quizStart >= (30 + bonus(f)) * 1000
    )
      a.complete = true;
    if (
      a.task &&
      time - a.task.start >= (taskSeconds(a, scene) + bonus(f)) * 1000
    )
      a.complete = true;
  }
  if (
    admin &&
    b.action === "extend" &&
    b.scene === scene &&
    r.paused &&
    !f.huddle &&
    rescueZone &&
    !bonus(f)
  )
    f.extended = scene;
  if (scene === 19 && !r.paused) duel(r, b, i, time);
  const destination = (n) =>
    p?.seek != null
      ? { x: rooms[p.seek].x, y: rooms[p.seek].y }
      : n === 8 && p?.pad != null
        ? plates[p.pad]
        : p?.errand
          ? p.parcel == null
            ? dispatcher
            : point(frames[p.parcel].at)
          : p?.tour
            ? point(frames[nextFrame(p)].at)
            : p?.detour === n
              ? alternate
              : target(n, p?.jobs?.[n] ?? i);
  const assigned = (n) => !jobs[n] || p?.jobs?.[n] != null;
  const canMove = () =>
    !!p &&
    assigned(scene) &&
    (scene < 4 || !!stations[scene]) &&
    !p.frameCard &&
    !p.talking &&
    !p.miraUntil &&
    !p.task &&
    !(scene === 2 && p.quizStart != null && !p.complete);
  const near = () => inReach(p, destination(scene), scene);
  if (!r.paused && b.scene === scene) {
    if (
      admin &&
      b.action === "advance" &&
      (b.round == null || b.round === Number(!!f.runoff)) &&
      (b.epilogue == null || b.epilogue === !!f.epilogue)
    )
      next(r, time);
    else if (p) {
      if (canMove()) consume(p, b, time, true, walker(scene));
      if (
        b.action === "abstain" &&
        voting(f) &&
        !discussion &&
        !p.complete &&
        (scene !== 18 || b.round === Number(!!f.runoff))
      )
        p.complete = true;
      if (
        scene === 8 &&
        !p.task &&
        !p.complete &&
        !f.unsealed &&
        b.action === "pad"
      ) {
        if (b.choice === -1) delete p.pad;
        else if ([0, 1].includes(b.choice) && b.choice !== f.latched)
          p.pad = b.choice;
      }
      if (scene === 8) patrol(f, p, b, time);
      if (b.action === "punch" && acceptsTicket(p, f)) p.punched = scene;
      const wasShared = f.printShared;
      examine(p, f, b, near);
      if ((!wasShared && f.printShared) || (b.action === "transmit" && f.link))
        broadcast(r, i, b, time, limit(f));
      if (p.seek != null && r.rehearsal && b.action === "travel")
        Object.assign(p, destination(scene));
      special(p, i, r, b, time);
      if (b.action === "supply") supply(f, p, b);
      if (scene >= 10 && !discussion) decide(p, b, f);
      if (
        p.seek == null &&
        p.pad == null &&
        scene >= 5 &&
        (scene < 10 || jobs[scene]) &&
        assigned(scene) &&
        !discussion
      ) {
        if (r.rehearsal && stations[scene] && !p.task && b.action === "travel")
          Object.assign(p, destination(scene));
        const switching =
          scene === 11 &&
          !r.rehearsal &&
          !f.paired &&
          b.action === "restore" &&
          p.task?.board;
        investigate(
          p,
          i,
          scene,
          b,
          time,
          stations[scene] && near(),
          f.channels?.[i],
          r.family,
          !!(r.family || r.party || r.rehearsal),
        );
        if (switching && !p.task.board) {
          if (f.pulse && f.pulse.player !== i && time < f.pulse.until) {
            f.paired = true;
            delete f.pulse;
          } else f.pulse = { player: i, until: time + 6000 };
        }
      }
      if (
        scene <= 3 &&
        !p.complete &&
        !p.frameCard &&
        !p.tour &&
        (scene !== 2 || p.quizStart == null) &&
        p.delivered == null &&
        b.action === "dispatch"
      ) {
        if (b.choice === "go") p.errand = true;
        if (b.choice === "back") {
          delete p.errand;
          delete p.talking;
        }
        if (p.talking && near() && [0, 2].includes(b.choice)) {
          p.parcel = b.choice;
          delete p.talking;
        }
      }
      if (
        scene <= 3 &&
        !p.errand &&
        !p.complete &&
        (scene !== 2 || p.quizStart == null) &&
        b.action === "film"
      ) {
        if (b.choice === "start" && (p.found ?? 0) < frames.length) {
          plot(p, b.frame);
        } else if (b.choice === "back") {
          delete p.routeFrame;
          p.tour = false;
          p.frameCard = false;
        }
      }
      if (scene <= 3 && !p.complete && p.errand) {
        if (r.rehearsal && b.action === "travel")
          Object.assign(p, destination(scene));
        if (b.action === "interact" && near()) {
          if (p.parcel == null) p.talking = true;
          else {
            p.delivered = p.parcel;
            delete p.errand;
          }
        }
      } else if (scene <= 3 && !p.complete && p.tour) {
        if (r.rehearsal && b.action === "travel")
          Object.assign(p, destination(scene));
        if (b.action === "interact" && near()) {
          recover(p);
        }
      } else if (scene <= 3 && !p.complete && !p.frameCard) {
        if (r.rehearsal && b.action === "travel")
          Object.assign(p, destination(scene));
        if (near()) {
          if (
            scene === 2 &&
            b.action === "restore" &&
            verifyBoard(p.quizBoard, b.moves)
          )
            delete p.quizBoard;
          if (
            scene === 3 &&
            b.action === "interact" &&
            b.listen === true &&
            !p.miraUntil
          ) {
            p.metMira = true;
            const words = r.family?.script?.[3]?.lines?.[i] ?? memories[i];
            p.miraUntil = time + Math.max(5000, 1600 + words.length * 72);
          } else if (b.action === "interact" && !p.miraUntil) {
            if (scene === 2) {
              if (p.quizStart == null) {
                p.quizStart = time;
                p.quizBoard = makeBoard(2);
              }
            } else {
              p.complete = true;
              if (scene === 1) p.ticket = true;
              if (scene === 3) p.metMira = true;
            }
          }
          if (
            scene === 2 &&
            p.quizStart != null &&
            !p.quizBoard &&
            b.action === "answer" &&
            (r.family?.quiz ?? festivalFilms)[i][1].includes(b.answer)
          ) {
            p.credit = b.answer === (r.family?.quiz ?? festivalFilms)[i][2];
            p.complete = true;
          }
        }
      }
      if (
        scene === 4 &&
        !discussion &&
        !p.complete &&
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
    scene < 19 &&
    (list.every((a) => a.complete) || (r.rehearsal && p?.complete))
  )
    next(r, time);
  if (scene === 8 && f.scene === 8 && !r.paused) scan(r, p, time);
  const current = f.scene;
  const active =
    p &&
    assigned(current) &&
    (current < 4 || stations[current]) &&
    !p.complete &&
    !p.task;
  const quiz = p && current === 2 && p.quizStart != null && !p.complete;
  const task = taskView(p, i, current, time, r.family, bonus(f));
  if (task && p.ticket) {
    if (p.punched === current) task.bonus = "used";
    else if (acceptsTicket(p, f)) task.bonus = "ready";
  }
  let radio = null;
  if (i >= 0 && f.channels) {
    const shift = current === 5 ? 1 : list.length - 1;
    const dest = (i + shift) % list.length;
    const source = (i + list.length - shift) % list.length;
    radio = {
      to: list[dest].name,
      from: list[source].name,
      values: f.channels[dest].target,
    };
    if (task?.board) {
      const wait = Math.max(0, Math.ceil(20 - (time - p.task.start) / 1000));
      if (!r.rehearsal && wait) {
        task.board = {
          kind: task.board.kind,
          cells: task.board.cells,
          blind: true,
        };
        radio.wait = wait;
      } else radio.backup = !r.rehearsal;
    }
  }
  return {
    admin,
    me: i,
    phase: "play",
    paused: r.paused,
    players: list.map(({ name, x, y, last, complete, task, quizStart }) => ({
      ...(admin && r.paused && !voting(f) && !f.epilogue
        ? {
            progress: complete
              ? "done"
              : task || (current === 2 && quizStart != null)
                ? "active"
                : "pending",
          }
        : {}),
      name,
      x,
      y,
      online: isOnline(now, last),
    })),
    story: {
      scene: current,
      extended: !!bonus(f),
      draftId:
        task?.board || (quiz && p.quizBoard)
          ? f.runId + "-" + current
          : undefined,
      remaining:
        current === 19
          ? f.winner == null
            ? Math.max(0, Math.ceil(20 - (time - f.started) / 1000))
            : 0
          : Math.ceil(limit(f) - (time - f.started) / 1000),
      count: list.filter((a) => a.complete).length,
      unsealed: !!f.unsealed,
      vault:
        current === 8
          ? {
              ...watch(f, p, time),
              pad: p?.pad,
              operators: f.operators ?? [null, null],
              lights: f.lights ?? [false, false],
              latched: f.latched,
              seconds:
                f.charging == null
                  ? null
                  : Math.ceil((3000 - time + f.charging) / 1000),
            }
          : null,
      errand: !!p?.errand,
      talking: !!p?.talking,
      parcel: current <= 3 ? p?.parcel : undefined,
      delivered: current <= 3 || current === 10 ? p?.delivered : undefined,
      hasReel: current === 12 && p?.found === frames.length,
      link: channel(r, i, time),
      relayed: !!f.relayed,
      printShared: !!f.printShared,
      bag: pack(p, current, f),
      film:
        p && current <= 3
          ? {
              index: nextFrame(p),
              found: p.found ?? 0,
              tour: !!p.tour,
              card: !!p.frameCard,
            }
          : null,
      destination: active && !p.frameCard ? destination(current) : null,
      complete: p?.complete,
      testPassed:
        p && current >= 2 && (current > 2 || p.complete) ? !!p.credit : null,
      team: current >= 2 ? p?.team : null,
      ability: abilityView(p, i, current),
      offline: current === 11 && f.offlineUntil > time,
      blackout:
        current === 11 &&
        !!p &&
        !p.blackout &&
        !p.task &&
        !p.complete &&
        p.jobs?.[11] != null &&
        !(f.offlineUntil > time) &&
        inReach(p, feed, current),
      role: p ? roles[i] : null,
      goal:
        p && !p.complete && goalScenes[i].includes(current)
          ? goals[i][goalScenes[i].indexOf(current)]
          : null,
      dialogue: f.epilogue ? null : dialogue(f, p),
      recording: current === 4 && !!p && !p.metMira,
      epilogue: f.epilogue ? epilogue(f, p) : null,
      backup: current === 18 ? f.backup : undefined,
      paired: !!f.paired,
      coupling:
        current === 11 && !r.rehearsal
          ? {
              paired: !!f.paired,
              seconds: Math.max(
                0,
                Math.ceil(((f.pulse?.until ?? time) - time) / 1000),
              ),
              name: f.pulse && list[f.pulse.player].name,
            }
          : null,
      servicesHeld: current >= 12 ? f.servicesHeld : undefined,
      modules: [14, 18].includes(current) ? f.modules : undefined,
      listening: current === 3 && !!p?.miraUntil,
      memory:
        p && (current >= 4 || (current === 3 && (p.complete || p.miraUntil)))
          ? memories[i]
          : null,
      quiz: quiz
        ? {
            board: p.quizBoard,
            prompt: (r.family?.quiz ?? festivalFilms)[i][0],
            options: (r.family?.quiz ?? festivalFilms)[i][1],
            seconds: Math.ceil(30 + bonus(f) - (time - p.quizStart) / 1000),
          }
        : null,
      independent: current >= 5 ? f.independent : null,
      canMove:
        !!p &&
        !p.frameCard &&
        !p.talking &&
        !p.miraUntil &&
        assigned(current) &&
        (current < 4 || !!stations[current]) &&
        !p.task &&
        !quiz,
      task,
      radio,
      success: p?.investigations?.[current],
      previousSuccess: [6, 8, 9, 12, 14, 18].includes(current)
        ? p?.investigations?.[current - 1]
        : undefined,
      faction: p?.factionChoice,
      verified: f.verified,
      fool: f.fool,
      publish: f.publish,
      reason: f.reason,
      discussion: debate(r, time),
      huddle: !!f.huddle,
      rescueZone: admin && (current <= 3 || !!stations[current]),
      rescued: admin ? f.rescued : undefined,
      job: p?.jobs?.[current],
      network: f.network,
      runoff: f.runoff,
      results:
        current === 19
          ? {
              rows: f.rows,
              winner: f.winner,
              lot: f.lot,
              ending: f.ending,
              temporary: f.temporary,
              publicStory: f.publicStory,
              truth: f.truth,
              stability: f.stability,
              autonomy: f.autonomy,
              round: f.round,
              contenders: f.winner == null ? f.contenders : undefined,
              answered:
                f.winner == null &&
                f.contenders.includes(i) &&
                f.answers[i] != null,
              question:
                f.winner == null &&
                f.contenders.includes(i) &&
                f.answers[i] == null
                  ? (f.duels ?? questions)[f.round].slice(0, 2)
                  : null,
            }
          : null,
    },
  };
}
