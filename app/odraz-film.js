import { StreetLayer } from "./odraz-motion";
import { useEffect, useState } from "react";
import { filmFor } from "./odraz-cuts";

const city = ["/odraz/wide.webp", "/odraz/close.webp"];
const first = ["/odraz/places.webp", "/odraz/faces.webp"];

// Each plate stays still. Animate the light, weather and machinery in front of it.
function Atmosphere({ shot, detail }) {
  const ash = shot === 4 && !detail;
  const cold = shot === 3 || shot === 5;
  return (
    <svg viewBox="0 0 683 383" aria-hidden="true">
      {!detail && shot === 0 && (
        <g fill="none" stroke="#fff9ce" strokeLinecap="round">
          {Array.from({ length: 16 }, (_, i) => (
            <path
              className="odGlint"
              key={i}
              style={{ animationDelay: -i * 0.24 + "s" }}
              d={`M${300 + i * 21} ${230 + ((i * 9) % 48)}h${5 + (i % 6) * 3}`}
              strokeWidth={(i % 3) + 1}
            />
          ))}
        </g>
      )}
      {!detail && [1, 2, 5].includes(shot) && (
        <g transform={["", "translate(437 152)", "translate(505 68)", "", "", "translate(342 169)"][shot]}>
          <g className="odIris" fill="none" stroke="#9afff8">
            <circle r={shot === 2 ? 24 : shot === 1 ? 85 : 139} strokeWidth="2" strokeDasharray="3 7 28 24" />
            <circle r={shot === 2 ? 19 : shot === 1 ? 73 : 116} strokeWidth="5" strokeDasharray="1 9" />
          </g>
        </g>
      )}
      {!detail && shot === 3 && (
        <g stroke="#c1ffff" fill="none" strokeWidth="2">
          {[120, 200, 273, 343, 411, 482, 556].map((x, i) => (
            <path
              key={x}
              className="odBeat"
              style={{ animationDelay: i * 0.25 + "s" }}
              d={`M${x - 27} 217h15l4 -5 5 18 5 -34 4 21h19`}
            />
          ))}
        </g>
      )}
      {ash && <path className="odBlackout" fill="#030f20" d="M0 0H683V383H0Z" />}
      <g fill={ash ? "#ff985d" : cold ? "#b8ffff" : "#ffe6a4"}>
        {Array.from({ length: 26 }, (_, i) => (
          <circle
            className="odMote"
            key={i}
            cx={(i * 179 + 17) % 683}
            cy={38 + ((i * 61) % 345)}
            r={(i % 4) * 0.53 + 0.5}
            style={{ animationDelay: -(i % 10) * 0.75 + "s", animationDuration: 4 + (i % 6) + "s" }}
          />
        ))}
      </g>
    </svg>
  );
}

