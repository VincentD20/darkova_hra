import CityMap from "./odraz-map";
import { cityNames } from "./odraz-world";
import { useEffect, useRef, useState } from "react";
import Streets from "./streets-view";
import { Avatar } from "./crew";
import { makeSound } from "./shore-sound";
import { Scenery, Fragments } from "./odraz-art";

function read(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = "cs-CZ";
  line.rate = 0.94;
  speechSynthesis.speak(line);
}

function Party({ s, act }) {
  return (
    <div className="odPeople">
      {s.players.map((p, i) => (
        <span key={i} data-ready={p.ready}>
          {p.ready ? "✓ " : p.done ? "● " : "○ "}
          {p.name}
          {p.role ? " · " + p.role : ""}
          {p.away ? " · mimo" : !p.online ? " · offline" : ""}
          {!p.online && !p.away && s.admin && !s.arc.casting && s.arc.ch < 23 && (
            <button
              onClick={() =>
                confirm("Pokračovat bez hráče " + p.name + " do konce této kapitoly?") && act("away", i)
              }
            >
              Pokračovat bez hráče
            </button>
          )}
        </span>
      ))}
    </div>
  );
}

function Terminal({ s, act, panel, show, leave, sound, toggle }) {
  const ref = useRef(null);
  const a = s.arc,
    m = a.mine;
  useEffect(() => {
    const d = ref.current;
    if (panel) {
      if (!d.open) d.showModal();
      d.scrollTop = 0;
    } else d.close();
  }, [panel]);
  return (
    <dialog ref={ref} className="odTerminal" onCancel={() => show(null)}>
      <div className="odRow">
        <small>Metropolis　/　{s.code}</small>
        <button onClick={() => show(null)}>Zavřít ×</button>
      </div>
      <div className="odRow">
        {["Deník", "Skupina", "Mapa", "Nastavení"].map((x) => (
          <button key={x} aria-pressed={x === panel} onClick={() => show(x)}>
            {x}
          </button>
        ))}
      </div>
      {panel === "Deník" && (
        <>
          {m && (
            <>
              <h2>
                {m.name} · {m.job}
              </h2>
              <p>
                {m.skill} · {m.item || "Batoh je prázdný"}
              </p>
              {m.secret && (
                <div className="odBox">
                  <small>Soukromé · moje minulost</small>
                  <p>{m.secret}</p>
                  {!a.shared.some((x) => x.text === m.secret && x.i === s.me) &&
                    !s.field?.active &&
                    !a.paths && (
                      <button
                        onClick={() => confirm("Ukázat tajemství všem včetně TV?") && act("share", "secret")}
                      >
                        Svěřit se skupině
                      </button>
                    )}
                </div>
              )}
              {m.decisions.map((x, k) => (
                <p key={k}>✓ {x}</p>
              ))}
              {m.log && <p>Pokyny a skutečné volby · {m.log}</p>}
              {m.notes.map((x, k) => (
                <p key={k}>{x}</p>
              ))}
            </>
          )}
          <h2>Společné důkazy</h2>
          {!a.shared.length && <p>Sem se dostanou jen stopy, které někdo ukáže skupině.</p>}
          {a.shared.map(({ i, text }, k) => (
            <p key={k}>
              <strong>{s.players[i].role}</strong> · {text}
            </p>
          ))}
          <h2>Naše cesta</h2>
          {a.history.map(([title, text], i) => (
            <p key={i}>
              {title}
              {text ? " · " + text : ""}
            </p>
          ))}
        </>
      )}
      {panel === "Skupina" && (
        <>
          <Party s={s} act={act} />
          {s.admin && s.tvKey && (
            <a target="_blank" rel="noopener noreferrer" href={"/tv#" + s.code + "-" + s.tvKey}>
              Otevřít TV ↗
            </a>
          )}
        </>
      )}
      {panel === "Mapa" && (
        <>
          <h2>
            {cityNames[a.deck]} · {a.mission}
          </h2>
          <svg viewBox="-80 -96 2720 1280" width="100%" aria-label="Mapa města">
            <CityMap zone={a.zone} ch={a.ch} small />
            {s.players.map(
              ({ x, y, deck }, i) =>
                deck === a.deck && (
                  <g key={i} transform={"translate(" + x + " " + y + ")"}>
                    <circle r="68" fill={s.me === i ? "#baffcd" : "#fae1a3"} />
                    <text fontSize="104" y="36" textAnchor="middle" fill="#111">
                      {i + 1}
                    </text>
                  </g>
                ),
            )}
            {s.field?.sites.map(({ x, y }, k) => (
              <circle key={k} cx={x} cy={y} r="92" stroke="#ffe36b" strokeWidth="28" fill="none" />
            ))}
            {a.ping && (
              <circle cx={a.ping.x} cy={a.ping.y} r="85" fill="none" stroke="#fe8766" strokeWidth="20" />
            )}
          </svg>
          <p>{s.players.map((p, i) => i + 1 + " · " + p.name + " (" + cityNames[p.deck] + ")").join("　")}</p>
          <p>{s.field?.sites.map((p) => p.name).join(" · ")}</p>
          <p>{a.ping?.text}</p>
        </>
      )}
      {panel === "Nastavení" && (
        <>
          <p>WASD nebo šipky · pohyb　E · interakce　Q · schopnost　R · přivolat pomoc　Tab · deník</p>
          <p>Postup se ukládá automaticky. Vstup na jiném zařízení vyžaduje osobní kód z čekárny.</p>
          <div className="odRow">
            <button onClick={toggle}>Zvuky · {sound ? "zapnuté" : "vypnuté"}</button>
            <button onClick={() => window.speechSynthesis?.cancel()}>Zastavit čtení</button>
            {s.solo && (
              <button
                onClick={() => {
                  if (confirm("Nahradit uloženou zkoušku novou?")) {
                    localStorage.removeItem("odrazSolo");
                    location.reload();
                  }
                }}
              >
                Nová zkouška
              </button>
            )}
            <button onClick={leave}>Odejít</button>
          </div>
        </>
      )}
    </dialog>
  );
}

