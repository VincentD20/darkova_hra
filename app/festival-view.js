import { Challenge } from "./celebration";
import { request } from "./dispatch";
import Transmission from "./transmission-view";
import Darkroom from "./darkroom";
import { rooms, receipt } from "./negative";
import { Keepsakes } from "./pack-view";
import Activity, { Radio } from "./activity-view";
import { Vote, Director, PauseCard, Waiting } from "./meeting";
import { frames, restored } from "./harbor";
import { Narrator, VoiceCaption, TimedLine } from "./voice";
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

const titles = [
  "",
  "Vítej na festivalu",
  "Filmový kvíz",
  "Hlas v davu",
  "ERROR · Záznam neexistuje",
  "Tři verze stejné události",
  "Čtyři nabídky",
  "Rozkaz bez autora",
  "Historie, kterou jsme nevyhráli",
];
const quotes = [
  "",
  "Vítejte v Metropolis. Kdysi jsme měli všechno kromě schopnosti žít spolu.",
  "Na pódiu začíná týmový kvíz.",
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
  const activeBoard = f.quiz?.board ?? f.task?.board;
  const side = f.errand;
  const place = f.parcel == null ? "Bára na náměstí" : frames[f.parcel].place;
  function dispatch(choice) {
    if (following) navigate();
    send("dispatch", { choice });
  }
  const tour = f.film?.tour;
  const [book, setBook] = useState(null);
  const live = f.link?.status === "live";
  useEffect(() => {
    if (live) document.querySelector(".filmAlbum")?.scrollTo(0, 0);
  }, [live]);
  const album =
    f.bag &&
    !f.task &&
    !f.talking &&
    !side &&
    (!f.complete || live) &&
    !f.quiz &&
    !s.paused &&
    (f.film?.card || book === n + "-" + s.me);
  useEffect(() => {
    if (album) window.dispatchEvent(new Event("openpack"));
    function inventoryKey(e) {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target.closest?.("input,textarea,select")
      )
        return;
      if (e.code === "KeyI" || (e.code === "Escape" && album)) {
        if (album) document.querySelector(".filmAlbum .closePack")?.click();
        else document.querySelector(".festival .filmTicket")?.click();
      }
    }
    window.addEventListener("keydown", inventoryKey);
    return () => window.removeEventListener("keydown", inventoryKey);
  }, [album]);
  const seek = f.bag?.seek;
  const searchTrip = useRef(null);
  function search(i) {
    setBook(null);
    if (seek === i) {
      if (!following && !near) navigate();
      return;
    }
    searchTrip.current = i;
    send("seek", { choice: i });
  }
  useEffect(() => {
    if (
      seek != null &&
      searchTrip.current === seek &&
      !following &&
      d &&
      !s.paused
    ) {
      searchTrip.current = null;
      if (!near) navigate();
    }
  }, [seek, following, d?.x, d?.y, s.paused]);
  const [askedMira, askMira] = useState(null);
  useEffect(() => {
    askMira(null);
  }, [n, s.me]);
  function interact() {
    if (n === 3 && !side && !tour && seek == null) askMira(s.me);
    if (seek != null) setBook(n + "-" + s.me);
    else send("interact", { listen: n === 3 && !side && !tour });
  }
  const depart = useRef(null);
  useEffect(() => {
    if (
      depart.current === f.film?.index &&
      tour &&
      !following &&
      !s.paused &&
      d
    ) {
      depart.current = null;
      navigate();
    }
    if (!tour || s.paused) depart.current = null;
  }, [tour, f.film?.index, s.paused, d?.x, d?.y, following]);
  function chooseFilm(choice, frame) {
    setBook(null);
    if (choice === "start" && tour && frame === f.film.index) {
      if (!following && !near) navigate();
      return;
    }
    depart.current = choice === "start" ? frame : null;
    if (f.film) send("film", { choice, frame });
    else if (seek != null) send("seek", { choice: -1 });
  }
  const roaming = n <= 3 || [5, 7, 8].includes(n) || n === 17 || f.job != null;
  const pad = f.vault?.pad;
  const station =
    seek != null
      ? rooms[seek].name
      : pad != null
        ? "Čtecí deska " + (pad ? "B" : "A")
        : (jobs[n]?.[f.job] ??
          (n === 5
            ? ["Studio", "Registr", "Servis", "Ostraha"][s.me % 4]
            : n === 7
              ? ["Administrativa", "Ostraha", "Energetické jádro"][s.me % 3]
              : "Skrytý archiv"));
  const line =
    n === 5
      ? f.independent
        ? "Rowan posílá souřadnice servisního vchodu."
        : "HARMONY přijala hlášení a povolila servisní kontrolu."
      : n === 7
        ? "Kdo stiskl první tlačítko? Seřaď podpisy od prvního."
        : n === 8
          ? f.fool
            ? "Archiv se otevřel po načtení vstupenky."
            : "Přístup ověřen. Archiv je otevřený."
          : n === 17
            ? "Oddělte paměť, síť a životní služby. Kde se to nepodaří, nastoupí ruční řízení."
            : n === 11
              ? "Obnovte spojení s rozvodnou."
              : n === 13
                ? "Vysílač ještě běží. Držte ho, dokud nepřijde potvrzení."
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
          onReel={
            f.film && !f.complete && !side && !album && !s.paused && !f.quiz
              ? (i) => chooseFilm("start", i)
              : null
          }
          near={near}
          s={s}
          onTarget={
            d && me && !f.talking && !s.paused && !f.quiz && !album
              ? () => (near ? interact() : !following && navigate())
              : undefined
          }
        />
      )}
      <ViewTools s={s} />
      <small className="identity">
        S{String(n).padStart(2, "0")} ·{" "}
        {n < 19 || f.results?.winner == null ? clock : "FINÁLE"}{" "}
        {f.extended && " (+30 s)"}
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
      {f.film &&
        !tour &&
        !album &&
        !f.complete &&
        !f.quiz &&
        !s.paused &&
        !f.talking &&
        !f.listening && (
          <div className="dispatchBar">
            {f.delivered != null ? (
              <span>✓ Vysílačka · {place}</span>
            ) : (
              <button
                className="outline"
                onClick={() => dispatch(side ? "back" : "go")}
              >
                {side
                  ? "Zpět k festivalu"
                  : f.parcel == null
                    ? "✧ Bára"
                    : "Doručit vysílačku"}
              </button>
            )}
          </div>
        )}
      {f.vault && me && !album && !f.complete && !f.task && !s.paused && (
        <div className="vaultBar">
          {f.unsealed ? (
            <strong>✓ Záznam 417 obnoven · +1 pravda</strong>
          ) : (
            <>
              <span role="status">
                {pad != null && f.vault.blocked
                  ? "Hlídka blokuje čtení · " + f.vault.blocked + " s"
                  : pad != null && f.vault.warning
                    ? "Hlídka tě vidí! Ustup nebo se skryj."
                    : f.vault.seconds != null
                      ? "Čtení · zůstaň stát " + f.vault.seconds + " s"
                      : demo
                        ? "Bonus · stůj 3 s na každé desce"
                        : "Bonus · obsaďte A a B současně na 3 s"}
              </span>
              <div>
                {["A", "B"].map((label, i) => (
                  <button
                    key={i}
                    className="outline"
                    aria-pressed={pad === i}
                    disabled={f.vault.latched === i}
                    onClick={() => {
                      if (following) navigate();
                      send("pad", { choice: i });
                    }}
                  >
                    {f.vault.lights[i] ? "✓ " : ""}Deska {label}
                  </button>
                ))}
                {pad != null && (
                  <button
                    className="outline"
                    disabled={!!f.vault.cooldown}
                    onClick={() => send("hide")}
                  >
                    {f.vault.hidden
                      ? "Skrytí " + f.vault.hidden + " s"
                      : f.vault.cooldown
                        ? "Obnova " + f.vault.cooldown + " s"
                        : "Skrýt se"}
                  </button>
                )}
                {pad != null && (
                  <button
                    className="outline"
                    onClick={() => {
                      if (following) navigate();
                      send("pad", { choice: -1 });
                    }}
                  >
                    Zpět
                  </button>
                )}
              </div>
              {pad == null &&
                f.vault.seconds == null &&
                !demo &&
                f.vault.operators.map(
                  (name, i) =>
                    name && (
                      <small key={i}>
                        {name} čeká na desce {"AB"[i]} · přidej se na {"BA"[i]}
                      </small>
                    ),
                )}
              {pad != null && !f.vault.warning && !f.vault.blocked && (
                <small>Vyhni se kuželu světla. Krytí vydrží 4 s.</small>
              )}
            </>
          )}
        </div>
      )}
      {f.talking && !s.paused && (
        <div
          className="storyCard filmAlbum"
          role="dialog"
          aria-label="Bářina vysílačka"
        >
          <small>NÁMĚSTÍ · BÁRA</small>
          <h2>Poslední vysílačka</h2>
          <TimedLine line={request} inline />
          <p>Čas běží dál. Zásilku můžeš doručit do konce třetí scény.</p>
          <button onClick={() => dispatch(0)}>Sestře do letního kina</button>
          <button onClick={() => dispatch(2)}>Tátovi do loděnice</button>
          <button className="outline" onClick={() => dispatch("back")}>
            Teď nemůžu
          </button>
        </div>
      )}
      {!side &&
        f.bag &&
        !f.listening &&
        roaming &&
        !f.task &&
        !f.talking &&
        (!f.complete || live) &&
        !f.quiz &&
        !s.paused &&
        !album && (
          <button
            className="filmTicket"
            title="Batoh (I)"
            aria-keyshortcuts="I"
            onClick={() => {
              if (following) navigate();
              setBook(n + "-" + s.me);
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <rect
                x="2"
                y="4"
                width="20"
                height="16"
                rx="3"
                stroke="currentColor"
                fill="none"
                strokeWidth="2"
              />
              <path
                d="M4 7H20M4 17H20"
                stroke="currentColor"
                strokeDasharray="2 2"
                strokeWidth="2"
              />
              <path d="M10 9L15 12L10 15Z" fill="currentColor" />
            </svg>
            {live
              ? "Přenos · " + f.link.seconds + " s"
              : [5, 7].includes(n)
                ? "Batoh · Stopy"
                : (tour ? "Trasa" : "Batoh") +
                  " · " +
                  f.bag.reels.length +
                  "/3"}
          </button>
        )}
      {album && (
        <div role="dialog" aria-label="Batoh" className="storyCard filmAlbum">
          <Transmission link={f.link} send={send} />
          <small>BATOH · {s.players[s.me].name} · ČAS BĚŽÍ</small>
          <Challenge f={f} />
          {[5, 7].includes(n) ? (
            <Darkroom bag={f.bag} near={near} send={send} leave={search} />
          ) : f.bag.developed ? (
            <blockquote>{receipt[1]}</blockquote>
          ) : null}
          <Keepsakes bag={f.bag} />
          <small>FILMOVÉ ZÁBĚRY　 /　 {f.bag.reels.length} ze 3</small>
          <h2>Ztracený film</h2>
          {f.film && !f.film.found && (
            <p>
              V promítací kabině zůstala prázdná cívka. Někdo na ni napsal
              „Nezahazovat, i kdybych to sama chtěla.“ Najdi na ostrově tři
              záběry.
            </p>
          )}
          {frames
            .filter((_, i) => f.bag.reels.includes(i))
            .map(({ place, caption }) => (
              <p key={place}>
                <strong>{place}</strong> · {caption}
              </p>
            ))}
          {f.bag.reels.length === frames.length ? (
            <blockquote>{restored}</blockquote>
          ) : !f.film ? (
            <p>Promítací kabina je zavřená. Záběry zůstávají u tebe.</p>
          ) : (
            <>
              <p>
                Čas scény běží dál. K filmu se můžeš vrátit během prvních tří
                scén.
              </p>
              {frames.map(
                ({ place }, i) =>
                  !f.bag.reels.includes(i) && (
                    <button key={i} onClick={() => chooseFilm("start", i)}>
                      {tour && f.film.index === i
                        ? "Pokračovat"
                        : "Jít na místo"}{" "}
                      · {place}
                    </button>
                  ),
              )}
            </>
          )}
          <button
            className="outline closePack"
            onClick={() => chooseFilm("back")}
          >
            Zpět k hlavnímu úkolu
          </button>
        </div>
      )}
      {roaming && !f.task && !f.quiz && (
        <>
          <h3 className="objective">
            {side
              ? place
              : tour
                ? "Ztracený film"
                : jobs[n]
                  ? me
                    ? station
                    : "Společná mise"
                  : (f.editionTitle ?? titles[n])}
            {!me && " · " + f.count + "/" + s.players.length}
          </h3>
          {!me && (
            <div className="introShot" key={n}>
              <div>
                <small>METROPOLIS　 /　 S{String(n).padStart(2, "0")}</small>
                <h2>
                  {tour
                    ? "Ztracený film"
                    : jobs[n]
                      ? me
                        ? station
                        : "Společná mise"
                      : (f.editionTitle ?? titles[n])}
                </h2>
                <p>{tour ? frames[f.film.index].place : line}</p>
                {n === 3 && me && (
                  <small>{f.testPassed ? "Test splněn" : "Test uzavřen"}</small>
                )}
              </div>
            </div>
          )}
        </>
      )}
      {roaming && !me && !s.paused && (
        <VoiceCaption key={n} f={f} paused={s.paused} />
      )}
      {n === 4 && (
        <div className="storyCard broadcastCut">
          <Footage />
          <Narrator f={f} />
          <small>ŽIVÝ PŘENOS　 /　 ODZNAK 417</small>
          <h2>Záznam neexistuje</h2>
          <p>
            Na zemi leží modrý odznak 417 a papírový pták. Registr tvrdí, že tu
            Mira nikdy nebyla. Svěříte záznam systému, který její jméno nezná,
            nebo budete pátrat na vlastní pěst?
          </p>
          {s.me >= 0 && !s.paused && (
            <Dialogue key={s.me + "-" + f.scene} f={f} />
          )}
          <Vote
            key={s.me}
            s={s}
            send={send}
            labels={["Nahlásit AI", "Pátrat samostatně"]}
          />
        </div>
      )}
      {(n === 6 || n === 9) && (
        <Briefing key={n + "-" + s.me} s={s} send={send} />
      )}
      {activeBoard && (
        <Activity
          key={n + "-" + s.me}
          draftId={f.draftId}
          storageKey={"festival:draft:" + s.me + ":" + n}
          scene={n}
          board={activeBoard}
          link={f.link}
          task={f.task}
          coupling={f.coupling}
          radio={f.radio}
          misses={f.task?.misses}
          seconds={Math.min(f.remaining, (f.quiz ?? f.task).seconds)}
          send={send}
        />
      )}
      {f.task && !activeBoard && (
        <Terminal
          key={n + "-" + s.me + "-" + !!f.task.retry}
          task={f.task}
          s={s}
          send={send}
        />
      )}
      {n >= 10 && !roaming && (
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
      {roaming && !f.task && !s.paused && me && !album && !f.talking && (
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
              <Radio radio={f.radio} />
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
              {near &&
                !f.complete &&
                !side &&
                !tour &&
                !f.quiz &&
                seek == null &&
                pad == null &&
                n !== 3 && <Dialogue key={n + "-" + s.me} map f={f} />}
              {f.goal && <div className="personalGoal">{f.goal}</div>}
              {f.listening ? (
                <p>Mira ti svěřuje svou stopu…</p>
              ) : f.complete ? (
                <p>
                  {n < 5 ? "Hotovo" : f.success ? "Ověřeno" : "Neověřeno"} ·{" "}
                  <Waiting s={s} />
                </p>
              ) : (
                <>
                  <p>
                    {side
                      ? place
                      : tour
                        ? frames[f.film.index].place
                        : n === 1
                          ? "Vyzvedni si vstupenku"
                          : n === 2
                            ? "Přihlas se do kvízu"
                            : n === 3
                              ? "Najdi Miru v davu"
                              : station}
                  </p>
                  {near && pad != null ? (
                    <small>
                      {f.vault.blocked
                        ? "Zůstaň na místě. Čtení se obnoví samo."
                        : demo
                          ? "Čtečka aktivní"
                          : f.vault.operators[1 - pad]
                            ? "Druhou desku drží " +
                              f.vault.operators[1 - pad] +
                              ". Zůstaň stát."
                            : "Čekáš na desku " +
                              (pad === 0 ? "B" : "A") +
                              ". Požádej někoho o pomoc."}
                    </small>
                  ) : near ? (
                    <button className="interact" onClick={interact}>
                      {seek != null
                        ? "Prohledat"
                        : side
                          ? f.parcel == null
                            ? "Oslovit Báru"
                            : "Předat vysílačku"
                          : tour
                            ? "Vzít záběr"
                            : n >= 5
                              ? "Prověřit"
                              : [
                                  "",
                                  "Vzít lístek",
                                  "Spustit kvíz",
                                  "Oslovit Miru",
                                ][n]}{" "}
                      <kbd aria-hidden="true">E</kbd>
                    </button>
                  ) : (
                    <>
                      <button className="walkTo" onClick={navigate}>
                        <svg
                          aria-hidden="true"
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path
                            d={
                              following
                                ? "M5 5H19V19H5Z"
                                : "M2 11L22 2L13 22L10 14Z"
                            }
                          />
                        </svg>
                        {following ? "Zastavit" : "Jít k cíli"}
                      </button>
                      {demo && pad == null && (
                        <button
                          className="outline"
                          onClick={() => send("travel")}
                        >
                          Přeskočit cestu
                        </button>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
          {tour && (
            <p className="caption">
              <strong>Ostrov • {f.film.found + 1}/3</strong>
              {near
                ? "Našel jsi kousek filmu. Seber ho."
                : "Sleduj zlatou stopu. Přes tlačítko Trasa se můžeš kdykoliv vrátit k hlavnímu úkolu."}
            </p>
          )}
          {!tour && !f.complete && !f.quiz && !side && !f.listening && (
            <VoiceCaption
              key={n + "-" + s.me}
              f={f}
              paused={s.paused}
              fallback={
                n === 1 && !side && !tour && !near
                  ? "Klepni na zlatý kruh nebo zvol „Jít k cíli“."
                  : null
              }
            />
          )}
          {n === 2 && f.complete && (
            <p className="caption">
              {f.testPassed ? "Správně!" : "Test uzavřen."} Zatím můžeš
              prozkoumat festival.
            </p>
          )}
          {n === 3 && f.listening && askedMira === s.me && f.memory && (
            <TimedLine key={s.me} line={["Mira", f.memory]} />
          )}
          {n === 7 && f.faction && (
            <details className="hint">
              <summary>Nápověda</summary>
              {offers.find((o) => o[0] === f.faction)?.[3]}
            </details>
          )}
          {f.quiz && !activeBoard && (
            <div className="storyCard">
              <small>
                02 / 02　·　{f.editionTitle || "FILMOVÝ KVÍZ"} ·{" "}
                {f.quiz.seconds} s
              </small>
              <h2>{f.quiz.prompt}</h2>
              {f.quiz.options.map((answer) => (
                <button key={answer} onClick={() => send("answer", { answer })}>
                  {answer}
                </button>
              ))}
            </div>
          )}
        </>
      )}
      {s.admin && n < 19 && (
        <Director
          key={n + "-" + !!f.runoff + "-" + !!f.epilogue}
          s={s}
          send={send}
        />
      )}
      {s.paused && <PauseCard s={s} send={send} />}
    </section>
  );
}
