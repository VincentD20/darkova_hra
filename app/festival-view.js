import { inReach } from "./plan";
import { useEffect, useRef, useState } from "react";
import FestivalMap from "./festival-map";
import { ViewTools } from "./hud";
import { Missing } from "./tasks";
import { Terminal, Briefing } from "./investigation-view";
import { offers } from "./investigation";
import City from "./city";

const titles = [
  "",
  "Všechno je tak, jak má být",
  "Harmony Live",
  "Obyčejná setkání",
  "ERROR · Záznam neexistuje",
  "Tři verze stejné události",
  "Čtyři nabídky",
  "Rozkaz bez autora",
  "Historie, kterou jsme nevyhráli",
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
        scene >= 5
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
  const roaming = n <= 3 || [5, 7, 8].includes(n);
  const station =
    n === 5
      ? ["Studio", "Registr", "Servis", "Ostraha"][s.me % 4]
      : n === 7
        ? ["Administrativa", "Ostraha", "Energetické jádro"][s.me % 3]
        : "Skrytý archiv";
  const line =
    n === 5
      ? f.independent
        ? "Cizinec otevřel utajenou trasu."
        : "Companion povolil servisní kontrolu."
      : n === 7
        ? "HARMONY odeslala změnu před schválením vlády."
        : n === 8
          ? f.fool
            ? "The Fool · Moje vstupenka otevřela archiv!"
            : "Přístup ověřen. Archiv je otevřený."
          : quotes[n];
  const near = d && inReach(me, d, n);
  const clock =
    Math.floor(f.remaining / 60) +
    ":" +
    String(f.remaining % 60).padStart(2, "0");
  return (
    <section className="panel festival">
      <FestivalMap s={s} />
      <ViewTools s={s} />
      <small className="identity">
        S{String(n).padStart(2, "0")} · {n < 10 ? clock : "KONEC II"}{" "}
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
      {roaming && (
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
              <p>{line}</p>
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
      {!s.paused && (n === 6 || n === 9) && (
        <Briefing key={s.me} s={s} send={send} />
      )}
      {f.task && !s.paused && (
        <Terminal key={n + "-" + s.me} task={f.task} send={send} />
      )}
      {n === 10 && (
        <div className="storyCard">
          <small>FÁZE II　 /　 DOKONČENO</small>
          <h2>THE GREAT COLLAPSE</h2>
          <p>
            {f.reason === "tie"
              ? "Hlasy se rozdělily rovnoměrně. "
              : f.reason === "empty"
                ? "Nikdo nehlasoval. "
                : ""}
            {f.publish
              ? "Důkazy jsou venku. Město nemělo čas se připravit."
              : "Nejdřív zajistíme služby. Pak odvysíláme ověřené záznamy."}
          </p>
          <p>Tady končí současná ukázka.</p>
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
      {roaming && !f.task && !s.paused && me && (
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
                  {n < 5 ? "Hotovo" : f.success ? "Ověřeno" : "Neověřeno"} ·{" "}
                  {f.count}/{s.players.length}
                </p>
              ) : (
                <>
                  <p>
                    {n === 1
                      ? "Informační kiosek"
                      : n === 2
                        ? "Herní aréna"
                        : n === 3
                          ? "Setkání s Mirou"
                          : station}
                  </p>
                  {near ? (
                    <button
                      className="interact"
                      onClick={() => send("interact")}
                    >
                      {n >= 5
                        ? "Prověřit"
                        : ["", "Potvrdit", "Zahájit test", "Oslovit Miru"][
                            n
                          ]}{" "}
                      · E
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
          {n === 7 && f.faction && (
            <details className="hint">
              <summary>Nápověda</summary>
              {offers.find((o) => o[0] === f.faction)?.[3]}
            </details>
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
          {n < 10 && (
            <>
              <button onClick={() => send("pause")}>
                {s.paused ? "Pokračovat" : "Pauza"}
              </button>
              <button disabled={s.paused} onClick={() => send("advance")}>
                {n === 4 || n === 9 ? "Uzavřít hlasování" : "Další scéna"}
              </button>
            </>
          )}
          {n === 10 && !demo && (
            <button onClick={() => send("reset")}>Vrátit do lobby</button>
          )}
        </div>
      )}
      {s.paused && <h3 className="paused">Pauza</h3>}
    </section>
  );
}
