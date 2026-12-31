import { playTimeoutMs, refreshDelay } from "./connection.js";
import { useEffect, useRef, useState } from "react";
import { move } from "./game";
import { walker, access, walkingRoute, inReach } from "./plan";
import { integrate, backlogMs, speed } from "./motion";
import { newToken, rehearsal, preview } from "./api/rehearsal";

function boardState(q) {
  if (q?.lights?.lamps) return q.lights.lamps.join("/");
  if (q?.album?.pieces) return JSON.stringify(q.album.pieces);
  if (q?.album?.found!==undefined) return q.album.found;
  if (q?.album?.totals) return q.album.totals.join("/");
  const c=q?.council;
  if (!c) return q?.valley?.versions?.join("/");
  if (c.argument) return c.argument.join("");
  if (c.opened) return c.opened.join("")+"/"+(c.called??"");
  if (c.tiles) return c.tiles.map(tile=>tile.version).join("/")+"/"+(c.cut??"");
}
function forgetSession(key) {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}
function movable(view) {
  return (
    (view?.phase === "play" || view?.field?.active) &&
    !view.paused &&
    view.me >= 0 &&
    (!view.story || view.story.canMove)
  );
}
function predict(view, inputs) {
  if (!inputs.length || !movable(view)) return view;
  const players = view.players.slice();
  const me = (players[view.me] = { ...players[view.me] });
  for (const input of inputs)
    integrate(
      me,
      input,
      !!(view.story || view.field),
      view.field ? walker(view.field.zone??9) : view.story ? walker(view.story.scene) : move,
    );
  return { ...view, players };
}

