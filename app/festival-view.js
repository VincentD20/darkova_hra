import { useEffect, useRef, useState } from "react";
import FestivalMap from "./festival-map";
import { ViewTools } from "./hud";
import { Missing } from "./tasks";
import City from "./city";

const titles = [
  "",
  "Všechno je tak, jak má být",
  "Harmony Live",
  "Obyčejná setkání",
  "ERROR · Záznam neexistuje",
  "The Hidden Truth",
];
const quotes = [
  "",
  "Vítejte v Metropolis. Kdysi jsme měli všechno kromě schopnosti žít spolu.",
  "„Dva týmy, jedna planeta, neomezené možnosti! Téměř.“",
  "Festival pokračuje. Někdo v davu tě žádá o pomoc.",
];
function Music({ scene, paused }) {
  const ref = useRef(null);
  const [on, set] = useState(false);
  useEffect(() => {
    if (!on || paused || scene === 4) return;
    const ctx = ref.current;
    let step = 0;
    function note() {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime;
      const tones =
        scene === 5
          ? [146.83, 220, 261.63, 329.63]
          : [261.63, 329.63, 392, 493.88, 440, 392, 329.63, 293.66];
      o.frequency.value = tones[step++ % tones.length];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.035, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(t + 1.7);
    }
    note();
    const timer = setInterval(note, scene === 2 ? 320 : 680);
    return () => clearInterval(timer);
  }, [on, scene, paused]);
  useEffect(
    () => () => {
      ref.current?.close();
    },
    [],
  );
  return (
    <button
      className="scoreMusic"
      onClick={() => {
        ref.current ??= new AudioContext();
        ref.current.resume();
        set(!on);
      }}
      aria-pressed={on}
    >
      {on ? "♫ Vypnout" : "♫ Hudba"}
    </button>
  );
}

