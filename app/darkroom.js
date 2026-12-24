import { useState } from "react";
import { rooms, overlay, receipt } from "./negative";
export default function Darkroom({ bag, near, send, leave }) {
  const [pos, set] = useState([0, 0, 0]);
  const { seek, pieces, note, marks, developed, shared } = bag;
  const at = rooms[seek],
    holes = overlay(pos);
  const fit = marks && holes.every((v, i) => marks[i] === v);
  function slide(i, v) {
    const next = pos.slice();
    next[i] = v;
    set(next);
  }
  return (
    <section className="darkroom">
      <small>VEDLEJŠÍ PÁTRÁNÍ · S05 / S07</small>
      <h2>Prázdná židle</h2>
      {shared && (
        <p>✓ Kopie je u Rowana. Před hlasováním ji ukáže celé skupině.</p>
      )}
      {note && <blockquote role="status">{note}</blockquote>}
      {at && near && (
        <>
          <p>{at.hint}</p>
          <div className="objects">
            {at.places.map((label, i) => (
              <button
                key={i}
                className="outline"
                onClick={() => send("inspect", { choice: i })}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      {pieces !== 3 && (
        <>
          <p>
            Hledej před spuštěním hlavního terminálu. Nálezy z páté scény můžeš
            spojit i v sedmé.
          </p>
          {rooms.map((r, i) =>
            pieces & (1 << i) ? (
              <p key={i}>
                ✓ {r.object} · {r.name}
              </p>
            ) : i === seek && near ? null : (
              <button key={i} onClick={() => leave(i)}>
                Pátrat · {r.name}
              </button>
            ),
          )}
        </>
      )}
      {pieces === 3 && !developed && (
        <>
          <p>
            Překryj na negativu všechny červené značky otvory v šabloně.
            Posuvníky ji posunou do stran a nahoru či dolů.
          </p>
          <div className="negative">
            {Array.from({ length: 25 }, (_, i) => (
              <span
                key={i}
                data-hole={holes.includes(i)}
                data-match={holes.includes(i) && marks.includes(i)}
              >
                {marks.includes(i) ? "✦" : "·"}
              </span>
            ))}
          </div>
          {["Vodorovně", "Svisle"].map((text, i) => (
            <label key={text}>
              {text}
              <input
                type="range"
                min="0"
                max="2"
                value={pos[i + 1]}
                onChange={(e) => slide(i + 1, Number(e.target.value))}
              />
            </label>
          ))}
          <div className="objects">
            <button
              className="outline"
              onClick={() => slide(0, (pos[0] + 1) % 4)}
            >
              Otočit o 90°
            </button>
            <button
              disabled={!fit}
              onClick={() => send("develop", { position: pos })}
            >
              Vyvolat snímek
            </button>
          </div>
        </>
      )}
      {developed && (
        <>
          <svg
            viewBox="0 0 300 119"
            role="img"
            aria-label="Vyvolaný snímek prázdné židle ve studiu v čase 12:07"
          >
            <rect width="300" height="119" rx="6" fill="#121522" />
            <path
              d="M6 6H296M6 113H296"
              stroke="#afa48f"
              strokeWidth="6"
              strokeDasharray="9 6"
            />
            <rect x="12" y="13" width="276" height="93" fill="#453e42" />
            <path d="M78 13H145L246 106H27Z" fill="#eaba7c" opacity=".58" />
            <ellipse
              cx="153"
              cy="93"
              rx="63"
              ry="7"
              fill="#181926"
              opacity=".6"
            />
            <path
              d="M120 59L117 30H155L158 59M116 62H166V69H116Z"
              fill="#422e2c"
              stroke="#211f25"
              strokeWidth="3"
            />
            <path
              d="M122 69L117 93M160 69L164 93M132 68V86M152 69V85"
              stroke="#221c24"
              strokeWidth="4"
            />
            <text
              x="226"
              y="32"
              fill="#ffe5aa"
              fontSize="13"
              fontFamily="monospace"
            >
              12:07
            </text>
          </svg>
          <blockquote>{receipt[1]}</blockquote>
          {!shared && (
            <>
              <p>
                Sdílením získáte bod pravdy až do maxima pěti. Pokud zbývá aspoň
                10 s, spustíš tím přenos do přístavu na nejvýše 40 s. Zavřením
                batohu si vzkaz necháš pro sebe.
              </p>
              <button onClick={() => send("sharePrint")}>
                Předat kopii Rowanovi
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