export function useControls({ storage, tv, demo, prologue, actor }) {
  const solo=storage==="odrazSolo" || storage==="shoreSolo";
  const [s, set] = useState(null),
    [error, fail] = useState("");
  const state = useRef({ inputs: [], busy: false, queue: [], pendingMs: 0 });
  const [following, follow] = useState(false);
  const [posting, setPosting] = useState(false);
  function cancel() {
    state.current.path = null;
    state.current.destination = null;
    follow(false);
  }
  function navigate(destination) {
    const g = state.current;
    if (g.path && !g.view?.field) return cancel();
    const view = g.view;
    if (view.field) {
      if (!destination || destination===g.destination) return cancel();
      g.destination=destination;
    }
    const path = walkingRoute(
      view.players[view.me],
      view.field ? g.destination : view.story.destination,
      view.field ? view.field.zone??true : access(view.story.scene),
    );
    if (path.length) {
      g.path = path;
      follow(true);
    }
  }
  const dir = useRef([0, 0]);
  const localKey = storage + ":local";
  // A single short tap can start and end between animation frames.
  const tap = useRef(null);
  function save() {
    const g = state.current;
    if (g.local) {
      const snapshot = JSON.stringify({
        room: g.local,
        actor: actor.current,
        savedAt: Date.now(),
      });
      try {
        sessionStorage.setItem(localKey, snapshot);
      } catch {
        g.noTabSave = true;
      }
      if (prologue)
        try {
          localStorage.setItem(localKey, snapshot);
        } catch {
          g.temporary = true;
        }
    }
  }
  function render(view) {
    state.current.view = view;
    set(view);
  }
  async function send(action, extra = {}) {
    const g = state.current;
    if (
      ["film", "switch", "travel", "restart", "interact", "ability"].includes(
        action,
      )
    )
      cancel();
    if (action === "shore") setPosting(true);
    const background = action === "sync" || action === "move";
    if (g.busy) {
      // Repeating a toggle or creating another room before the first reply is unsafe.
      if (
        g.inFlight === action &&
        [
          "create",
          "join",
          "recover",
          "start",
          "shore",
          "sail",
          "pause",
          "ready",
          "advance",
          "rematch",
          "reset",
          "extra",
          "claim",
          "submit",
        ].includes(action)
      )
        return;
      if (!background && !g.queue.some((item) => item.action === action)) {
        g.queue.push({ action, extra, scene: g.session?.scene });
        // Only a read-only refresh can yield. Never cancel a move or write.
        g.poll?.abort();
      }
      return;
    }
    g.busy = true;
    g.inFlight = action;
    const inputs = g.inputs;
    g.inputs = [];
    g.pendingMs = 0;
    const request = {
      ...g.session,
      actor: actor.current,
      story: prologue,
      action,
      street: g.view?.field ? g.view.shore.step : undefined,
      inputs,
      ...extra,
    };
    const poll=action==="sync" && !inputs.length && !g.local &&
      (g.view?.phase==="shore" || g.view?.phase==="lobby") ? new AbortController() : null;
    g.poll=poll;
    if (poll && g.viewTag) request.known=g.viewTag;
    let serverIssue = "", nextTag;
    try {
      let data;
      if (demo && prologue && action === "resumeSolo") {
        const local = JSON.parse(localStorage.getItem(localKey));
        if (!local?.room?.rehearsal || !Array.isArray(local.room.players))
          throw Error();
        g.local = local.room;
        g.clock = local.savedAt;
        actor.current = local.actor;
        request.actor = local.actor;
        request.action = "sync";
        request.scene = g.local.festival?.scene;
      }
      if (demo && (g.local || action === "demo" || action === "restart")) {
        if (!g.local && action === "restart") {
          g.local = rehearsal(newToken(), prologue);
          forgetSession(storage);
        }
        if (action === "demo") g.local = rehearsal(newToken(), prologue);
        if (prologue) {
          const now = Date.now(),
            f = g.local.festival;
          const lost = Math.max(0, now - (g.clock ?? now) - 1000);
          if (f && lost && !g.local.paused) {
            f.started += lost;
            if (f.offlineUntil) f.offlineUntil += lost;
            for (const player of g.local.players) {
              if (player.task) player.task.start += lost;
              if (player.quizStart != null) player.quizStart += lost;
            }
          }
          g.clock = now;
        }
        data = preview(g.local, { ...request, token: g.local.host });
        if (!background || performance.now() - (g.saved ?? 0) > 600) {
          save();
          g.saved = performance.now();
        }
      } else {
        if (action === "join") request.joinKey = newToken();
        if (action === "shore") request.id = newToken().slice(0, 24);
        const body = JSON.stringify(request);
        const transmit = async () => {
          const timeout = poll ? setTimeout(()=>poll.abort(),10000) : undefined;
          let res;
          try {
            res = await fetch("/api", {
              method: "POST", body,
              signal: poll?.signal ?? AbortSignal.timeout(
                g.view?.phase === "play" ? playTimeoutMs : 10000,
              ),
            });
            if (res.status >= 500 || res.status === 429) {
              serverIssue = res.status === 429
                ? "Server je vytížený." : "Server je dočasně nedostupný.";
              throw Error();
            }
            if (res.status===204 && request.known) return null;
            nextTag=res.headers.get("X-Room-View");
            return await res.json();
          } finally {
            clearTimeout(timeout);
          }
        };
        try {
          data = await transmit();
        } catch (error) {
          // Both retries carry the original deduplication key.
          if (action !== "join" && action !== "shore") throw error;
          fail("Čekám na potvrzení. Zkouším připojení znovu…");
          await new Promise((resolve) =>
            setTimeout(resolve, 700 + Math.random() * 400),
          );
          serverIssue = "";
          data = await transmit();
        }
      }
      g.failures = 0;
      g.retryAt = 0;
      if (data===null && request.known) {
        g.unchanged=Math.min(3,(g.unchanged??0)+1);
        g.refreshAt=performance.now()+refreshDelay(g.view,g.unchanged);
        fail(g.shoreError?.text || "");
        return;
      }
      if (data.error) {
        if (
          background &&
          [
            "Připoj se znovu.",
            "Místnost nenalezena.",
            "Soukromá zkouška.",
          ].includes(data.error)
        ) {
          g.session = null;
          if (solo) { try { localStorage.removeItem(storage); } catch {} }
          else forgetSession(storage);
          render(null);
        }
        if (action === "shore") {
          g.shoreError = {
            text:data.error, revision:extra.revision, teamVersion:extra.teamVersion,
            board:boardState(g.view?.shore),
          };
        }
        fail(data.error);
        return;
      }
      if (data.solo) actor.current=data.me;
      if (data.left) {
        g.session = null;
        g.queue = [];
        disconnect();
        return;
      }
      const session = {
        code: data.code,
        token: data.token,
        scene: data.story?.scene,
        actor: data.solo ? data.me : undefined,
      };
      if (
        !g.local &&
        (!g.session ||
          g.session.token !== session.token ||
          g.session.scene !== session.scene || g.session.actor !== session.actor)
      )
        try {
          (solo ? localStorage : sessionStorage).setItem(storage, JSON.stringify(session));
        } catch {
          g.noTabSave = true;
        }
      if (
        !movable(data) ||
        data.story?.scene !== g.session?.scene ||
        (data.field && data.shore.step !== g.view?.shore?.step || data.field?.zone !== g.view?.field?.zone || data.field?.sites[0]?.name !== g.view?.field?.sites[0]?.name) ||
        data.me !== g.view?.me
      ) {
        g.inputs = [];
        g.pendingMs = 0;
        if (movable(g.view)) g.stopInput?.();
        if (g.path) cancel();
      }
      if (data.story)
        data.story.saveLabel = g.local
          ? g.temporary || !prologue
            ? g.noTabSave
              ? "Bez trvalého uložení"
              : "Uloženo v kartě"
            : "Uloženo v prohlížeči"
          : "Uloženo na serveru";
      g.session = session;
      // Stagger lobby polling after each response, including user actions.
      // Keep input batches independent from idle refreshes during play.
      g.unchanged=0;
      g.viewTag=nextTag;
      g.refreshAt=g.local?0:performance.now()+refreshDelay(data,0);
      if (!g.local && g.noTabSave) data.noTabSave = true;
      // Reading a story can take minutes. Keep checking presence and errors,
      // but leave the current page alone on an identical room snapshot.
      if (!background || !data.shore || JSON.stringify(data)!==JSON.stringify(g.view)) {
        render(predict(data, g.inputs));
      }
      if (!background || g.shoreError?.revision !== data.shore?.revision ||
          g.shoreError?.teamVersion !== data.shore?.post?.teamVersion ||
          g.shoreError?.board !== boardState(data.shore) ||
          data.shore?.post?.open) delete g.shoreError;
      fail(g.shoreError?.text || "");
    } catch {
      if (poll?.signal.aborted && g.queue.length) return;
      if (!g.local && g.session) {
        g.failures = (g.failures ?? 0) + 1;
        g.retryAt =
          performance.now() +
          Math.min(4500, 450 * 2 ** Math.min(4, g.failures - 1)) +
          Math.random() * 350;
        if (background) {
          const reason =
            serverIssue ||
            (navigator.onLine === false
              ? "Zařízení je offline."
              : "Odezva hry se zpozdila.");
          fail(reason + " Zkouším spojení znovu…");
          return;
        }
      }
      fail(
        action === "resumeSolo"
          ? "Uloženou zkoušku nelze načíst. Můžeš spustit novou."
          : g.local
            ? "Akce není dostupná."
            : !g.session
              ? serverIssue ||
                "Server neodpověděl. Zkontroluj připojení a zkus to znovu."
              : "Potvrzení nedorazilo. Po obnovení spojení zkontroluj, zda se akce uložila.",
      );
    } finally {
      if (action === "shore") setPosting(false);
      g.poll = null;
      g.busy = false;
      g.inFlight = null;
      const next = g.queue.shift();
      if (next && next.scene === g.session?.scene)
        send(next.action, next.extra);
      else if (next) g.queue = [];
    }
  }
  useEffect(() => {
    const g = state.current;
    const query = new URLSearchParams(location.search).get("room");
    function readStored(key) {
      try {
        return JSON.parse((solo ? localStorage : sessionStorage).getItem(key));
      } catch {
        return null;
      }
    }
    let saved = readStored(storage);
    if (tv) {
      const match = location.hash.match(/^#([0-9]{6})-([a-f0-9]{48})$/);
      if (match) saved = { code: match[1], token: match[2] };
      if (!saved) fail("Otevři TV z lobby hostitele.");
    }
    const local = demo && readStored(localKey);
    if (local?.room?.rehearsal && Array.isArray(local.room.players)) {
      g.local = local.room;
      g.clock = local.savedAt ?? local.room.players[0]?.last;
      actor.current = local.actor;
      g.session = { scene: g.local.festival?.scene };
      send("sync");
    } else if (
      saved &&
      /^\d{6}$/.test(saved.code) &&
      /^[a-f0-9]{48}$/.test(saved.token) &&
      (!query || saved.code === query)
    ) {
      if (solo) actor.current=saved.actor??0;
      g.session = saved;
      send("sync");
    }
    const keys = new Set();
    function key(e) {
      if (
        e.type === "keydown" &&
        (e.repeat || document.querySelector(".festival .filmAlbum, .shore dialog[open]"))
      )
        return;
      if (
        e.type === "keydown" &&
        (e.ctrlKey ||
          e.altKey ||
          e.metaKey ||
          e.target.closest?.("input,textarea,select,[contenteditable=true]"))
      )
        return;
      if (e.type === "keydown" && e.code === "KeyE" && !e.repeat)
        document.querySelector(".interact")?.click();

      if (e.type === "keydown") keys.add(e.code);
      else keys.delete(e.code);
      const has = (a, b) => Number(keys.has(a) || keys.has(b));
      dir.current = [
        has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft"),
        has("KeyS", "ArrowDown") - has("KeyW", "ArrowUp"),
      ];
      if (e.type === "keydown" && movable(g.view) && dir.current.some(Boolean))
        tap.current = dir.current;
    }
    g.stopInput = () => {
      keys.clear();
      tap.current = null;
      dir.current = [0, 0];
      document.querySelector(".stick")?.style.removeProperty("--pos");
    };
    function stop() {
      cancel();
      g.stopInput();
      save();
    }
    let frame,
      last = performance.now(),
      sent = 0;
    function tick(now) {
      frame = requestAnimationFrame(tick);
      let dt = Math.min(80, now - last);
      last = now;
      if (!g.session || document.hidden) return;
      if (g.view?.field && (g.path || dir.current.some(Boolean)) && document.querySelector(".shore dialog[open]")) stop();
      let [x, y] = dir.current;
      if (!x && !y && tap.current) {
        [x, y] = tap.current;
        dt = Math.min(24, dt);
      }
      tap.current = null;
      if (g.path) {
        const me = g.view.players[g.view.me],
          d = g.view.field ? g.destination : g.view.story?.destination;
        if (x || y || !me || !d || inReach(me, d, g.view.field ? g.view.field.zone??9 : g.view.story.scene)) cancel();
        else {
          // Hit tile centers at bends rather than cutting through walls.
          while (
            g.path.length &&
            Math.hypot(me.x - g.path[0].x, me.y - g.path[0].y) < 1
          )
            g.path.shift();
          if (g.path.length) {
            x = g.path[0].x - me.x;
            y = g.path[0].y - me.y;
            dt = Math.min(dt, (Math.hypot(x, y) * 1000) / speed.festival);
          } else cancel();
        }
      }
      const length = Math.hypot(x, y);
      if (
        length &&
        !g.queue.length &&
        movable(g.view) &&
        dt > 0 &&
        g.pendingMs + dt <= backlogMs &&
        g.inputs.length < 160
      ) {
        const input = [x / length, y / length, dt];
        // Predict immediately in both modes. Reconcile in batches so solo play
        // does not rebuild every player's server snapshot on each frame.
        g.inputs.push(input);
        g.pendingMs += dt;
        render(predict(g.view, [input]));
      }
      if (
        !g.busy &&
        now >= (g.retryAt ?? 0) &&
        (g.inputs.length
          ? !length || now - sent >= (g.local ? 95 : g.view?.field ? (g.view.arc && !g.view.solo ? 300 : 225) : 120)
          : now >= (g.refreshAt ?? 0) &&
            now - sent >=
              (g.local
                ? 500
                : g.view?.paused
                  ? 850
                  : g.view?.field?.active ? 300 : g.view?.phase === "play"
                    ? 420
                    : 650))
      ) {
        sent = now;
        send(g.inputs.length ? "move" : "sync");
      }
    }
    frame = requestAnimationFrame(tick);
    // Browsers suspend animation frames in background tabs. Keep an
    // online lobby player visible when the host switches to the TV tab.
    const heartbeat = setInterval(() => {
      if (
        document.hidden &&
        g.session &&
        !g.local &&
        !g.busy &&
        performance.now() >= (g.retryAt ?? 0) &&
        g.view?.me >= 0
      )
        send("sync");
    }, 2400);
    function visibility() {
      if (document.hidden) stop();
      else if (g.session && !g.busy) send("sync");
    }
    window.addEventListener("online", visibility);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", stop);
    window.addEventListener("openpack", stop);
    window.addEventListener("pagehide", save);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(heartbeat);
      window.removeEventListener("online", visibility);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", stop);
      window.removeEventListener("openpack", stop);
      window.removeEventListener("pagehide", save);
    };
  }, []);
  function leave() {
    if (solo) { location.href="/"; return; }
    const view = state.current.view;
    if (!tv && !demo && view?.phase === "lobby" && view.me >= 0)
      return send("leaveLobby");
    if (
      !tv &&
      !demo &&
      view &&
      !confirm(
        view.admin
          ? "K obnovení ovládání budeš potřebovat osobní kód hostitele. Opravdu odejít?"
          : "K návratu budeš potřebovat osobní kód z čekárny. Opravdu odejít?",
      )
    )
      return;
    disconnect();
  }
  function disconnect() {
    state.current.local = null;
    forgetSession(storage);
    forgetSession(localKey);
    location.href = "/";
  }
  return { s, error, send, dir, leave, navigate, following, posting };
}
