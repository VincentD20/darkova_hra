import { useState, useEffect } from "react";
import { colors } from "./game";

export function ViewTools({ s }) {
  const [full, setFull] = useState(false);
  const [error, setError] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    setSupported(!!document.fullscreenEnabled);
    const changed = () => setFull(!!document.fullscreenElement);
    changed();
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setError(false);
    } catch {
      setError(true);
    }
  }
  return (
    <div className="tools">
      {s.clue && (
        <details>
          <summary>Vzpomínka</summary>
          <p>{s.clue}</p>
        </details>
      )}
      {supported && (
        <button
          title={full ? "Ukončit celou obrazovku" : "Celá obrazovka"}
          aria-label={full ? "Ukončit celou obrazovku" : "Celá obrazovka"}
          onClick={toggle}
        >
          <svg width="20" height="20" viewBox="0 0 20 20">
            <path
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
              d={
                full
                  ? "M1 7H7V1M13 1V7H19M1 13H7V19M13 19V13H19"
                  : "M1 7V1H7M13 1H19V7M1 13V19H7M13 19H19V13"
              }
            />
          </svg>
        </button>
      )}
      {error && <aside>Prohlížeč nepovolil celou obrazovku.</aside>}
    </div>
  );
}
export function locationName({ x, y }) {
  if (y < 4) return "Central Plaza";
  if (y > 356) return x < 400 ? "Servis" : x < 800 ? "Aréna" : "Jádro";
  return ["Režie", "Studio", "Archiv", "Vysílač", "Laboratoř"][
    Math.floor(x / 240)
  ];
}
export function Radar({ s }) {
  return (
    <svg
      className="mini"
      viewBox="-20 -180 1240 720"
      aria-label="Přehled komplexu"
    >
      <path
        d="M0 -160H1200V520H0ZM0 0H1200M0 360H1200M240 0V360M480 0V360M720 0V360M960 0V360M400 360V520M800 360V520"
        stroke="#81adc5"
        strokeWidth="10"
        fill="#16293a"
      />
      {(s.done ? [840, 1080] : [620]).map((x) => (
        <circle
          key={x}
          cx={x}
          cy="180"
          r="52"
          stroke="#ffca58"
          fill="none"
          strokeWidth="18"
        />
      ))}
      {s.players.map((a, i) => (
        <circle
          key={i}
          cx={a.x}
          cy={a.y}
          r={i === s.me ? 37 : 22}
          stroke={i === s.me ? "white" : "none"}
          strokeWidth="12"
          fill={colors[i]}
        />
      ))}
    </svg>
  );
}
