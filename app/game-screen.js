"use client";
import { useControls } from "./controls";
import { useRef, useState } from "react";
import { Feedback, Entrance, Lobby, SymbolMark } from "./entrance";
import { colors } from "./game";
import { ViewTools, Radar, locationName } from "./hud";
import FestivalView from "./festival-view";
import City from "./city";
import Odraz from "./odraz-view";
import ShoreView from "./shore-view";

import MapView from "./studio";
import { Tasks, Final, Missing } from "./tasks";
export default function GameScreen({
  solo = false, archive = false,
  tv = false,
  demo = false,
  prologue = false,
}) {
  const [drawer, openDrawer] = useState(false);
  const storage = solo ? archive ? "shoreSolo" : "odrazSolo" : prologue
    ? "festivalDemo"
    : tv
      ? "tv"
      : demo
        ? "rehearsal"
        : "game";
  const actor = useRef(0);

  const { s, error, send, dir, leave, navigate, following, posting } = useControls({
    storage,
    tv,
    demo,
    prologue,
    actor,
  });
  if (s?.arc) return <Odraz movement={{stick,dir,navigate,following}} posting={posting} s={s} send={send} leave={leave} error={error} />;
  if (s?.shore) return <ShoreView movement={{stick,dir,navigate,following}} posting={posting} s={s} send={send} leave={leave} error={error} />;
  if (solo) return <main className="opening"><City/><div className="menu soloMenu">
    <small>{archive?"DRUHÝ BŘEH":"ODRAZ"}　/　2,5D</small>
    <h2>Zkouška pro jednoho</h2>
    <p>{archive?"Zkouška původní výpravy se čtyřmi přepínatelnými hráči.":"Vyber si jednu ze sedmi postav. Společné úkoly mají i řešení pro jednoho. Postup se ukládá zvlášť."}</p>
    <button onClick={()=>send("create",{solo:true,trip:archive?"campaign":"odraz",actor:0})}>Spustit zkoušku</button>
    {error && <p role="alert">{error}</p>}
    {!archive&&<a href="/solo/archiv">Archiv · Druhý břeh</a>}
    <a href="/">← Hlavní menu</a>
  </div></main>;
  function stick(e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2;
    const k = Math.max(1, Math.hypot(x, y) / 40);
    dir.current = Math.hypot(x, y) < 8 ? [0, 0] : [x, y];
    e.currentTarget.style.setProperty(
      "--pos",
      "translate(" + x / k + "px," + y / k + "px)",
    );
  }
  const me = s?.players[s.me];
  const action = (a, label, disabled = false) => (
    <button
      className={a === "scan" ? "interact" : undefined}
      disabled={disabled}
      onClick={() => send(a)}
    >
      {label}
    </button>
  );
  return (
    <main
      className={
        s?.phase === "play" ? "playing immersive" : s ? "playing" : "opening"
      }
    >
      <Feedback s={s} />
      {s?.phase !== "play" && <City />}
      <header>
        <span>
          <SymbolMark /> METROPOLIS
        </span>
        {s ? (
          <button
            className="exit"
            onClick={() => {
              leave();
            }}
          >
            {demo ? "Zavřít zkoušku" : "Odpojit"}
          </button>
        ) : (
          <small>● &nbsp; ŽIVÉ VYSÍLÁNÍ</small>
        )}
      </header>
      {!s ? (
        tv ? (
          <p>TV · Připojování…</p>
        ) : (
          <Entrance prologue={prologue} demo={demo} send={send} />
        )
      ) : s.story ? (
        <FestivalView
          navigate={navigate}
          following={following}
          s={s}
          send={send}
          demo={demo}
          stick={stick}
          dir={dir}
          actor={actor}
        />
      ) : (
        <section
          className={
            s.phase === "lobby"
              ? "panel waiting"
              : (s.admin || tv) && s.phase === "play"
                ? "panel broadcast"
                : "panel"
          }
        >
          {s.phase === "play" && (
            <>
              <ViewTools s={s} />
              {me && <Radar s={s} />}
              {demo && (
                <button
                  className="drawer"
                  aria-expanded={drawer}
                  onClick={() => openDrawer(!drawer)}
                >
                  Zkouška {drawer ? "−" : "+"}
                </button>
              )}
            </>
          )}
          {demo && (drawer || s.phase !== "play") && (
            <nav onClick={() => openDrawer(false)}>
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
          <small className="identity" style={{ color: colors[s.me] }}>
            {tv ? "VEŘEJNÝ PŘENOS" : s.admin ? "HOSTITEL" : me.name}{" "}
            {s.mission && " · " + s.mission.team}{" "}
            {!demo && s.phase !== "lobby" && " · KÓD " + s.code}
          </small>
          {s.phase === "lobby" ? (
            <Lobby s={s} send={send} error={error} />
          ) : (
            <>
              {s.phase !== "play" && s.clue && <p>Vzpomínka · {s.clue}</p>}
              {s.phase === "play" && (
                <>
                  <h3 className={s.paused ? "paused" : "objective"}>
                    {s.paused
                      ? "Vysílání pozastaveno"
                      : s.done
                        ? "Obnovte signály · Vysílač a laboratoř"
                        : "Obnovte záznam v archivu"}
                  </h3>
                  <MapView s={s} />
                  {s.done && (
                    <p className="progress">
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
                          <small>{locationName(me)}</small>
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
                      {s.done && (
                        <div className="missions">
                          <Tasks key={s.me} s={s} send={send} />
                        </div>
                      )}
                    </>
                  )}
                  {s.admin && (
                    <div className="directorTools">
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
                    tv ? (
                      "Probíhá hlasování"
                    ) : s.admin ? (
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
                  className="exit reset"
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
        METROPOLIS　 /　 STUDIO 01 <span>4–7 HRÁČŮ</span>
      </footer>
    </main>
  );
}
