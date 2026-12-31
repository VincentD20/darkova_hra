import { cityNews, cityPhase, services, feed } from "./odraz-city";
import { Era } from "./odraz-motion";
import { Screen, Archive } from "./odraz-film";

import { Sunset, LastBroadcast } from "./odraz-sunset";
import Station from "./odraz-rescue";
import { Register, Editions } from "./odraz-hall";
import Live, { Signal } from "./odraz-live";
import { Restore, Playback, Letters, Replies } from "./odraz-projection";
import Desk from "./odraz-desk";
import { Workroom } from "./odraz-room";
import { jobs } from "./odraz-work";
import { initialTurns, localCircuit, ports } from "./odraz-circuit";
import Atlas from "./odraz-atlas";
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
          {!p.online &&
            !p.away &&
            s.admin &&
            s.arc.ch < 23 &&
            s.players.filter((x) => !x.away).length > 1 && (
              <button
                onClick={() =>
                  confirm(
                    s.arc.casting
                      ? p.name +
                          " je offline. Ponechat hráči vybranou postavu, případně mu po výběru ostatních rezervovat volnou?"
                      : "Pokračovat bez hráče " + p.name + " do konce této kapitoly?",
                  ) && act("away", i)
                }
              >
                {s.arc.casting ? "Rezervovat místo" : "Pokračovat bez hráče"}
              </button>
            )}
        </span>
      ))}
    </div>
  );
}

function objective(s) {
  const a = s.arc,
    m = a.mine,
    p = s.players[s.me];
  if (a.casting) return "Vyber postavu a potvrď volbu.";
  if (a.film) return "Prolistuj úvod a potvrď, že máš přečteno.";
  if (a.ch === 23) return "Podívej se, jak se rozhodnutí skupiny promítla do konce.";
  if (p?.away) return "Do hry se vrátíš v příští kapitole.";
  if (a.paths) return "Rozdělte se. Každou cestu musí někdo prozkoumat.";
  if (s.field?.active) return s.field.hint;
  if (p?.ready) return "Potvrzeno. Ostatní mají čas dočíst.";
  if (a.restoring)
    return m?.reel?.solved
      ? "Pomoz ostatním s jejich předlohou."
      : "Podle předlohy nastav loď a světla na své pásce.";
  if (a.projection && !a.projection.last) return "Prohlédni si všechny tři záběry.";
  if (m?.work) return jobs[p.avatar].goal;
  if (m?.board) return a.jobs20[m.board.kind];
  if (m?.task && !m.solved) return m.task.title;
  if (m?.choice && !m.chosen) return m.choice[0];
  if (a.guide) return a.guide + " doprovází Adu na náměstí.";
  if (a.vote && !a.vote.result)
    return a.vote.sent
      ? "Hlas uložen. Počkej na ostatní."
      : a.vote.round === 3
        ? "Rozhoduje " + s.players[a.vote.delegate].name + "."
        : a.vote.question;
  if (!p?.done && p) return "Ostatní dokončují své části úkolu.";
  return p ? "Po dočtení potvrď postup." : "Počkejte na potvrzení všech hráčů.";
}

