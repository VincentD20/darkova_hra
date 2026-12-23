import { Dialogue } from "./dialogue";
import Sequence from "./sequence";
import { Campaign } from "./campaign-view";
import { jobs } from "./campaign";
import { inReach } from "./plan";
import { useEffect, useRef, useState } from "react";
import FestivalMap from "./festival-map";
import { ViewTools } from "./hud";
import Footage from "./footage";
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
      if (document.hidden) return;
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime;
      const tones =
        scene >= 15
          ? [196, 293.66, 392, 493.88, 587.33, 493.88, 392, 293.66]
          : scene >= 10
            ? [110, 164.81, 110, 174.61, 130.81, 164.81]
            : scene >= 5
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
    const timer = setInterval(
      note,
      scene === 2 ? 320 : scene >= 10 && scene < 15 ? 440 : 680,
    );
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
        if (!window.AudioContext) return;
        ref.current ??= new AudioContext();
        if (on) ref.current.suspend();
        else ref.current.resume();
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
  const roaming = n <= 3 || [5, 7, 8].includes(n) || n === 17 || f.job != null;
  const station =
    jobs[n]?.[f.job] ??
    (n === 5
      ? ["Studio", "Registr", "Servis", "Ostraha"][s.me % 4]
      : n === 7
        ? ["Administrativa", "Ostraha", "Energetické jádro"][s.me % 3]
        : "Skrytý archiv");
  const line =
    n === 5
      ? f.independent
        ? "Rowan posílá souřadnice servisního vchodu."
        : "HARMONY přijala hlášení a povolila servisní kontrolu."
      : n === 7
        ? "Kdo stiskl první tlačítko? Seřaď podpisy podle času."
        : n === 8
          ? f.fool
            ? "The Fool · Moje vstupenka otevřela archiv!"
            : "Přístup ověřen. Archiv je otevřený."
          : n === 17
            ? "HARMONY · Oddělte paměť, síť a životní služby. Kde se to nepodaří, nastoupí ruční řízení."
            : n === 11
              ? "Vale · Kdo ještě slyší vysílání, ozvěte se rozvodně."
              : n === 13
                ? "Rowan · Vysílač ještě běží. Držte ho, dokud nepřijde potvrzení."
                : quotes[n];
  const near = d && inReach(me, d, n);
  const clock =
    Math.floor(f.remaining / 60) +
    ":" +
    String(f.remaining % 60).padStart(2, "0");
  return (
    <section className="panel festival" data-paused={s.paused || undefined}>
      {[10, 15, 18].includes(n) ? (
        <Sequence
          key={n}
          scene={n}
          count={s.players.length}
          publish={f.publish}
        />
      ) : (
        <FestivalMap
          near={near}
          s={s}
          onTarget={
            d && me && !s.paused && !f.quiz
              ? () => (near ? send("interact") : !following && navigate())
              : undefined
          }
        />
      )}
      <ViewTools s={s} />
      <small className="identity">
        S{String(n).padStart(2, "0")} ·{" "}
        {n < 19 || f.results?.winner == null ? clock : "FINÁLE"}{" "}
        {f.team && " · " + f.team}
      </small>
      {demo && (
        <>
          <button className="drawer" onClick={() => show(!menu)}>
            Zkouška {menu ? "−" : "+"}
          </button>
          {menu && (
            <nav onClick={() => show(false)}>
              {n < 19 && (
                <button onClick={() => send("practicePause")}>
                  {s.paused ? "Pokračovat" : "Pozastavit"}
                </button>
              )}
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
              {!s.paused && n < 15 && (
                <div>
                  <p>Přeskočit bez bodů do další části</p>
                  {[5, 10, 15]
                    .filter((to) => to > n)
                    .map((to) => (
                      <button
                        key={to}
                        onClick={() => {
                          actor.current = 0;
                          send("practiceSkip", { to });
                        }}
                      >
                        Scéna {to}
                      </button>
                    ))}
                </div>
              )}
            </nav>
          )}
        </>
      )}
      {(demo || !me) && <Music scene={n} paused={s.paused} />}
      {roaming && !f.task && !f.quiz && (
        <>
          <h3 className="objective">
            {jobs[n] ? (me ? station : "Společná mise") : titles[n]}
            {!me && " · " + f.count + "/" + s.players.length}
          </h3>
          <div className="introShot" key={n}>
            {n === 1 && <City />}
            <div>
              <small>METROPOLIS　 /　 S{String(n).padStart(2, "0")}</small>
              <h2>{jobs[n] ? (me ? station : "Společná mise") : titles[n]}</h2>
              <p>{line}</p>
              {n === 3 && me && (
                <small>{f.testPassed ? "Test splněn" : "Test uzavřen"}</small>
              )}
            </div>
          </div>
        </>
      )}
      {n === 4 && (
        <div className="storyCard broadcastCut">
          <Footage />
          <small>ERROR　 /　 MIRA 417</small>
          <h2>Záznam neexistuje</h2>
          <p>
            Na obrazovce zůstane po Miře jen papírový pták. HARMONY · „Možná
            jste si ji s někým spletli.“
          </p>
          {f.memory && (
            <blockquote>
              {f.recording ? "Záložní zvuková stopa" : "Vzpomínka na Miru"} · „
              {f.memory}“
            </blockquote>
          )}
          <Dialogue line={f.dialogue} />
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
        <Terminal
          key={n + "-" + s.me + "-" + !!f.task.retry}
          task={f.task}
          s={s}
          send={send}
        />
      )}
      {n >= 10 && !roaming && !s.paused && (
        <Campaign
          key={n + "-" + s.me + "-" + !!f.epilogue + "-" + !!f.runoff}
          s={s}
          send={send}
          restart={
            demo
              ? () => {
                  actor.current = 0;
                  send("restart");
                }
              : null
          }
        />
      )}
      {roaming && !f.task && !s.paused && me && (
        <>
          <div className="controls" hidden={!!f.quiz}>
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
              {s.me === 2 && f.ability && (
                <button className="outline" onClick={() => send("ability")}>
                  {f.ability}
                </button>
              )}
              {f.blackout && (
                <button onClick={() => send("blackout")}>
                  Vypnout obrazovku
                </button>
              )}
              {f.goal && <div className="personalGoal">{f.goal}</div>}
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
                : "Companion · Klepni na mapu, nebo použij joystick či WASD."}
            </p>
          )}
          {!f.complete && !f.quiz && [2, 5, 7, 8].includes(n) && (
            <p className="caption">
              {
                {
                  2: "Vale · „Moji rodiče stáli ve frontě na vodu. Vy dnes stojíte ve frontě na hru. To je pro mě pokrok.“",
                  5: f.independent
                    ? "Rowan · „Dveře se otevřely dřív, než jsem zadal kód. Někdo nás čekal.“"
                    : "HARMONY · „Hlášení 417 přijato. Servisní vstup povolen.“",
                  7: "Vale · „Bez mého podpisu nemůže odejít jediný rozkaz.“",
                  8: "Archiv · „Začali jsme opravou chybných údajů. Pak někdo za chybu označil vzpomínku.“",
                }[n]
              }
            </p>
          )}
          {n === 2 && f.complete && (
            <p className="caption">
              {f.testPassed ? "Správně!" : "Test uzavřen."} Zatím můžeš
              prozkoumat festival.
            </p>
          )}
          {n === 3 && near && !f.complete && (
            <p className="caption">
              Mira · „Můžete mi na chvilku pomoct? Jen než se znovu rozsvítí
              červené světlo.“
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
          {n < 19 && (
            <>
              <button onClick={() => send("pause")}>
                {s.paused ? "Pokračovat" : "Pauza"}
              </button>
              <button disabled={s.paused} onClick={() => send("advance")}>
                {f.epilogue
                  ? "Zobrazit výsledky"
                  : [4, 9, 14, 18].includes(n)
                    ? "Uzavřít hlasování"
                    : "Další scéna"}
              </button>
            </>
          )}
          {n === 19 && !demo && (
            <button onClick={() => send("reset")}>Vrátit do lobby</button>
          )}
        </div>
      )}
      {s.paused && <h3 className="paused">Pauza</h3>}
    </section>
  );
}
