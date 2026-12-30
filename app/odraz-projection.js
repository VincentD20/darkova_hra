import { useState } from "react";
import { Harbor, lit, piers } from "./odraz-cinema";
import { Avatar } from "./crew";

function Slate({ data }) {
  const [dock, mask] = data;
  return (
    <span className="odSlate">
      Molo {piers[dock]} · svítí {lit(mask)}
    </span>
  );
}

export function Restore({ s, act }) {
  const reel = s.arc.mine?.reel;
  const [dock, move] = useState(1),
    [mask, switchTo] = useState(0);
  if (!reel)
    return (
      <section>
        <Harbor />
        <small>LUMEN · Projekční sál</small>
        <h1>Obnova pásky</h1>
        <p>
          Na telefonech máte předlohy pro ostatní. Popište si polohu lodi a rozsvícené lampy. Jakmile budou
          všechny snímky sedět, spustí se záznam.
        </p>
      </section>
    );
  const { solved, reference, other, source, clue, sent } = reel;
  return (
    <section className="odReel">
      <small>LUMEN　/　Stůl {s.me + 1}</small>
      <h2>{solved ? "Tvůj záběr je připravený" : "Srovnej záběr přístavu"}</h2>
      {clue && (
        <div className="odExchange">
          <strong>Pro {s.players[other].name}</strong>
          <Slate data={clue} />
          <button disabled={sent} onClick={() => act("transmit", other)}>
            {sent ? "Předloha odeslána" : "Poslat předlohu"}
          </button>
        </div>
      )}
      {solved ? (
        <p>{clue && !sent ? "Ještě můžeš poslat předlohu spoluhráči." : "Teď počkej na ostatní u stolů."}</p>
      ) : (
        <>
          {reference ? (
            <p className="odReference">
              Tvoje předloha　
              <Slate data={reference} />
            </p>
          ) : (
            <p>
              Tvoji předlohu má <strong>{s.players[source].name}</strong>. Zeptej se na molo a světla. Kopii
              najdeš i nahoře pod Q.
            </p>
          )}
          <Harbor dock={dock} mask={mask} />
          <div className="odRow">
            <button aria-label="Molo vlevo" disabled={dock === 0} onClick={() => move(dock - 1)}>
              ←
            </button>
            <b aria-live="polite">Molo {piers[dock]}</b>
            <button aria-label="Molo vpravo" disabled={dock === 2} onClick={() => move(dock + 1)}>
              →
            </button>
          </div>
          <div className="odLights">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                aria-label={"Lampa " + (i + 1)}
                aria-pressed={!!(mask & (1 << i))}
                onClick={() => switchTo(mask ^ (1 << i))}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <p>Šipkami posuň loď. Čísly rozsviť lampy podle své předlohy.</p>
          <button className="shGo" onClick={() => act("align", [dock, mask])}>
            Zkontrolovat záběr
          </button>
        </>
      )}
    </section>
  );
}

function Prediction({ s }) {
  const cast = s.players;
  return (
    <svg
      viewBox="0 0 480 210"
      className="odHarbor odPrediction"
      role="img"
      aria-label="Váš spis v projekčním sále"
    >
      <path fill="#202238" d="M0 0H480V210H0Z" />
      <path d="M26 0H460L430 210H60Z" fill="#ffca7833" />
      <path d="M40 11H440V198H40Z" fill="#f3d9a5" />
      <path d="M61 27H420M61 178H420" stroke="#984c41" strokeWidth="2" />
      <text y="53" x="240" fill="#654340" fontWeight="bold" letterSpacing="5" fontSize="16">
        PŘEDPOVĚĎ
      </text>
      <g>
        {cast.map((p, i) => (
          <g key={i} transform={"translate(" + (240 + (i - (cast.length - 1) / 2) * 51) + " 91) scale(1.47)"}>
            <Avatar i={p.avatar} />
          </g>
        ))}
      </g>
      <path d="M102 129H378M102 136H326" stroke="#6b5650" strokeWidth="3" strokeDasharray="36 3 12 3 32 4" />
      <g className="odSeal">
        <rect x="113" y="146" width="254" height="27" stroke="#983228" fill="#ebc68e" strokeWidth="2" />
        <text x="240" y="165" fontSize="15" fontWeight="bold" letterSpacing="2" fill="#983228">
          UPRAVIT NABÍDKU
        </text>
      </g>
    </svg>
  );
}

export function Playback({ s, act, read }) {
  const { page, title, text, last } = s.arc.projection;
  const me = s.players[s.me],
    control = s.admin || (me && !me.away && !me.ready);
  return (
    <section className="odPlayback" aria-live="polite">
      <div className="odFilmGate" key={page}>
        {last ? <Prediction s={s} /> : <Harbor page={page} />}
      </div>
      <small>
        LUMEN · {page + 1} / 3 {s.admin ? " · ovládáš TV" : ""}
      </small>
      <h2>{title}</h2>
      <p className="shLine">{text}</p>
      <div className="odRow">
        {control && page > 0 && <button onClick={() => act("screen", page - 1)}>Zpět</button>}
        <button onClick={() => read(text)}>Přečíst scénu</button>
        {control && !last && (
          <button className="shGo" onClick={() => act("screen", page + 1)}>
            Další záběr
          </button>
        )}
      </div>
    </section>
  );
}

export function Letters({ s }) {
  const letters = s.arc.mine?.letters;
  if (!letters?.length) return null;
  return (
    <section className="odBox">
      <small>{s.arc.ch === 10 ? "Před rozhodnutím doma" : "Soukromé odpovědi z kina"}</small>
      {letters.map(({ from, text }) => (
        <p key={from}>
          <strong>{s.players[from].role}</strong>　„{text}“
        </p>
      ))}
    </section>
  );
}
export function Replies({ s, act }) {
  return s.arc.mine?.replyTo?.map(({ i, text, answers }) => (
    <details key={i}>
      <summary>
        {s.players[i].role} · {answers ? "Odpovědět soukromě" : "Odpověď odeslána"}
      </summary>
      <p>{text}</p>
      {answers && (
        <>
          <small>Zprávu uvidí jen {s.players[i].name}</small>
          {answers.map((answer, id) => (
            <button className="odOption" key={id} onClick={() => act("reply", [i, id])}>
              {answer}
            </button>
          ))}
        </>
      )}
    </details>
  ));
}