function Cast({ s, act }) {
  const a = s.arc,
    me = s.players[s.me],
    mine = a.roles.find((x) => s.me >= 0 && x.seat === s.me);
  return (
    <>
      <small>THE WORLD BEYOND THE LIE　/　ODRAZ</small>
      <h1>{me ? "Kým dnes budeš?" : "Sedm životů v Metropolis"}</h1>
      {a.dedication && <p className="shLine">{a.dedication}</p>}
      <p>
        {s.family ? "Tohle je váš společný dárek. " : ""}Všichni žijete v jednom městě. Každý uvidí něco
        jiného. Zjistěte společně, proč se ve městě dějí zvláštní věci a komu ještě můžete věřit.
      </p>
      <p>
        {me
          ? "Vyber si postavu a potvrď volbu dole."
          : "Hráči si na svých zařízeních vyberou postavu a potvrdí volbu."}{" "}
        Není kam spěchat.
      </p>
      {a.contest && (
        <p>O dárek rozhodují splněné úkoly a správné odpovědi v terminálech LUMEN. Při shodě rozhodne los.</p>
      )}
      <div className="odRoles">
        {a.roles.map(({ name, job, skill, seat }, i) => (
          <button
            key={i}
            disabled={!me || me.ready || seat >= 0}
            aria-pressed={!!me && seat === s.me}
            onClick={() => act("role", i)}
          >
            <svg viewBox="-20 -23 40 44">
              <Avatar i={i} />
            </svg>
            <span>
              <strong>{name}</strong>
              <br />
              {job}
              <br />
              <small>{seat >= 0 ? s.players[seat].name : skill}</small>
            </span>
          </button>
        ))}
      </div>
      {mine && (
        <p className="odBox">
          {mine.life} · {mine.skill}
        </p>
      )}
    </>
  );
}
function Film({ s, setDone, act }) {
  const [local, turn] = useState(0);
  const page = s.me < 0 ? s.arc.frame : local;
  const go = (n) => (s.admin ? act("frame", n) : turn(n));
  const film = s.arc.film,
    [art, title, line] = film[page];
  const last = page === film.length - 1;
  const actor = page >= 4 && !last ? s.players.find((p) => title.startsWith(p.role))?.avatar : null;
  return (
    <>
      <Scenery art={art} actor={actor} />
      <small>
        Prolog　/　{page + 1} z {film.length}
      </small>
      <h1>{title}</h1>
      <p className="shLine">{line}</p>
      <div className="odRow">
        {(s.admin || s.me >= 0) && (
          <button onClick={() => go(page - 1)} disabled={!page}>
            Zpět
          </button>
        )}
        <button onClick={() => read(line)}>Přečíst nahlas</button>
        {!last && (s.admin || s.me >= 0) && (
          <button
            className="shGo"
            onClick={() => {
              window.speechSynthesis?.cancel();
              go(page + 1);
              if (page + 2 === film.length) setDone(true);
            }}
          >
            Další záběr →
          </button>
        )}
      </div>
      {last && <p>{s.arc.text}</p>}
    </>
  );
}