const interviews = {
  12: [
    [
      "Jonovi · Měli jsme vůbec na výběr?",
      "Jon · „Když jste se poprvé sešli, oddechl jsem si. A pak mi došlo, že jsem přesně jako ona. Taky jsem vám přichystal správnou cestu.“",
    ],
    [
      "Ledě · Proč zrovna my?",
      "Leda · „Každý z vás si všiml jiné chyby. Zajímalo mě, co uděláte, až si je navzájem ukážete. A toho jsem se taky bála.“",
    ],
  ],
  13: [
    [
      "Terenovi · Koho chrání zavřený most?",
      "Teren · „Jednou jsem nechal dav projít. Pamatuju si jména těch, co se z druhé strany nevrátili.“",
    ],
    [
      "Simě · Otevřela bys ho?",
      "Sima · „Slyšíš tu sanitku? Sedni si na chvíli vedle toho člověka vzadu. Pak se mě zeptej znovu.“",
    ],
  ],
};
function Sequence({ film, read, memory, personal }) {
  const { shot, lines, place, title } = film;
  const frames = shot < 6 ? first : city;
  const cell = shot < 6 ? shot : shot - 6;
  const columns = shot < 6 ? 2 : 3;
  const [alternate, flip] = useState(false),
    [take, restart] = useState(0),
    [paused, pause] = useState(false),
    [loaded, load] = useState(0),
    [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    frames.forEach((url, i) => {
      const image = new Image();
      image.onload = () => {
        if (active) load((mask) => mask | (1 << i));
      };
      image.onerror = () => {
        if (active) fail(true);
      };
      image.src = url;
    });
    return () => {
      active = false;
      window.speechSynthesis?.cancel();
    };
  }, [frames]);
  return (
    <div className="odSequence" data-missing={failed || undefined}>
      <div
        key={take}
        className="odFrame"
        data-running={loaded === 3 && !paused ? "yes" : "no"}
        data-shot={shot}
        data-alternate={alternate ? "yes" : "no"}
      >
        {(shot === 4 ? [1, 0] : [0, 1]).map((index, k) => (
          <div
            key={index}
            className={"odPlate " + (k ? "odSecond" : "odFirst")}
            style={{
              backgroundImage: `url(${frames[index]})`,
              backgroundSize: columns * 100 + "% 300%",
              backgroundPosition:
                ((cell % columns) * 100) / (columns - 1) + "% " + Math.floor(cell / columns) * 50 + "%",
              visibility: loaded & (1 << index) ? "visible" : "hidden",
            }}
          >
            <Atmosphere shot={shot} detail={index === 1} />
          </div>
        ))}
        {[7, 10, 14].includes(shot) && <StreetLayer rain={shot === 7} />}
        <div className="odVignette" />
        <div className="odFilmTime">
          <i />
        </div>
      </div>
      <div className="odCaptions">
        <small>{place}</small>
        <h1>{title}</h1>
        <p>{lines[0]}</p>
        <p>{lines[1]}</p>
        {personal && (memory || interviews[shot]) && (
          <details className="odFlash">
            <summary>
              {shot === 12 ? "Vzpomínka a otázky" : memory ? "Moje vzpomínka" : "Zeptat se zakladatelů"}
            </summary>
            {memory && (
              <>
                <strong>{memory[0]}</strong>
                <p>{memory[1]}</p>
                <p>
                  {shot === 12 && "HARMONY · "}
                  {memory[2]}
                </p>
              </>
            )}
            {interviews[shot]?.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </details>
        )}
        <div className="odRow">
          <button className="odFreeze" aria-pressed={paused} onClick={() => pause(!paused)}>
            {paused ? "Spustit obraz" : "Pozastavit obraz"}
          </button>
          <button className="odFlip" onClick={() => flip(!alternate)}>
            {alternate ? "První záběr" : "Druhý záběr"}
          </button>
          <button
            className="odRepeat"
            onClick={() => {
              pause(false);
              restart(take + 1);
            }}
          >
            Přehrát znovu
          </button>
          <button onClick={() => read(lines.join(" "))}>Přečíst nahlas</button>
        </div>
      </div>
    </div>
  );
}

export function Screen({ s, act, read, posting }) {
  const a = s.arc,
    me = s.players[s.me],
    pending = s.players.filter((p) => !p.ready && !p.away);
  const offline = pending.filter((p) => !p.online);
  return (
    <section className="odFeature">
      <Sequence film={filmFor(a.cut)} read={read} memory={a.memory} personal={!!me} />
      <div className="odFilmControls">
        {!s.solo && (
          <span>
            {pending.length
              ? s.admin
                ? "Čekáme · " + pending.map((p) => p.name).join(", ")
                : "Dočteno · " +
                  s.players.filter((p) => p.ready).length +
                  " / " +
                  s.players.filter((p) => !p.away).length
              : "Všichni mají dočteno"}
          </span>
        )}
        {s.admin &&
          offline.map((p) => (
            <button
              key={s.players.indexOf(p)}
              disabled={posting || s.players.filter((p) => !p.away).length === 1}
              onClick={() => {
                if (confirm("Dokončit tuto scénu bez hráče " + p.name + "?"))
                  act("away", s.players.indexOf(p));
              }}
            >
              Odpojeno · {p.name}
            </button>
          ))}
        {s.admin ? (
          <button className="shGo" disabled={posting || !a.ready} onClick={() => act("next")}>
            Pokračovat společně
          </button>
        ) : me && !me.away ? (
          <button
            className={me.ready ? "" : "shGo"}
            disabled={posting}
            onClick={() => act(me.ready ? "reading" : "ready")}
          >
            {s.solo ? "Pokračovat ve hře" : me.ready ? "Ještě čtu" : "Mám dočteno"}
          </button>
        ) : (
          <span>{me ? "Vrátíš se v další kapitole." : "Pokračování řídí hostitel."}</span>
        )}
      </div>
    </section>
  );
}

export function Archive({ clips, read }) {
  const [chosen, select] = useState(null);
  return (
    <section className="odReplays">
      <h2>Filmové scény</h2>
      <div className="odRow">
        {clips.map((key) => (
          <button key={key} aria-pressed={key === chosen} onClick={() => select(chosen === key ? null : key)}>
            {filmFor(key).title}
          </button>
        ))}
      </div>
      {chosen && <Sequence key={chosen} film={filmFor(chosen)} read={read} />}
    </section>
  );
}