export default function FestivalView({
  s,
  send,
  demo,
  actor,
  stick,
  dir,
  navigate,
  following,
}) {
  const [menu, show] = useState(false);
  const f = s.story,
    n = f.scene,
    me = s.players[s.me],
    d = f.destination;
  const near = d && Math.hypot(me.x - d.x, me.y - d.y) <= 64;
  const clock =
    Math.floor(f.remaining / 60) +
    ":" +
    String(f.remaining % 60).padStart(2, "0");
  return (
    <section className="panel festival">
      <FestivalMap s={s} />
      <ViewTools s={s} />
      <small className="identity">
        S0{Math.min(n, 4)} · {n < 5 ? clock : "KONEC I"}{" "}
        {f.team && " · " + f.team}
      </small>
      {demo && (
        <>
          <button className="drawer" onClick={() => show(!menu)}>
            Zkouška {menu ? "−" : "+"}
          </button>
          {menu && (
            <nav onClick={() => show(false)}>
              {["TV", ...s.players.map((p) => p.name)].map((a, i) => (
                <button
                  key={i}
                  onClick={() => {
                    actor.current = i - 1;
                    send("switch");
                  }}
                >
                  {a}
                </button>
              ))}
              <button
                onClick={() => {
                  actor.current = 0;
                  send("restart");
                }}
              >
                Od začátku
              </button>
            </nav>
          )}
        </>
      )}
      {(demo || !me) && <Music scene={n} paused={s.paused} />}
      {n <= 3 && (
        <>
          <h3 className="objective">
            {titles[n]}
            {!me && " · " + f.count + "/" + s.players.length}
          </h3>
          <div className="introShot" key={n}>
            {n === 1 && <City />}
            <div>
              <small>METROPOLIS　 /　 S0{n}</small>
              <h2>{titles[n]}</h2>
              <p>{quotes[n]}</p>
              {n === 3 && me && (
                <small>{f.testPassed ? "Test splněn" : "Test uzavřen"}</small>
              )}
            </div>
          </div>
        </>
      )}
      {n === 4 && (
        <div className="storyCard">
          <Missing />
          <small>ERROR　 /　 MIRA 417</small>
          <h2>Záznam neexistuje</h2>
          <p>Companion · „Možná jste si ji s někým spletli.“</p>
          {f.memory && <blockquote>Mira · „{f.memory}“</blockquote>}
          {me && (
            <p>Cizinec · Porovnejte vzpomínky. Sejdeme se v servisní chodbě.</p>
          )}
          <p>
            Hlasovalo {f.count} / {s.players.length}
          </p>
          {me && !f.complete && !s.paused && (
            <>
              <button onClick={() => send("ballot", { choice: 0 })}>
                Nahlásit AI
              </button>
              <button onClick={() => send("ballot", { choice: 1 })}>
                Pátrat samostatně
              </button>
            </>
          )}
        </div>
      )}
      {n === 5 && (
        <div className="storyCard">
          <small>FÁZE I　 /　 DOKONČENO</small>
          <h2>THE HIDDEN TRUTH</h2>
          <p>
            {f.independent
              ? "Cizinec otevřel utajenou trasu."
              : "Companion založil tiket a povolil servisní kontrolu."}{" "}
            Servisní zóna je otevřená.
          </p>
          {f.memory && <blockquote>Mira · „{f.memory}“</blockquote>}
          <p>Tady končí ukázka první fáze.</p>
          {demo && (
            <button
              onClick={() => {
                actor.current = 0;
                send("restart");
              }}
            >
              Hrát znovu
            </button>
          )}
        </div>
      )}
      {n <= 3 && !s.paused && me && (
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
              <small>{f.role}</small>
              {f.complete ? (
                <p>
                  Hotovo · {f.count}/{s.players.length}
                </p>
              ) : (
                <>
                  <p>
                    {n === 1
                      ? "Informační kiosek"
                      : n === 2
                        ? "Herní aréna"
                        : "Setkání s Mirou"}
                  </p>
                  {near ? (
                    <button
                      className="interact"
                      onClick={() => send("interact")}
                    >
                      {["", "Potvrdit", "Zahájit test", "Oslovit Miru"][n]} · E
                    </button>
                  ) : (
                    <>
                      <button onClick={navigate}>
                        {following ? "Zastavit" : "Jít k cíli"}
                      </button>
                      {demo && (
                        <button
                          className="outline"
                          onClick={() => send("travel")}
                        >
                          K cíli
                        </button>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
          {n === 1 && (
            <p className="caption">
              {near
                ? "The Fool · „Mám lístek. Nemám lístek. Aha, sedím na něm.“"
                : "Companion · Ke kiosku dojdeš joystickem nebo klávesami WASD."}
            </p>
          )}
          {n === 2 && f.complete && (
            <p className="caption">
              {f.testPassed ? "Správně!" : "Test uzavřen."} Zatím můžeš
              prozkoumat festival.
            </p>
          )}
          {n === 3 && f.memory && (
            <p className="caption">Mira · „{f.memory}“</p>
          )}
          {f.quiz && (
            <div className="storyCard">
              <small>HARMONY LIVE · {f.quiz.seconds} s</small>
              <h2>
                {[1, 2, 4, 8].map((a) => a * f.quiz.base).join(" · ")} · ?
              </h2>
              {[
                [14, 16, 18],
                [16, 18, 14],
                [18, 14, 16],
              ][s.me % 3].map((a) => (
                <button
                  key={a}
                  onClick={() => send("answer", { answer: a * f.quiz.base })}
                >
                  {a * f.quiz.base}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {s.admin && (
        <div className="directorTools">
          {n < 5 && (
            <>
              <button onClick={() => send("pause")}>
                {s.paused ? "Pokračovat" : "Pauza"}
              </button>
              <button disabled={s.paused} onClick={() => send("advance")}>
                {n === 4 ? "Uzavřít hlasování" : "Další scéna"}
              </button>
            </>
          )}
          {n === 5 && !demo && (
            <button onClick={() => send("reset")}>Vrátit do lobby</button>
          )}
        </div>
      )}
      {s.paused && <h3 className="paused">Pauza</h3>}
    </section>
  );
}
