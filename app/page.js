"use client";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { colors, walls } from "./game";
import City from "./city";

function MapView({ s }) {
  return (
    <svg viewBox="0 0 720 360" className="map">
      <defs>
        <pattern
          id="tiles"
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <rect width="24" height="24" fill="#182739" stroke="#233447" />
        </pattern>
      </defs>
      <rect width="720" height="360" fill="url(#tiles)" />
      {walls.map(([x, y, width, height], i) => (
        <rect
          key={i}
          {...{ x, y, width, height }}
          fill="#070e1c"
          stroke="#6590a4"
          rx="4"
        />
      ))}
      {["REŽIE", "STUDIO", "ARCHIV"].map((t, i) => (
        <text key={t} x={120 + i * 240} y="32" fill="#90afbf" letterSpacing="4">
          {t}
        </text>
      ))}
      <circle
        cx="620"
        cy="180"
        r="45"
        fill="#ffb36b22"
        stroke="#ffbd79"
        strokeDasharray="5 6"
      />
      <text x="620" y="185" fill="#ffbd79">
        {s.done ? "✓" : "ERROR"}
      </text>
      {s.players.map(({ x, y, name, online }, i) => (
        <g
          key={i}
          transform={"translate(" + x + " " + y + ")"}
          opacity={online ? 1 : 0.4}
        >
          <circle
            r="13"
            fill={colors[i]}
            stroke={s.me === i ? "white" : "#081522"}
            strokeWidth="3"
          />
          <path d="M-8 0L0 -6L8 0L0 5Z" fill="#111a30" />
          <text y={y < 35 ? 29 : -17} fill="white" fontSize="12">
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}
export default function Home() {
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
        body: JSON.stringify({ ...session.current, action, x, y, ...extra }),
        signal: AbortSignal.timeout(4500),
      });
      const data = await res.json();
      if (data.error) {
        if (action === "sync" || action === "move") {
          session.current = null;
          sessionStorage.removeItem("game");
          set(null);
        }
        fail(data.error);
        return;
      }
      session.current = { code: data.code, token: data.token };
      sessionStorage.setItem("game", JSON.stringify(session.current));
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
    const saved = JSON.parse(sessionStorage.getItem("game"));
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
              sessionStorage.removeItem("game");
              location.href = "/";
            }}
          >
            Odpojit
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
          </form>
        </section>
      ) : (
        <section className="panel">
          <small>
            {s.admin ? "TV / HOSTITEL" : me.name}　 •　 KÓD {s.code}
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
              {s.players.map((a, i) => (
                <strong key={i} style={{ color: colors[i] }}>
                  ● {a.name} {a.online ? "" : "(offline)"}　
                </strong>
              ))}
              {s.admin ? (
                action("start", "Zahájit přenos", s.players.length < 4)
              ) : (
                <p>Čekej na zahájení přenosu.</p>
              )}
            </>
          ) : (
            <>
              {s.clue && <p>Jen pro tebe · {s.clue}</p>}
              {s.phase === "play" && (
                <>
                  <h3>
                    {s.paused
                      ? "Vysílání pozastaveno"
                      : s.done
                        ? "Záznam obnoven. Proberte své vzpomínky."
                        : "Dojdi do archivu a prověř signál ERROR."}
                  </h3>
                  <MapView s={s} />
                  {me && !s.paused && (
                    <>
                      {!s.done &&
                        Math.hypot(me.x - 620, me.y - 180) < 48 &&
                        action("scan", "Obnovit záznam")}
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
                      <small>JOYSTICK / WASD / ŠIPKY</small>
                    </>
                  )}
                  {s.admin && (
                    <div>
                      {action("pause", s.paused ? "Pokračovat" : "Pozastavit")}
                      {action("meeting", "Svolat hlasování", s.paused)}
                    </div>
                  )}
                </>
              )}
              {s.phase !== "play" && (
                <>
                  <small>
                    {s.done
                      ? "ERROR　 Kamera 07 zachytila osobu, která v registru neexistuje."
                      : "Porada ve studiu"}
                  </small>
                  <h2>Zveřejníme záznam?</h2>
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
                      {s.admin && action("resume", "Zpět do studia")}
                    </>
                  )}
                </>
              )}
              {s.admin && (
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
