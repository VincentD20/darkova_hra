"use client";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { colors } from "./game";
import City from "./city";

import MapView, { Avatar } from "./studio";
import { Tasks, Final, Missing } from "./tasks";
export default function GameScreen({ demo = false }) {
  const storage = demo ? "rehearsal" : "game";
  const actor = useRef(0);

  const [s, set] = useState(null),
    [error, fail] = useState(""),
    [code, C] = useState(""),
    [name, N] = useState("");
  const session = useRef(null),
    dir = useRef([0, 0]),
    busy = useRef(false);
  async function send(action, extra = {}) {
    if (busy.current) {
      if (!["sync", "move"].includes(action))
        setTimeout(() => send(action, extra), 60);
      return;
    }
    busy.current = true;
    try {
      const [x, y] = dir.current;
      const res = await fetch("/api", {
        method: "POST",
        body: JSON.stringify({
          ...session.current,
          actor: actor.current,
          action,
          x,
          y,
          ...extra,
        }),
        signal: AbortSignal.timeout(4500),
      });
      const data = await res.json();
      if (data.error) {
        if (action === "sync" || action === "move") {
          session.current = null;
          sessionStorage.removeItem(storage);
          set(null);
        }
        fail(data.error);
        return;
      }
      session.current = { code: data.code, token: data.token };
      sessionStorage.setItem(storage, JSON.stringify(session.current));
      set(data);
      fail("");
    } catch {
      fail("Spojení přerušeno. Zkouším to znovu.");
    } finally {
      busy.current = false;
    }
  }
  useEffect(() => {
    const query = new URLSearchParams(location.search).get("room");
    C(query || "");
    const saved = JSON.parse(sessionStorage.getItem(storage));
    if (saved && (!query || saved.code === query)) {
      session.current = saved;
      send("sync");
    }
    const keys = new Set();
    function key(e) {
      if (e.type === "keydown") keys.add(e.code);
      else keys.delete(e.code);
      const has = (a, b) => Number(keys.has(a) || keys.has(b));
      dir.current = [
        has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft"),
        has("KeyS", "ArrowDown") - has("KeyW", "ArrowUp"),
      ];
    }
    function stop() {
      keys.clear();
      dir.current = [0, 0];
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", stop);
    let ticks = 0;
    const timer = setInterval(() => {
      if (!session.current) return;
      if (dir.current.some(Boolean)) send("move");
      else if (++ticks % 3 === 0) send("sync");
    }, 100);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", stop);
    };
  }, []);
  function stick(e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - b.left - 65,
      y = e.clientY - b.top - 65;
    const k = Math.max(1, Math.hypot(x, y) / 40);
    dir.current = Math.hypot(x, y) < 8 ? [0, 0] : [x, y];
    e.currentTarget.style.setProperty(
      "--pos",
      "translate(" + x / k + "px," + y / k + "px)",
    );
  }
  const me = s?.players[s.me];
  const action = (a, label, disabled = false) => (
    <button disabled={disabled} onClick={() => send(a)}>
      {label}
    </button>
  );
  return (
    <main>
      <City />
      <header>
        <span>
          <b>◈</b> METROPOLIS
        </span>
        {s ? (
          <button
            className="exit"
            onClick={() => {
              sessionStorage.removeItem(storage);
              location.href = "/";
            }}
          >
            {demo ? "Zavřít zkoušku" : "Odpojit"}
          </button>
        ) : (
          <small>● &nbsp; ŽIVÉ VYSÍLÁNÍ</small>
        )}
      </header>
      {!s ? (
        <section className="welcome">
          <article>
            <small>01 &nbsp; ━━━ &nbsp; THE PERFECT WORLD</small>
            <h1>
              THE WORLD
              <br />
              BEYOND <em>THE LIE</em>
            </h1>
          </article>
          {demo ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send("demo");
              }}
            >
              <small>KONTROLNÍ REŽIM</small>
              <h2>Zkouška pro jednoho</h2>
              <p>
                Ovládáš čtyři postavy i TV. Ostatní hlasy se doplní automaticky.
                Tvoje zkouška je oddělená od běžných her.
              </p>
              <button>Spustit zkoušku</button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send("join", { code, name });
              }}
            >
              <small>VSTUP DO HRY</small>
              <h2>Připojit se</h2>
              <label>
                Kód místnosti
                <input
                  inputMode="numeric"
                  required
                  pattern="[0-9]{6}"
                  maxLength="6"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => C(e.target.value)}
                />
              </label>
              <label>
                Jméno hráče
                <input
                  required
                  maxLength="16"
                  placeholder="Tvoje přezdívka"
                  value={name}
                  onChange={(e) => N(e.target.value)}
                />
              </label>
              <button>Vstoupit do hry　→</button>
              <p>nebo</p>
              <button
                type="button"
                className="outline"
                onClick={() => send("create")}
              >
                ▣　Vytvořit místnost na TV
              </button>
              <a href="/zkouska">Vyzkoušet bez dalších hráčů →</a>
            </form>
          )}
        </section>
      ) : (
        <section
          className={
            s.admin && s.phase === "play" ? "panel broadcast" : "panel"
          }
        >
          {demo && (
            <nav>
              <small>ZKOUŠKA</small>
              {["TV", ...s.players.map((p) => p.name)].map((name, i) => (
                <button
                  key={name}
                  className={s.me === i - 1 ? "" : "outline"}
                  onClick={() => {
                    actor.current = i - 1;
                    send("switch");
                  }}
                >
                  {name}
                </button>
              ))}
              <button
                className="outline"
                onClick={() => {
                  actor.current = 0;
                  send("restart");
                }}
              >
                Od začátku
              </button>
              {me && s.phase === "play" && (
                <div>
                  {["Archiv", "Vysílač", "Laboratoř"].map((t, i) => (
                    <button
                      className="outline"
                      key={t}
                      onClick={() =>
                        send("warp", { destination: [620, 840, 1080][i] })
                      }
                    >
                      ↗ {t}
                    </button>
                  ))}
                </div>
              )}
            </nav>
          )}
          <small style={{ color: colors[s.me] }}>
            {s.admin ? "TV / HOSTITEL" : me.name}{" "}
            {s.mission && " · " + s.mission.team} {!demo && " · KÓD " + s.code}
          </small>
          {s.phase === "lobby" ? (
            <>
              <h2>Místnost {s.code}</h2>
              {s.admin && (
                <QRCodeSVG
                  value={location.origin + "/?room=" + s.code}
                  marginSize={3}
                />
              )}
              <p>Hráči {s.players.length} / 6　 ·　 Minimum 4</p>
              <div className="roster">
                {s.players.map((a, i) => (
                  <div key={i} style={{ color: colors[i] }}>
                    <svg viewBox="-20 -23 40 42">
                      <Avatar i={i} />
                    </svg>
                    <strong>{a.name}</strong>
                    <small>
                      {!a.online ? "OFFLINE" : s.me === i ? "TY" : "ONLINE"}
                    </small>
                  </div>
                ))}
              </div>
              {s.admin ? (
                action("start", "Zahájit přenos", s.players.length < 4)
              ) : (
                <p>Čekej na zahájení přenosu.</p>
              )}
            </>
          ) : (
            <>
              {s.clue && <p>Vzpomínka · {s.clue}</p>}
              {s.phase === "play" && (
                <>
                  <h3>
                    {s.paused
                      ? "Vysílání pozastaveno"
                      : s.done
                        ? "Vyřešte oba signály vpravo · Vysílač a laboratoř"
                        : "Režisérka: „Pomozte mi. Obnovte záznam v archivu.“"}
                  </h3>
                  <MapView s={s} />
                  {s.done && (
                    <p>
                      Vysílač {s.progress[0]}/{s.players.length}　 Laboratoř{" "}
                      {s.progress[1]}/{s.players.length}
                    </p>
                  )}
                  {me && !s.paused && (
                    <>
                      <div className="controls">
                        <div
                          className="stick"
                          onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            stick(e);
                          }}
                          onPointerMove={stick}
                          onLostPointerCapture={(e) => {
                            dir.current = [0, 0];
                            e.currentTarget.style.removeProperty("--pos");
                          }}
                        />
                        <div>
                          <small>
                            {me.x < 242
                              ? "REŽIE"
                              : me.x < 478
                                ? "STUDIO"
                                : me.x < 720
                                  ? "ARCHIV"
                                  : me.x < 960
                                    ? "VYSÍLAČ"
                                    : "LABORATOŘ"}
                          </small>
                          {!s.done &&
                            (Math.hypot(me.x - 620, me.y - 180) < 48 ? (
                              action("scan", "Obnovit záznam")
                            ) : (
                              <p>
                                Archiv ·{" "}
                                {Math.round(
                                  Math.hypot(me.x - 620, me.y - 180) / 10,
                                )}{" "}
                                m
                              </p>
                            ))}
                          <small className="keys">WASD / ŠIPKY</small>
                        </div>
                      </div>
                      {s.done && <Tasks key={s.me} s={s} send={send} />}
                    </>
                  )}
                  {s.admin && (
                    <div>
                      {action("pause", s.paused ? "Pokračovat" : "Pozastavit")}
                      {s.done &&
                        action(
                          "finish",
                          "Uzavřít kapitolu",
                          s.paused || s.progress.includes(0),
                        )}
                      {action("meeting", "Svolat hlasování", s.paused)}
                    </div>
                  )}
                </>
              )}
              {s.phase === "final" && <Final s={s} />}
              {(s.phase === "vote" || s.phase === "result") && (
                <>
                  {s.done && <Missing />}
                  <small>
                    {s.done
                      ? "ERROR　 Režisérka zmizela. Kamera 07 zachytila její tvář, ale městský registr tvrdí, že nikdy neexistovala."
                      : "Porada ve studiu"}
                  </small>
                  <h2>
                    {s.done && s.published == null
                      ? "Zveřejníme záznam?"
                      : s.phase === "result" && s.done
                        ? "Rozhodnutí studia"
                        : "Budeme pokračovat v pátrání?"}
                  </h2>
                  <p>
                    Hlasovalo {s.players.filter((a) => a.voted).length} /{" "}
                    {s.players.length}
                  </p>
                  {s.phase === "vote" ? (
                    s.admin ? (
                      action("close", "Uzavřít hlasování")
                    ) : me.voted ? (
                      "Hlas uložen"
                    ) : (
                      [true, false].map((v) => (
                        <button
                          key={String(v)}
                          onClick={() => send("vote", { vote: v })}
                        >
                          {v ? "Ano" : "Ne"}
                        </button>
                      ))
                    )
                  ) : (
                    <>
                      <h3>
                        Ano {s.yes}　 Ne{" "}
                        {s.players.filter((a) => a.voted).length - s.yes}
                      </h3>
                      {s.done && (
                        <p>
                          {s.published
                            ? "Záznam je veřejný."
                            : "Záznam zůstává skrytý."}
                        </p>
                      )}
                      {(s.admin || demo) && (
                        <button
                          onClick={() => {
                            if (demo) actor.current = -1;
                            send("resume");
                          }}
                        >
                          Pokračovat ve studiu
                        </button>
                      )}
                    </>
                  )}
                </>
              )}
              {s.admin && !demo && (
                <button
                  className="exit"
                  onClick={() =>
                    confirm("Odpojit všechny hráče a obnovit lobby?") &&
                    send("reset")
                  }
                >
                  Reset hry
                </button>
              )}
            </>
          )}
        </section>
      )}
      {error && <aside role="alert">{error}</aside>}
      <footer>
        METROPOLIS　 /　 STUDIO 01 <span>4–6 HRÁČŮ</span>
      </footer>
    </main>
  );
}