function Progress({ a }) {
  if (!a.teamTask) return null;
  const { done, total } = a.teamTask;
  return (
    <div className="odProgress">
      <span>
        {total === 1 ? "Úkol" : "Hotovo ve skupině"} · {done}/{total}
      </span>
      <progress value={done} max={total} aria-label="Dokončené úkoly" />
    </div>
  );
}
function CityReport({ a }) {
  const events = cityNews(a);
  const [phase, label] = cityPhase(a.ch);
  return (
    <section className="odReport" aria-label="Stav města">
      <small>
        Den {a.day} · {a.act}
      </small>
      <h2>{label}</h2>
      <p>
        {a.ch === 20 && !a.feeds
          ? "Oprava připraví stanici k provozu. O přívodu proudu rozhodnete společně po opravách."
          : a.feeds
            ? "Které služby mají proud a odkud?"
            : phase === "split"
              ? "Průchod přes střed města je uzavřený. Mapa vede kolem zábran."
              : phase === "founders"
                ? "Otevřel se přístup do komplexu Vyvolených."
                : "HARMONY doporučuje trasu. Po městě můžeš jít i vlastní cestou."}
      </p>
      {a.links && (
        <ul>
          {services.map((name, i) => {
            const station = a.stations?.[i];
            const status = a.feeds
              ? feed[a.feeds[i]]
              : !station?.total
                ? "Řeší místní tým"
                : station.done === station.total
                  ? "Opraveno"
                  : "Opravy · " + station.done + "/" + station.total;
            return (
              <li key={name} data-link={a.links[i]}>
                <b>{name}</b>
                <span>{status}</span>
              </li>
            );
          })}
        </ul>
      )}
      {events.length > 0 && (
        <details>
          <summary>Dopady rozhodnutí · {events.length}</summary>
          {events.map(([title, text]) => (
            <p key={title}>
              <b>{title}</b> · {text}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
function Notebook({ s, act }) {
  const { mine, shared, ch } = s.arc;
  const [query, search] = useState("");
  const [filter, select] = useState("Vše");
  const normalize = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const entries = mine.notes.map((text, index) => {
    const n = mine.noteChapters[index];
    const published = shared.some(item => item.i === s.me && item.text === text);
    const label = n === 0 ? "Vzpomínka" : n < 0 ? "Rozhovor" : "Důkaz";
    return { text, index, n, published, label };
  }).reverse().filter(({ text, n, published, label }) =>
    (filter === "Vše" || (filter === "Sdílené" ? published : !published)) &&
    normalize(label + " kapitola " + Math.abs(n) + " " + text).includes(normalize(query.trim())));
  if (!mine.notes.length) return null;
  return (
    <details className="odNotebook" open>
      <summary>Moje zápisky · {mine.notes.length}</summary>
      <input type="search" aria-label="Hledat v zápiscích" placeholder="Hledej slovo nebo kapitolu"
        value={query} onChange={event => search(event.target.value)} />
      <div className="odRow">
        {["Vše", "Soukromé", "Sdílené"].map(x =>
          <button key={x} aria-pressed={x === filter} onClick={() => select(x)}>{x}</button>)}
      </div>
      {!entries.length && <p>Žádný zápisek neodpovídá výběru.</p>}
      {entries.map(({ index, text, n, label, published }) => (
        <section key={index} className="odBox">
          <small>{label} {n !== 0 && "· Kapitola " + Math.abs(n)} · {published ? "Sdíleno" : "Jen pro mě"}</small>
          <p>{text}</p>
          <div className="odRow">
            <button onClick={() => read(text)}>Přečíst nahlas</button>
            {n > 0 && n < ch && ch < 23 && !published && !s.paused && (
              <button onClick={() => {
                if (window.confirm("Sdílet tento zápisek se všemi hráči i na TV? Zůstane ve společném deníku.")) act("publishNote", n);
              }}>Sdílet důkaz</button>
            )}
          </div>
        </section>
      ))}
    </details>
  );
}

function Terminal({ navigate, s, act, panel, show, leave, sound, toggle }) {
  const ref = useRef(null);
  const [reduced, reduce] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.motion === "off") document.documentElement.dataset.motion = "off";
    } catch {}
    reduce(document.documentElement.dataset.motion === "off");
  }, []);
  const player = s.players[s.me];
  const target = s.field?.active && player ? s.field.sites[0] : null;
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
    <dialog
      ref={ref}
      className="odTerminal"
      data-atlas={panel === "Mapa" ? "" : undefined}
      onCancel={() => show(null)}
    >
      <div className="odRow">
        <small>{panel === "Mapa" ? "Mapa · " + a.mission : "Metropolis · " + s.code}</small>
        <button onClick={() => show(null)}>Zavřít ×</button>
      </div>
      <div className="odRow">
        {["Deník", "Úkoly", "Mapa", "Zprávy", "Kontakty", "Skupina", "Nastavení"].map((x) => (
          <button key={x} aria-pressed={x === panel} onClick={() => show(x)}>
            {x}
            {x === "Zprávy" && m?.letters?.length > 0 ? " · " + m.letters.length : ""}
          </button>
        ))}
      </div>
      {panel === "Úkoly" && (
        <>
          <small>
            Mise {a.number} z 9 · Den {a.day}
          </small>
          <h2>{a.mission}</h2>
          <div className="odBox">
            <strong>{a.title}</strong>
            <p>{objective(s)}</p>
            <Progress a={a} />
          </div>
          {a.bakery && <button onClick={() => show("Mapa")}>Pekárna · {a.bakery.text}</button>}
          {m?.item && <p>V batohu · {m.item}</p>}
          {target && <button onClick={() => show("Mapa")}>Cíl · {target.name}</button>}
          <Party s={s} act={act} />
        </>
      )}
      {panel === "Zprávy" && (
        <>
          <Letters s={s} />
          <h2>HARMONY</h2>
          {!m?.messages?.length && <p>Soukromá doporučení uvidíš na svém zařízení po setkání s HARMONY.</p>}
          {m?.messages
            ?.slice()
            .reverse()
            .map(([ch, msg]) => (
              <section className="odBox" key={ch}>
                <small>
                  Kapitola {ch} · {ch === 6 ? "Srovnání voleb" : "Soukromá zpráva"}
                </small>
                <p>{msg}</p>
                <button onClick={() => read(msg)}>Přečíst nahlas</button>
              </section>
            ))}
          {a.ping && <p>{a.ping.text}</p>}
        </>
      )}
      {panel === "Kontakty" && (
        <>
          <h2>Lidé ve městě</h2>
          {a.contacts?.map(([name, note]) => (
            <section className="odBox" key={name}>
              <strong>{name}</strong>
              <p>{note}</p>
            </section>
          ))}
          {!a.contacts?.length && (
            <p>Po setkáních tu najdeš jména a vztahy. Na mapě můžeš oslovit lidi s bublinou nad hlavou.</p>
          )}
        </>
      )}
      {panel === "Deník" && (
        <>
          {a.bulletin && <CityReport a={a} />}
          {a.clips?.length && <Archive key={s.shore.step} s={s} read={read} />}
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
              {m.interviews?.length > 0 && (
                <details className="odInterviews">
                  <summary>Moje rozhovory · {m.interviews.length}</summary>
                  {[...m.interviews].reverse().map(({ name, ch, question, answer }, idx) => (
                    <details key={idx}>
                      <summary>
                        {name} · {ch}. kapitola
                        <br />
                        {question}
                      </summary>
                      <p>{answer}</p>
                      <button onClick={() => read(answer)}>Přečíst odpověď</button>
                    </details>
                  ))}
                </details>
              )}
              <Notebook s={s} act={act} />
            </>
          )}
          <h2>Společné důkazy</h2>
          {!a.shared.length && <p>Sem se dostanou jen stopy, které někdo ukáže skupině.</p>}
          {a.shared.slice().reverse().map(({ i, text, ch }, k) => (
            <p key={k}>
              <strong>{s.players[i].role}</strong>{ch && " · Kapitola " + ch} · {text}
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
        <Atlas
          key={a.deck}
          s={s}
          go={(dest) => {
            show(null);
            navigate(dest);
          }}
        />
      )}
      {panel === "Nastavení" && (
        <>
          <p>
            WASD nebo šipky · pohyb　E · interakce　Q · schopnost　R · přivolat pomoc　Tab · deník　M · mapa
          </p>
          <p>Postup se ukládá automaticky. {s.solo
            ? "Ve zkoušce pokračuj ve stejném prohlížeči."
            : "Vstup na jiném zařízení vyžaduje osobní kód z čekárny."}</p>
          <div className="odRow">
            <button aria-pressed={reduced} onClick={() => {
              const mode = reduced ? "on" : "off";
              document.documentElement.dataset.motion = mode;
              reduce(!reduced);
              try { localStorage.motion = mode; } catch {}
            }}>Omezit animace · {reduced ? "ano" : "ne"}</button>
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
            disabled={!me || me.ready || me.away || seat >= 0}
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
  // Reading is local to this tab. Changing slides must not queue network
  // requests or advance another player's screen.
  const key = "odrazIntro:" + s.code + ":" + s.me;
  const [local, turn] = useState(() => {
    if (s.me < 0) return 0;
    if (s.players[s.me]?.ready) return s.arc.film.length - 1;
    try {
      const n = Number(sessionStorage.getItem(key));
      return Number.isInteger(n) && n >= 0 && n < s.arc.film.length ? n : 0;
    } catch {
      return 0;
    }
  });
  const page = s.me < 0 ? s.arc.frame : local;
  const go = (n) => (s.admin ? act("frame", n) : turn(n));
  const film = s.arc.film,
    [art, title, line] = film[page];
  const last = page === film.length - 1;
  useEffect(() => {
    if (s.me < 0) return;
    setDone(last);
    try {
      sessionStorage.setItem(key, String(page));
    } catch {}
  }, [key, page, last, s.me, setDone]);
  const actor = page >= 4 && !last ? s.players.find((p) => title.startsWith(p.role))?.avatar : null;
  return (
    <>
      {page < 4 ? (
        <Era index={page} label={title} />
      ) : actor != null ? (
        <Workroom role={actor} />
      ) : (
        <Scenery art={art} />
      )}
      <small>
        Prolog　/　{page + 1} z {film.length}
      </small>
      <h1>{title}</h1>
      <p className="shLine">{line}</p>
      <div className="odRow">
        {(s.admin || s.me >= 0) && (
          <button
            onClick={() => {
              window.speechSynthesis?.cancel();
              go(page - 1);
            }}
            disabled={!page || s.players[s.me]?.ready}
          >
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

function Bypass({ act }) {
  const [turns, setTurns] = useState(initialTurns);
  const { powered, connected } = localCircuit(turns);
  const dirs = ["nahoru", "doprava", "dolů", "doleva"];
  return (
    <section className="odBox">
      <h2>Místní okruh</h2>
      <p>
        Otáčej dílky. Veď proud od levé šipky k pravé kolem vypnutého jádra. Zlatá ukazuje, kam už proud teče.
      </p>
      <div className="odCircuit">
        <span>→</span>
        <div>
          {turns.map((rotation, index) => {
            if (index === 4) return <span key={index}>Jádro</span>;
            const pins = ports(index, rotation);
            return (
              <button
                key={index}
                data-live={powered.includes(index) || undefined}
                aria-label={
                  "Otočit dílek " +
                  (index + 1) +
                  ", " +
                  pins.map((x) => dirs[x]).join(" a ") +
                  (powered.includes(index) ? ", pod proudem" : "")
                }
                onClick={() => setTurns(turns.map((r, j) => (index === j ? (r + 1) % 4 : r)))}
              >
                <svg viewBox="0 0 50 50" aria-hidden="true">
                  {pins.map((pin) => (
                    <path
                      key={pin}
                      d="M25 25V0"
                      transform={"rotate(" + pin * 90 + " 25 25)"}
                      stroke="currentColor"
                      strokeWidth="7"
                    />
                  ))}
                  <circle cx="25" cy="25" r="6" fill="currentColor" />
                </svg>
              </button>
            );
          })}
        </div>
        <span>→</span>
      </div>
      <p role="status">
        {connected
          ? "Místní zdroj napájí výstup. Můžeš vypnout řízení."
          : powered.length
            ? "Proud končí na dílku " + (powered.at(-1) + 1) + "."
            : "Začni u levé šipky."}
      </p>
      <button className="shGo" disabled={!connected} onClick={() => act("solve", { bypass: turns })}>
        Odpojit řízení
      </button>
    </section>
  );
}
function verifyClue(tool, slots) {
  if (!tool) return null;
  const [a, b] = tool[1].map(card => slots.indexOf(card));
  if (a < 0 || b < 0) return null;
  const end = slots.length - 1;
  return [
    b === a + 1, a === 0, a === end, b === a + 2, Math.abs(a - b) === 1,
    a > 0 && a < end && b > 0 && b < end, b === a + end - 1,
  ][tool[3]];
}

function Evidence({ task, act }) {
  const [slots, fill] = useState(() => Array(task.count).fill(null));
  const [target, focus] = useState(0);
  const { notes, tool } = task.evidence;
  const match = verifyClue(tool, slots);
  function place(card) {
    const next = slots.slice();
    const old = next.indexOf(card);
    if (old >= 0) next[old] = next[target];
    next[target] = card;
    fill(next);
    const empty = next.indexOf(null);
    focus(empty < 0 ? target : empty);
  }
  return (
    <section className="odBox odEvidence">
      <h2>{task.title}</h2>
      {notes.map(note => <p key={note}>{note}</p>)}
      <small>Vyber pozici a potom kartu. Obsazené karty se prohodí.</small>
      <div className="odTimeline">
        {slots.map((card, j) => (
          <button key={j} aria-pressed={target === j} onClick={() => focus(j)}>
            <b>{j + 1}</b> {card === null ? "Přiložit důkaz" : task.labels[card]}
          </button>
        ))}
      </div>
      {tool && <div className="odClue" aria-live="polite">
        <strong>{tool[0]}</strong> · {tool[2]}
        <p>{tool[1].map(k => task.labels[k]).join([0, 3, 6].includes(tool[3]) ? " → " : " · ")}</p>
        {match !== null && <p>{match ? "✓ Tahle stopa sedí." : "Rozložení odporuje stopě. Přesuň zvýrazněné karty."}</p>}
        <button onClick={() => act("hide")}>Skrýt stopu</button>
      </div>}
      <div className="odCards">
        {task.labels.map((label, card) => (
          <button key={card} data-clue={tool?.[1].includes(card) || undefined}
            disabled={slots[target] === card} onClick={() => place(card)}>
            {slots.includes(card) && <b>{slots.indexOf(card) + 1} · </b>}{label}
          </button>
        ))}
      </div>
      <button className="shGo" disabled={slots.includes(null)} onClick={() => act("solve", slots)}>
        Ověřit časovou osu
      </button>
    </section>
  );
}

function Tape({ unit, act }) {
  const { power, cover, loose, left, right, version } = unit;
  const move = key => act("tape", [version, key]);
  const directions = ["nahoru", "doprava", "dolů", "doleva"];
  return (
    <section className="odBox odTape">
      <small>Servisní tunel · LUMEN</small>
      <h2>Vyjmi svůj díl pásky</h2>
      <p role="status">{power ? "Motor běží. Než otevřeš kryt, zastav ho." :
        cover ? "Motor stojí. Otevři kryt." : loose ? "Páska je volná. Připrav ji k převozu." :
        left || right ? "Srovnej obě rysky nahoru. Levá cívka otáčí oběma, pravá jen sama sebou." :
        "Obě rysky míří nahoru. Pásku můžeš bezpečně uvolnit."}</p>
      <div className="odDeck" data-closed={cover || undefined}>
        {["left", "right"].map((key, j) => {
          const value = j ? right : left;
          return <button key={key} disabled={cover || loose} onClick={() => move(key)}
            aria-label={(j ? "Pravá" : "Levá") + " cívka · " + directions[value]}>
            <span className="odWheel" style={{ transform: "rotate(" + value * 90 + "deg)" }} />
            {j ? "Pravá" : "Levá"} · {directions[value]}
          </button>;
        })}
      </div>
      <div className="odRow">
        {cover && <button disabled={!power} onClick={() => move("power")}>Napájení · {power ? "vypnout" : "vypnuto"}</button>}
        {cover && <button onClick={() => move("cover")}>Otevřít kryt</button>}
        {!cover && !loose && <button onClick={() => move("release")}>Uvolnit pásku</button>}
        {loose && <button className="shGo" onClick={() => move("pack")}>Uložit do pouzdra</button>}
      </div>
    </section>
  );
}

function Puzzle({ s, act }) {
  const [bypass, setBypass] = useState(false);
  const [seq, set] = useState([]);
  const { task: t, solved } = s.arc.mine;
  if (s.arc.mine.tape) return <Tape unit={s.arc.mine.tape} act={act} />;
  if (t.profiles) return <Register s={s} act={act} />;
  const relay = t.pattern && <Signal s={s} task={t} act={act} />;
  if (solved)
    return (
      <div className="odBox">
        <p>✓ {t.result}</p>
        {relay}
      </div>
    );
  if (t.evidence) return <Evidence task={t} act={act} />;
  const modes = s.arc.ch === 21 && (
    <div className="odRow">
      <button aria-pressed={!bypass} onClick={() => setBypass(false)}>
        Bezpečný postup
      </button>
      <button aria-pressed={bypass} onClick={() => setBypass(true)}>
        Zapojit ručně
      </button>
    </div>
  );
  if (bypass)
    return (
      <>
        {modes}
        <Bypass act={act} />
      </>
    );
  return (
    <>
      {modes}
      <section className="odBox">
        <h2>{t.title}</h2>
        {relay}
        <div className="odRow">
          {t.labels.map((x, k) => (
            <button
              key={k}
              className={t.pattern && !t.method ? "odSymbol" : ""}
              data-match={t.tool && (t.tool.mark === k || t.tool.allow?.includes(k)) || undefined}
              disabled={seq.includes(k) || seq.length === t.count || t.tool?.exclude === k}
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
    </>
  );
}
function Personal({ s, act }) {
  const a = s.arc,
    m = a.mine;
  if (!m) return null;
  if (a.escort === "family" || a.escort === "patrol") return null;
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
      {a.ch === 6 && (
        <div className="odBox">
          {m.memory ? (
            <>
              <small>Soukromá vzpomínka · {m.name}</small>
              <p>{m.memory}</p>
              <div className="odRow">
                <button onClick={() => read(m.memory)}>Přečíst nahlas</button>
                {!a.shared.some((x) => x.i === s.me && x.text === m.memory) && (
                  <button
                    onClick={() =>
                      confirm("Ukázat vzpomínku všem na TV i mobilech?") && act("share", "memory")
                    }
                  >
                    Svěřit se ostatním
                  </button>
                )}
              </div>
            </>
          ) : (
            <button onClick={() => act("remember")}>Přetočit pásku · koho se to dotklo?</button>
          )}
        </div>
      )}
      {a.ch === 6 && <Replies s={s} act={act} />}
      {(a.ch === 6 || a.ch === 10) && <Letters s={s} />}
      {m.advice && a.escort !== "walking" && (
        <div className="odBox odAdvice">
          <small>{a.ch === 6 ? "Doporučení → tvá skutečná volba" : "HARMONY"}</small>
          <p>{m.advice}</p>
          <button onClick={() => read(m.advice)}>Přečíst zprávu</button>
        </div>
      )}
      {m.core?.length > 0 && (
        <section className="odBox">
          <small>Poslední rozhovor · jen na tvém telefonu</small>
          {m.log && (
            <details>
              <summary>Doporučení a moje volby</summary>
              <p>{m.log}</p>
            </details>
          )}
          {m.core.map(({ prompt, answer }, id) =>
            answer ? (
              <div key={id} className="odBox odAdvice">
                <strong>{prompt}</strong>
                <p>{answer}</p>
                <button onClick={() => read(answer)}>Přečíst odpověď</button>
              </div>
            ) : (
              <button className="odOption" key={id} onClick={() => act("askCore", id)}>
                {prompt}
              </button>
            ),
          )}
        </section>
      )}
      {m.task && a.escort !== "walking" && <Puzzle s={s} act={act} />}
      {a.escort === "deciding" && m.solved && (
        <p>Stačí jeden průvodce. Jakmile všichni odpoví, jeden z dobrovolníků dovede Adu na náměstí.</p>
      )}
      {m.choice && (!m.task || m.solved) && a.escort !== "walking" && (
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
                {!m.chosen &&
                  (k === "file" ||
                    k === "wait" ||
                    (a.ch === 4 && k === (s.players[s.me].avatar % 2 ? "tell" : "accept"))) && (
                    <small className="odPick">HARMONY doporučuje</small>
                  )}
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
  const { ending, outcomes, mine, last, dedication, award, closing: f } = s.arc;
  const control = s.me >= 0 || s.admin;
  const waiting = s.players.filter((p) => !p.ready);
  const canSkip = waiting.length > 0 && waiting.every((p) => !p.online);
  const ready = s.players[s.me]?.ready;
  const turn = f?.page === 4 ? "Střih do tmy" : "Další scéna";
  if (f && !f.last)
    return (
      <section className="odEpilogue" key={f.page} aria-live="polite">
        {f.page === 0 ? (
          <Era index={4 + "ABCD".indexOf(f.code)} label={f.title} />
        ) : f.page === 1 ? (
          <Sunset code={f.code} lights={f.lights} />
        ) : f.broadcast ? (
          <LastBroadcast code={f.code} {...f.broadcast} />
        ) : (
          <Scenery
            art={f.art}
            actor={f.page === 3 && mine ? s.players[s.me].avatar : undefined}
            last={f.code}
          />
        )}
        <small>
          Den 42 · {f.page + 1} / {f.total}
          {s.admin ? " · ovládáš TV" : ""}
        </small>
        <h1>{f.title}</h1>
        {f.lines.map((line, k) => (
          <p key={k} className={k === 0 ? "shLine" : ""}>
            {line}
          </p>
        ))}
        {f.shared && (
          <div className="odReaders">
            <span>
              {s.players.length - waiting.length} / {s.players.length} dočteno
            </span>
            {s.admin && waiting.length > 0 && (
              <small>Čteme · {waiting.map((p) => p.name + (p.online ? "" : " (offline)")).join(", ")}</small>
            )}
            {!s.admin && (
              <small>
                {s.me < 0
                  ? "Scénu posune hostitel po potvrzení na telefonech."
                  : ready
                    ? "Čekáme na hostitele a ostatní."
                    : "Potvrď, až budeš mít dočteno."}
              </small>
            )}
          </div>
        )}
        <div className="odRow">
          {control && (!f.shared || s.admin) && f.page > 0 && (
            <button onClick={() => act("endingPage", f.page - 1)}>Zpět</button>
          )}
          <button onClick={() => read(f.lines.join(" "))}>Přečíst scénu</button>
          {f.shared && s.me >= 0 ? (
            <button
              className={ready ? "" : "shGo"}
              onClick={() => (ready ? act("endingWait", f.page) : act("endingPage", f.page + 1))}
            >
              {ready ? "Ještě čtu" : "Mám dočteno"}
            </button>
          ) : (
            control && (
              <button
                className="shGo"
                disabled={f.shared && waiting.length > 0 && !canSkip}
                onClick={() => {
                  if (f.shared && canSkip) {
                    if (
                      confirm(
                        "Posunout scénu bez potvrzení od odpojených hráčů? Po návratu uvidí aktuální scénu.",
                      )
                    )
                      act("endingSkip", f.page + 1);
                  } else act("endingPage", f.page + 1);
                }}
              >
                {f.shared && canSkip ? "Pokračovat bez odpojených" : turn}
              </button>
            )
          )}
        </div>
      </section>
    );
  return (
    <>
      {!f && (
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
        </>
      )}
      <h2 className={f ? "odCredits" : ""}>THE WORLD BEYOND THE LIE</h2>
      {f && control && (!f.shared || s.admin) && (
        <button onClick={() => act("endingPage", f.page - 1)}>Zpět k výloze</button>
      )}
      {dedication && <p className="shLine">{dedication}</p>}
      {award && (
        <div className="odBox">
          Dárek získává {s.players[award.winner].name} · {award.score} b.
          {!award.gift && award.options.length === 0 && (
            <p>{award.pending ? "Výherce si teď na telefonu vybírá dárek." : "Dárek domluvíte společně u stolu."}</p>
          )}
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
      {f?.recap && (
        <details className="odEchoes">
          <summary>Co změnila vaše rozhodnutí</summary>
          {f.recap.map(([title, text]) => (
            <section key={title}>
              <strong>{title}</strong>
              <p>{text}</p>
            </section>
          ))}
          <button onClick={() => read(f.recap.map(row => row.join(". ")).join(" "))}>Přečíst dopady</button>
        </details>
      )}
      <a
        href="/"
        onClick={() => {
          if (!s.solo) sessionStorage.removeItem(s.me < 0 && !s.admin ? "tv" : "game");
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
    <article className="odCut">
      {a.casting ? (
        <Cast s={s} act={act} />
      ) : a.film ? (
        <Film act={act} s={s} setDone={setDone} />
      ) : a.restoring ? (
        <>
          <Restore s={s} act={act} />
          <Progress a={a} />
        </>
      ) : m?.board ? (
        <Station s={s} act={act} />
      ) : m?.work ? (
        <Desk s={s} act={act} />
      ) : a.ch === 23 ? (
        <End s={s} act={act} />
      ) : paths ? (
        <>
          <small>{a.mission}　/　Rozdělení skupiny</small>
          <h1>{a.title}</h1>
          <p>
            {a.ch === 20 ? "Záchranné týmy potřebují náhradní články." : "Porovnejte nálezy z různých míst."}{" "}
            {s.solo
              ? "Vyber stanici, kde pomůžeš. Zbytek převezmou místní."
              : "Na každou cestu musí jít alespoň jeden z vás."}
          </p>
          <div className="odRow">
            {paths.map((name, k) => (
              <button key={k} aria-pressed={me?.route === k} disabled={!m} onClick={() => act("route", k)}>
                {name}
                {a.jobs20 && (
                  <>
                    <br />
                    {a.jobs20[k]}
                  </>
                )}
                <br />
                <small>
                  {all
                    .filter((p) => p.route === k)
                    .map((p) => p.name)
                    .join(" · ") || (s.solo ? "Vyrazit" : "Volná cesta")}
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
          {a.projection ? (
            <Playback s={s} act={act} read={read} />
          ) : (
            <>
              {a.ch === 1 && m ? <Workroom role={me.avatar} /> : <Scenery art={a.art} />}
              <small>
                {a.act} · Den {a.day} · Mise {a.number}/9
              </small>
              <h1>{a.title}</h1>
              {a.ch !== 1 || !m ? <p className="shLine">{a.text}</p> : null}
              <div className="odRow">
                <button onClick={() => read(a.ch === 1 && m?.note ? m.note : a.text)}>Přečíst scénu</button>
                {a.npc && m && (
                  <button onClick={() => setTalk(!talk)}>
                    {talk ? "Zavřít rozhovor" : "Oslovit · " + a.npc}
                  </button>
                )}
              </div>
              {talk && a.npc && (
                <p className="odBox">
                  {a.npc}　„{a.line}“
                </p>
              )}
              {a.voices?.map(([name, value, symbol, line, question, answer]) => (
                <details key={name}>
                  <summary>
                    {symbol} · {name} · {value}
                  </summary>
                  <p>{line}</p>
                  {m && (
                    <details>
                      <summary>{question}</summary>
                      <p>
                        {name}　„{answer}“
                      </p>
                      <button onClick={() => read(answer)}>Přečíst odpověď</button>
                    </details>
                  )}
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
            </>
          )}
          {(!a.projection || a.projection.last) && (
            <>
              {a.comparison && <p className="odBox">{a.comparison}</p>}
              {m?.copy === "private" && !me.ready && (
                <section className="odBox">
                  <small>Kopie z prvního dne</small>
                  <p>
                    {s.solo
                      ? "Porovnej původní záznam s páskou."
                      : "Dvě původní kopie můžete porovnat s páskou. Skupina uvidí tvé pracoviště, datum a kód pokynu."}
                  </p>
                  <button onClick={() => act("compare")}>
                    {s.solo ? "Porovnat s páskou" : "Sdílet údaje z kopie"}
                  </button>
                </section>
              )}
              {m?.copy === "shared" && !a.comparison && (
                <p>Kopie je uložená. Bez druhé můžete pokračovat i tak.</p>
              )}
              {a.photo && (
                <details>
                  <summary>Výloha · {a.reflection ? "Snímek obnoven" : "Dobrovolný důkaz"}</summary>
                  <Fragments key={a.photo.version} s={s} act={act} />
                </details>
              )}
              {a.discovery && !m && <p className="odBox">{a.discovery}</p>}
              {a.ch === 7 && a.vote?.result && (
                <p className="odBox">Zhasíná další čtvrť. Z neznámé linky se ozve „Tohle se stát nemělo.“</p>
              )}
              {!a.projection && (!a.escort || a.escort === "deciding") ? <Progress a={a} /> : null}
              {a.guide && <p>{a.guide} doprovází Adu. Postup můžeš sledovat na mapě.</p>}
              {a.stations && !a.vote && (
                <div className="odPeople">
                  {a.stations.map((x) => (
                    <span key={x.name} data-ready={x.total > 0 && x.done === x.total}>
                      {x.name} · {x.total ? x.done + "/" + x.total : "místní tým"}
                    </span>
                  ))}
                </div>
              )}
              {a.signal && (
                <div className="odCue" role="status">
                  <small>Na řadě</small>
                  <strong>
                    {s.players[a.signal.from].name} → {s.players[a.signal.to].name}
                  </strong>
                  <span>
                    {s.me === a.signal.from
                      ? "Teď předávej."
                      : s.me === a.signal.to
                        ? "Teď přijímej."
                        : "Počkejte, až dvojice dokončí přenos."}
                  </span>
                </div>
              )}
              {a.bulletins && !m && !a.vote && <Editions s={s} />}
              <Personal s={s} act={act} />
              <Live s={s} act={act} />
              {a.vote && <Ballot key={a.vote.round} s={s} act={act} />}
              {a.shared.length > 0 && (
                <button onClick={() => show("Deník")}>Společné důkazy · {a.shared.length}</button>
              )}
            </>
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
                {me && !a.restoring && (!a.projection || a.projection.last) && !m?.work && !m?.board && (
                  <button
                    className={me.ready ? "" : "shGo"}
                    disabled={!canReady && !(me.ready && !s.solo)}
                    onClick={() => act(me.ready ? "reading" : "ready")}
                  >
                    {me.ready
                      ? a.casting
                        ? "Změnit postavu"
                        : "Ještě čtu"
                      : a.casting
                        ? "Potvrdit postavu"
                        : s.solo
                          ? "Pokračovat →"
                          : "Mám přečteno"}
                  </button>
                )}
                {s.admin && (
                  <button
                    className="shGo"
                    disabled={!a.ready}
                    onClick={() => {
                      if (
                        a.film &&
                        a.frame < a.film.length - 1 &&
                        !confirm("Všichni mají dočteno. Přeskočit zbývající záběry na televizi?")
                      )
                        return;
                      act("next");
                    }}
                  >
                    {a.ready ? "Pokračovat společně →" : "Čekáme na všechny"}
                  </button>
                )}
                {!a.casting &&
                  !a.film &&
                  !a.projection &&
                  !a.restoring &&
                  !a.vote &&
                  !a.ready &&
                  all.some((p) => !p.done) &&
                  !a.guide &&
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
  const [waypoint, mark] = useState(null);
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
      const shot = a.closing ? s.shore.step + "-" + a.closing.page : s.shore.step;
      if (a.closing?.last) {
        fx.silence();
        last.current = shot;
        return;
      }
      fx.ambient(
        a.cut
          ? ({ hand: "river", patrol: "river", order: "works", awake: "works" }[a.cut] ?? "inside")
          : a.closing
            ? a.closing.page === 3
              ? "inside"
              : "river"
            : street
              ? a.deck === "city"
                ? "river"
                : a.deck === "tunnels" || a.deck === "chamber"
                  ? "works"
                  : "inside"
              : a.ch > 13
                ? "works"
                : "inside",
      );
      if (last.current !== shot)
        fx.cue(
          a.cut
            ? a.filmScene.cue
            : a.closing
              ? ["wake", a.closing.lights?.[2] ? "train" : "water", "paper", "switch", "glass"][
                  a.closing.page
                ]
              : "paper",
        );
      else if (m?.solved) fx.cue("switch");
      last.current = shot;
    } else fx.silence();
  }, [sound, s.paused, s.shore.step, street, m?.solved, a.deck, a.closing?.page]);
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
      if (e.code === "KeyM") show("Mapa");
      if (e.code === "KeyQ") document.querySelector(".odSkill")?.click();
      if (e.code === "KeyR") document.querySelector(".odPing")?.click();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    mark(null);
    window.scrollTo(0, 0);
    window.speechSynthesis?.cancel();
    show(null);
  }, [s.shore.step, a.closing?.page, a.projection?.page, a.escort === "family" || a.escort === "patrol"]);
  useEffect(() => {
    if (s.paused) window.speechSynthesis?.cancel();
  }, [s.paused]);
  return (
    <main
      className="shore od"
      data-city={a.bulletin ? cityPhase(a.ch)[0] : undefined}
      data-act={a.number > 6 ? 3 : a.number > 3 ? 2 : 1}
      data-street={street && !s.paused ? "" : undefined}
      data-film={a.cut && !s.paused ? "" : undefined}
    >
      <div className="shBar">
        <small>
          {a.mine?.name || (s.admin ? "Hostitel" : s.solo ? "Sólo" : me?.name || "Metropolis")} ·{" "}
          {a.ch ? "Mise " + a.number : "Odraz"}
        </small>
        {m &&
          a.ch > 0 &&
          a.ch < 21 &&
          !a.paths &&
          !s.paused &&
          (!a.projection || a.projection.last) &&
          !m.reel?.reference &&
          !m.reel?.solved &&
          !m.board?.ready &&
          !m.task?.evidence?.tool &&
          !m.task?.tool &&
          !(m.task?.profiles && (m.task.copy || m.solved)) && (
            <button className="odSkill" onClick={() => act("skill")} title={m.skill}>
              Q · {m.board ? "Vodítko" : m.reel || m.task?.profiles ? "Kopie" : m.skill}
            </button>
          )}
        {street && me && !s.paused && (
          <button className="odPing" onClick={() => act("ping")}>
            R · SOS
          </button>
        )}
        {street && (
          <button onClick={() => show("Mapa")} className="odMapKey">
            Mapa
          </button>
        )}
        {street && s.admin && s.players.some((p) => !p.online && !p.away) && (
          <button className="odOffline" onClick={() => show("Skupina")}>
            Odpojení · {s.players.filter((p) => !p.online && !p.away).length}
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
          {!!a.checkpoints?.length && (
            <details className="odBox">
              <summary>Vrátit hru na začátek kapitoly</summary>
              <p>Všichni se vrátí společně. Pozdější volby, body a objevy se zruší.</p>
              <div className="odRow">
                {a.checkpoints.slice().reverse().map(ch => (
                  <button key={ch} disabled={posting} onClick={() => {
                    if (window.confirm("Vrátit všechny na začátek kapitoly " + ch + "? Pozdější postup se ztratí."))
                      act("restore", ch);
                  }}>Kapitola {ch}</button>
                ))}
              </div>
            </details>
          )}
        </article>
      ) : (
        <>
          {a.cut ? (
            <Screen key={s.shore.step} {...{ s, act, read, posting }} />
          ) : street ? (
            <Streets
              read={read}
              waypoint={movement.following ? waypoint : null}
              key={s.shore.step}
              s={s}
              act={act}
              posting={posting}
              movement={{
                ...movement,
                navigate: (dest) => {
                  mark(null);
                  movement.navigate(dest);
                },
              }}
              error={error}
            />
          ) : (
            <Scene key={s.shore.step} s={s} act={act} show={show} />
          )}
          {m?.insight && (
            <div className="odHint">
              <span>{m.insight}</span>
              {m.divert && (
                <button className="odDivert" onClick={() => act("divert", !m.divert.active)}>
                  {m.divert.label}
                </button>
              )}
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
      <Terminal
        navigate={(dest) => {
          mark(dest);
          movement.navigate(null);
          movement.navigate(dest);
        }}
        {...{ s, act, panel, show, leave, sound, toggle }}
      />
    </main>
  );
}