function Puzzle({ s, act }) {
  const [seq, set] = useState([]);
  const { task: t, solved } = s.arc.mine;
  if (solved) return <p className="odBox">✓ {t.result}</p>;
  return (
    <section className="odBox">
      <h2>{t.title}</h2>
      {t.pattern && (
        <>
          {t.other !== s.me && (
            <p>
              Řekni hráči <strong>{s.players[t.other].name}</strong> pořadí jeho kontaktů　
              <strong>{t.pattern.join("　")}</strong>
            </p>
          )}
          <p>
            {t.fallback
              ? "Tvůj odečet · " + t.fallback.join("　")
              : "Zeptej se ostatních na svou řadu. Když se nemůžete spojit, použij schopnost."}
          </p>
        </>
      )}
      <div className="odRow">
        {t.labels.map((x, k) => (
          <button
            key={k}
            className={t.pattern ? "odSymbol" : ""}
            disabled={seq.includes(k) || seq.length === t.count}
            onClick={() => set([...seq, k])}
          >
            {x}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {seq.length ? seq.map((k) => t.labels[k]).join(" → ") : "Zvol první dílek"}　{seq.length}/{t.count}
      </p>
      <div className="odRow">
        <button disabled={!seq.length} onClick={() => set(seq.slice(0, -1))}>
          Vrátit krok
        </button>
        <button className="shGo" disabled={seq.length !== t.count} onClick={() => act("solve", seq)}>
          Ověřit spojení
        </button>
      </div>
    </section>
  );
}
function Personal({ s, act }) {
  const a = s.arc,
    m = a.mine;
  if (!m) return null;
  const shared = a.shared.some((x) => x.i === s.me && x.text === m.note);
  return (
    <>
      {m.note && (
        <section className="odBox">
          <small>Jen pro tebe · {m.name}</small>
          <p>{m.note}</p>
          <button disabled={shared} onClick={() => act("share", "note")}>
            {shared ? "V deníku skupiny" : "Sdílet stopu s týmem"}
          </button>
        </section>
      )}
      {m.advice && (
        <div className="odBox odAdvice">
          <small>{a.ch === 6 ? "Doporučení → tvá skutečná volba" : "HARMONY"}</small>
          <p>{m.advice}</p>
          <button onClick={() => read(m.advice)}>Přečíst zprávu</button>
        </div>
      )}
      {m.task && <Puzzle s={s} act={act} />}
      {m.choice && (!m.task || m.solved) && (
        <div className="odBox">
          <small>Osobní rozhodnutí</small>
          <h2>{m.choice[0]}</h2>
          <div className="odRow">
            {m.choice.slice(1).map(([k, label]) => (
              <button
                key={k}
                aria-pressed={k === m.chosen}
                disabled={!!m.chosen}
                onClick={() => act("personal", k)}
              >
                {k === m.chosen ? "✓ " : ""}
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {m.extra && <p>{m.extra}</p>}
      {m.quiz && (
        <details>
          <summary>LUMEN · dobrovolná otázka</summary>
          <p>{m.quiz.prompt}</p>
          {m.quiz.feedback || (
            <div className="odRow">
              {m.quiz.options.map((x) => (
                <button key={x} disabled={s.players[s.me].ready} onClick={() => act("quiz", x)}>
                  {x}
                </button>
              ))}
            </div>
          )}
        </details>
      )}
    </>
  );
}
function Ballot({ s, act }) {
  const v = s.arc.vote;
  const [pick, set] = useState(null);
  const can = s.me >= 0 && !s.players[s.me].away && !v.sent && (v.round < 3 || v.delegate === s.me);
  if (v.result)
    return (
      <div className="odBox">
        <small>Rozhodnutí skupiny</small>
        <h2>{v.result[1]}</h2>
        <p>{v.result[2]}</p>
      </div>
    );
  return (
    <div className="odBox">
      <small>
        {v.round === 3
          ? "Rozhoduje " + s.players[v.delegate].name
          : (v.round === 2 ? "Remíza · druhé kolo" : "Hlasování") +
            " · " +
            v.total +
            " / " +
            s.players.filter((p) => !p.away).length}
      </small>
      <h2>{v.question}</h2>
      {v.round < 3 && <p>Při shodě hlasujete znovu. Druhou remízu rozhodne {s.players[v.delegate].name}.</p>}
      {v.options.map(([k, label, hint, reason]) => (
        <button
          className="odOption"
          key={k}
          aria-pressed={k === (v.sent || pick)}
          disabled={!can || !!reason}
          onClick={() => set(k)}
        >
          <strong>{label}</strong> · {reason || hint}
        </button>
      ))}
      {can && (
        <button className="shGo" disabled={!pick} onClick={() => act("vote", pick)}>
          Potvrdit hlas
        </button>
      )}
      {v.sent && <p>✓ Hlas uložen</p>}
    </div>
  );
}
function End({ s, act }) {
  const { ending, outcomes, mine, last, dedication, award } = s.arc;
  return (
    <>
      <small>Den 42　/　{ending}</small>
      <h1>Odraz</h1>
      <p className="shLine">{s.arc.text}</p>
      {mine && (
        <p className="odBox">
          {mine.name} · {mine.epilogue}
        </p>
      )}
      {outcomes.map((x) => (
        <p key={x}>{x}</p>
      ))}
      <Scenery art="fork" last />
      <p>{last} Ada se zahlédne ve výloze. Na chvíli se zastaví a pak vykročí.</p>
      <h2>THE WORLD BEYOND THE LIE</h2>
      {dedication && <p className="shLine">{dedication}</p>}
      {award && (
        <div className="odBox">
          Dárek získává {s.players[award.winner].name} · {award.score} b.
          {award.gift ? (
            <p>{award.gift}</p>
          ) : (
            award.options.map((x, k) => (
              <button key={x} onClick={() => confirm("Vybrat " + x + "?") && act("claim", k)}>
                {x}
              </button>
            ))
          )}
        </div>
      )}
      <a
        href="/"
        onClick={() => {
          if (!s.solo) sessionStorage.removeItem("game");
        }}
      >
        Zpět do menu
      </a>
    </>
  );
}
function Scene({ s, act, show }) {
  const a = s.arc,
    m = a.mine,
    me = s.players[s.me],
    paths = a.paths;
  const [done, setDone] = useState(false);
  const [talk, setTalk] = useState(false);
  const all = s.players.filter((p) => !p.away);
  const canReady =
    me &&
    !me.away &&
    !me.ready &&
    (a.casting ? me.role : me.done && (!a.film || done) && (!a.vote || a.vote.result));
  const assigned =
    paths && all.every((p) => p.route != null) && paths.every((_, j) => all.some((p) => p.route === j));
  return (
    <article>
      {a.casting ? (
        <Cast s={s} act={act} />
      ) : a.film ? (
        <Film act={act} s={s} setDone={setDone} />
      ) : a.ch === 23 ? (
        <End s={s} act={act} />
      ) : paths ? (
        <>
          <small>{a.mission}　/　Rozdělení skupiny</small>
          <h1>{a.title}</h1>
          <p>
            {a.ch === 20 ? "Záchranné týmy potřebují náhradní články." : "Porovnejte nálezy z různých míst."}{" "}
            Na každou cestu musí jít alespoň jeden z vás.
          </p>
          <div className="odRow">
            {paths.map((name, k) => (
              <button key={k} aria-pressed={me?.route === k} disabled={!m} onClick={() => act("route", k)}>
                {name}
                <br />
                <small>
                  {all
                    .filter((p) => p.route === k)
                    .map((p) => p.name)
                    .join(" · ") || "Volná cesta"}
                </small>
              </button>
            ))}
          </div>
          {s.admin && (
            <button className="shGo" disabled={!assigned} onClick={() => act("routes")}>
              Vyrazit
            </button>
          )}
        </>
      ) : (
        <>
          <Scenery art={a.art} />
          <small>
            {a.act} · Den {a.day} · Mise {a.number}/9
          </small>
          <h1>{a.title}</h1>
          <p className="shLine">{a.text}</p>
          <div className="odRow">
            <button onClick={() => read(a.text)}>Přečíst scénu</button>
            {a.npc && m && (
              <button onClick={() => setTalk(!talk)}>
                {talk ? "Zavřít rozhovor" : "Oslovit · " + a.npc}
              </button>
            )}
          </div>
          {talk && (
            <p className="odBox">
              {a.npc}　„{a.line}“
            </p>
          )}
          {a.voices?.map(([name, value, symbol, line]) => (
            <details key={name}>
              <summary>
                {symbol} · {name} · {value}
              </summary>
              <p>{line}</p>
            </details>
          ))}
          {a.reforms && (
            <details>
              <summary>Všech sedm opatření</summary>
              {a.reforms.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </details>
          )}
          {a.photo && <Fragments key={a.photo.version} s={s} act={act} />}
          {a.discovery && !m && <p className="odBox">{a.discovery}</p>}
          {a.ch === 7 && a.vote?.result && (
            <p className="odBox">Zhasíná další čtvrť. Z neznámé linky se ozve „Tohle se stát nemělo.“</p>
          )}
          <Personal s={s} act={act} />
          {a.vote && <Ballot key={a.vote.round} s={s} act={act} />}
          {a.shared.length > 0 && (
            <button onClick={() => show("Deník")}>Společné důkazy · {a.shared.length}</button>
          )}
        </>
      )}
      {a.ch < 23 && (
        <>
          <Party s={s} act={act} />
          {me?.away ? (
            <p>Do další kapitoly se vrátíš se svou skupinou.</p>
          ) : (
            !paths && (
              <>
                {me && (
                  <button className="shGo" disabled={!canReady} onClick={() => act("ready")}>
                    {me.ready
                      ? "✓ Potvrzeno"
                      : a.casting
                        ? "Potvrdit postavu"
                        : s.solo
                          ? "Pokračovat →"
                          : "Mám přečteno"}
                  </button>
                )}
                {s.admin && (
                  <button className="shGo" disabled={!a.ready} onClick={() => act("next")}>
                    {a.ready ? "Pokračovat společně →" : "Čekáme na všechny"}
                  </button>
                )}
                {!a.casting &&
                  !a.film &&
                  !a.vote &&
                  !a.ready &&
                  all.some((p) => !p.done) &&
                  (!m || m.solved || m.chosen) && <p>Ostatní ještě plní úkol. Počkej na skupinu.</p>}
              </>
            )
          )}
        </>
      )}
    </article>
  );
}
export default function Odraz({ s, send, leave, error, movement, posting }) {
  const a = s.arc,
    m = a.mine,
    street = s.field?.active,
    me = s.players[s.me];
  const [panel, show] = useState(null),
    [sound, on] = useState(false);
  const audio = useRef(null),
    last = useRef(null);
  const act = (op, value) =>
    !posting && send("shore", { op, value, step: s.shore.step, revision: s.shore.revision });
  function toggle() {
    if (!audio.current && window.AudioContext) {
      const ctx = new AudioContext();
      audio.current = { ctx, fx: makeSound(ctx) };
    }
    audio.current?.ctx.resume();
    on(!sound);
  }
  useEffect(() => {
    const fx = audio.current?.fx;
    if (!fx) return;
    if (sound && !s.paused) {
      fx.volume(45);
      fx.ambient(street ? "river" : a.ch > 13 ? "works" : "inside");
      if (last.current !== s.shore.step) fx.cue("paper");
      else if (m?.solved) fx.cue("switch");
      last.current = s.shore.step;
    } else fx.silence();
  }, [sound, s.paused, s.shore.step, street, m?.solved]);
  useEffect(
    () => () => {
      audio.current?.ctx.close();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  useEffect(() => {
    const key = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || document.querySelector("dialog[open]")) return;
      if (e.key === "Tab" && document.activeElement === document.body) {
        e.preventDefault();
        show("Deník");
      }
      if (e.code === "KeyQ") document.querySelector(".odSkill")?.click();
      if (e.code === "KeyR") document.querySelector(".odPing")?.click();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    window.speechSynthesis?.cancel();
    show(null);
  }, [s.shore.step]);
  useEffect(() => {
    if (s.paused) window.speechSynthesis?.cancel();
  }, [s.paused]);
  return (
    <main
      className="shore od"
      data-act={a.number > 6 ? 3 : a.number > 3 ? 2 : 1}
      data-street={street && !s.paused ? "" : undefined}
    >
      <div className="shBar">
        <small>
          {a.mine?.name || (s.admin ? "Hostitel" : s.solo ? "Sólo" : me?.name || "Metropolis")} ·{" "}
          {a.ch ? "Mise " + a.number : "Odraz"}
        </small>
        {m && a.ch > 0 && a.ch < 21 && !a.paths && !s.paused && (
          <button className="odSkill" onClick={() => act("skill")} title={m.skill}>
            Q · {m.skill}
          </button>
        )}
        {street && me && !s.paused && (
          <button className="odPing" onClick={() => act("ping")}>
            R · SOS
          </button>
        )}
        <button onClick={() => show("Deník")}>Deník</button>
        <button onClick={() => show("Nastavení")} aria-label="Menu">
          ☰
        </button>
        {(s.admin || s.solo) && (
          <button onClick={() => act("pause", !s.paused)}>{s.paused ? "Obnovit" : "Pauza"}</button>
        )}
      </div>
      {s.paused ? (
        <article>
          <h1>Přestávka</h1>
          <p>Postup je uložený.</p>
        </article>
      ) : (
        <>
          {street ? (
            <Streets key={s.shore.step} s={s} act={act} posting={posting} movement={movement} error={error} />
          ) : (
            <Scene key={s.shore.step} s={s} act={act} show={show} />
          )}
          {m?.insight && (
            <div className="odHint">
              <span>{m.insight}</span>
              {m.shortcut && <button onClick={() => act("shortcut")}>Prověřit na dálku</button>}
              <button onClick={() => act("hide")}>×</button>
            </div>
          )}
          {error && !street && (
            <div role="alert" className="shAlert">
              {error}
            </div>
          )}
        </>
      )}
      <Terminal {...{ s, act, panel, show, leave, sound, toggle }} />
    </main>
  );
}
