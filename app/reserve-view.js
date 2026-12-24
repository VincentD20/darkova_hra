import { useState } from "react";
import { capacity, transfer } from "./reserve";
import { jobs } from "./campaign";
export default function Reserve({ s, send }) {
  const { modules, backup, runoff, complete } = s.story;
  const [choice, choose] = useState(null),
    [source, select] = useState(null),
    [moves, setMoves] = useState([]);
  if (backup != null)
    return (
      <blockquote role="status">
        Záloha drží · {jobs[17][backup]}. Ověření modulu zůstává na technicích.
      </blockquote>
    );
  if (!modules || modules.every(Boolean) || runoff || complete || s.me < 0)
    return null;
  const levels = moves.reduce(transfer, [8, 0, 0]);
  const done = levels[0] === 4 && levels[1] === 4;
  function tap(i) {
    if (source == null) {
      if (levels[i]) select(i);
      return;
    }
    const move = source * 3 + i;
    if (moves.length < 48 && transfer(levels, move)) setMoves([...moves, move]);
    select(null);
  }
  return (
    <details className="reserve">
      <summary>Nouzové chlazení · zachránit jeden modul</summary>
      <p>
        Máte jedinou zálohu pro celý tým. Platí první úspěšné zapojení. Domluvte
        se před odesláním hlasu.
      </p>
      {modules.map(
        (ok, i) =>
          !ok && (
            <button
              key={i}
              className="outline"
              aria-pressed={choice === i}
              onClick={() => choose(i)}
            >
              {jobs[17][i]}
            </button>
          ),
      )}
      <p>
        Rozděl chladivo na dvě dávky po 4 litrech. Klepni na zdroj a potom na
        cíl. Kapalina teče až do naplnění cíle nebo vyprázdnění zdroje.
      </p>
      <div className="tanks">
        {levels.map((v, i) => (
          <button
            key={i}
            className="outline"
            aria-label={"Nádrž " + "ABC"[i]}
            aria-pressed={source === i}
            onClick={() => tap(i)}
          >
            <span style={{ height: (100 * capacity[i]) / 8 + "px" }}>
              <i style={{ height: (v * 100) / capacity[i] + "%" }} />
            </span>
            <b>
              {"ABC"[i]} · {v}/{capacity[i]} l
            </b>
          </button>
        ))}
      </div>
      <small role="status">
        {done
          ? choice == null
            ? "Vyber modul."
            : "Obě dávky připraveny."
          : moves.length >= 48
            ? "Limit tahů. Obnov nádrže."
            : source == null
              ? "Vyber zdroj."
              : "Kam přečerpat z nádrže " + "ABC"[source] + "?"}
      </small>
      <div>
        <button
          className="outline"
          disabled={!moves.length}
          onClick={() => {
            select(null);
            setMoves(moves.slice(0, -1));
          }}
        >
          Zpět
        </button>
        <button
          className="outline"
          onClick={() => {
            select(null);
            setMoves([]);
          }}
        >
          Obnovit
        </button>
        <button
          disabled={!done || choice == null}
          onClick={() => send("supply", { choice, moves })}
        >
          Zapojit zálohu
        </button>
      </div>
    </details>
  );
}
