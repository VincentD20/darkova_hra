import { Walker } from "./odraz-motion";
import { useState } from "react";
import { Avatar } from "./crew";

// The same shop window frames both choices. The two paths never converge.
export function Crossroads({ last }) {
  return (
    <svg className="odFork" viewBox="0 0 760 240" aria-label="Dítě u výlohy před dvěma cestami" role="img">
      <defs>
        <linearGradient id="glass" x2="0" y2="1">
          <stop stopColor="#406379" />
          <stop offset="1" stopColor="#112739" />
        </linearGradient>
        <linearGradient id="dawn" x2="0" y2="1">
          <stop stopColor="#855974" />
          <stop offset="1" stopColor="#ffd489" />
        </linearGradient>
      </defs>
      <path fill="url(#dawn)" d="M0 0H760V160H0Z" />
      <circle fill="#ffefba" cx="179" cy="72" r="44" />
      {Array.from({ length: 26 }, (_, i) => (
        <g key={i} transform={"translate(" + i * 31 + " " + (20 + ((i * 37) % 85)) + ")"}>
          <rect width="29" height="139" rx="8" fill={i % 2 ? "#54495e" : "#5c596b"} />
          <path d="M6 17H22 M6 29H22 M7 39H16" stroke="#ebaf7a" strokeWidth="4" />
        </g>
      ))}
      <path fill="#142938" d="M0 128H760V240H0Z" />
      <path d="M0 120Q290 146 380 205Q510 150 760 120" stroke="#986c63" strokeWidth="36" fill="none" />
      <path d="M0 125Q290 150 380 210Q510 155 760 125" stroke="#ffa369" strokeWidth="2" fill="none" />
      <rect
        x="272"
        y="12"
        width="216"
        height="150"
        rx="8"
        fill="url(#glass)"
        stroke="#d4ae77"
        strokeWidth="4"
      />
      <path d="M277 50L320 16H343L277 78M338 158L483 32V62L368 158" fill="#abe1e726" />
      {last === "C" && (
        <path d="M325 173L125 134L137 146M125 134L143 128" fill="none" stroke="#ffe590" strokeWidth="5" />
      )}
      {(!last || last === "A" || last === "C") && (
        <path d="M435 173L635 134L623 146M635 134L617 128" fill="none" stroke="#ffe590" strokeWidth="5" />
      )}
      {[false, true].map((mirror) => (
        <g
          key={String(mirror)}
          transform={mirror ? "translate(380 126)" : "translate(380 181) scale(1.37)"}
          opacity={mirror ? 0.45 : 1}
        >
          <g className={last ? "odChild odLastStep" : "odChild"}>
            <g transform="translate(0 13) scale(1.45)">
              <Walker child mirror={mirror} />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
export function Scenery({ art, actor, last }) {
  if (art === "fork") return <Crossroads last={last} />;
  return (
    <div className="odSky" style={{ backgroundImage: "url(/shore/luma/" + art + ".svg)" }}>
      {actor != null && (
        <svg viewBox="-35 -24 70 50" aria-hidden="true">
          <Avatar i={actor} />
        </svg>
      )}
    </div>
  );
}

export function Fragments({ s, act }) {
  const [selected, select] = useState(null);
  const { photo, reflection } = s.arc;
  return (
    <section className="odBox">
      <small>Společný snímek · volitelný důkaz</small>
      <p>
        {reflection || "Vyměň dva díly dotykem. Spoj hrany výlohy a zkontroluj, kolik lidí se v ní odráží."}
      </p>
      <div className="odPhoto">
        {photo.tiles.map((tile, k) => (
          <button
            key={k}
            aria-label={"Dílek " + (k + 1)}
            aria-pressed={selected === k}
            disabled={!s.arc.mine || !!reflection}
            onClick={() => {
              if (selected == null || k === selected) select(selected === k ? null : k);
              else act("tiles", [selected, k, photo.version]);
            }}
          >
            <svg
              viewBox={(tile % 3) * 120 + " " + Math.floor(tile / 3) * 110 + " 120 110"}
              aria-hidden="true"
            >
              <rect width="360" height="220" fill="#604866" />
              <path d="M5 61L322 5H355V165L5 210Z" fill="#285572" stroke="#f8c986" strokeWidth="7" />
              <path d="M12 181L207 31L236 25L22 198Z M219 176L352 68V88L241 176Z" fill="#ffffff1f" />
              <path d="M63 51V202M300 10V170" stroke="#c98871" strokeWidth="5" />
              <circle cx="312" cy="48" r="23" fill="#ffd58d" />
              {[99, 170, 247].map((x, i) => (
                <g
                  key={i}
                  transform={"translate(" + x + " " + (146 - i * 8) + ") scale(2.2)"}
                  opacity={i === 1 ? 0.4 : 1}
                >
                  <Avatar i={[0, 4, 1][i]} />
                </g>
              ))}
              <path d="M2 91L360 33M15 176L350 136" stroke="#ffedd777" strokeWidth="3" fill="none" />
            </svg>
          </button>
        ))}
      </div>
    </section>
  );
}
