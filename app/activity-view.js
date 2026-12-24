import Transmission from "./transmission-view";
import { Ticket } from "./pack-view";
import { restoreDraft } from "./draft";
import { useState, useEffect } from "react";
import { powered, stepBoard, solved } from "./activities";
const guide = {
  films: [
    "Pomíchané rekvizity",
    "Vyber dvě rekvizity vpravo a prohoď je. Ke každému filmu patří právě jedna.",
  ],
  sync: [
    "Srovnej časové stopy",
    "Nastav tři záznamy na stejný okamžik. Posun první nebo druhé stopy unáší i tu pod ní.",
  ],
  wire: [
    "Obnov spojení",
    "Otáčej dílky. Veď proud od levého vstupu přes všechna pole k výstupu vpravo dole.",
  ],
  cut: [
    "Rozstříhaný záběr",
    "Prohoď vždy dva výřezy. Poskládej záběr přístavu podle malého náhledu.",
  ],
  grid: [
    "Nahodit rozvodnu",
    "Rozsviť všech devět polí. Každý spínač přepíná i sousedy vedle něj, nad ním a pod ním.",
  ],
  wave: [
    "Nalaď vysílač",
    "Překryj tyrkysovou vlnu se zlatou předlohou. Začni počtem vln, pak dolaď výšku a posun.",
  ],
};
function trace([a, b, c]) {
  return Array.from(
    { length: 241 },
    (_, x) =>
      x +
      "," +
      (52 -
        (10 + b * 4) *
          Math.sin(Math.PI * 2 * ((x / 240) * (1 + a / 2) + c / 9))),
  ).join(" ");
}
function Board({ board, cells, act, selected }) {
  const { kind, target } = board;
  if (kind === "films")
    return (
      <div className="propRows">
        {cells.map((v, i) => (
          <div key={i}>
            <span>{board.rows[i][0]}</span>
            <button aria-pressed={i === selected} onClick={() => act(i)}>
              {board.rows[v][1]}
            </button>
          </div>
        ))}
      </div>
    );
  if (kind === "cut")
    return (
      <>
        <div className="filmStill" />
        <div className="cutBoard">
          {cells.map((v, i) => (
            <button
              key={i}
              aria-label={"Výřez " + (i + 1)}
              aria-pressed={selected === i}
              onClick={() => act(i)}
              style={{
                backgroundPosition:
                  (v % 3) * 50 + "% " + Math.floor(v / 3) * 100 + "%",
              }}
            />
          ))}
        </div>
      </>
    );
  if (target || board.blind)
    return (
      <>
        {kind === "wave" && (
          <svg
            className="trace"
            viewBox="0 0 240 104"
            aria-label="Předloha a tvůj signál"
          >
            <path
              d="M0 52H240M60 0V104M120 0V104M180 0V104"
              stroke="#ffffff25"
            />
            {target && (
              <polyline
                stroke="#ffbf64"
                strokeWidth="4"
                fill="none"
                points={trace(target)}
              />
            )}
            <polyline
              stroke="#64ffe8"
              strokeWidth="2"
              fill="none"
              points={trace(cells)}
            />
          </svg>
        )}
        {cells.map((v, i) => (
          <label className="tuner" key={i}>
            <span>
              {
                (kind === "wave"
                  ? ["Frekvence", "Výška", "Posun"]
                  : ["Kamera 07", "Registr", "Čidlo 417"])[i]
              }{" "}
              <b>{v === target?.[i] ? "✓" : v}</b>
            </span>
            <div>
              {target && kind === "sync" && (
                <i
                  style={{
                    left: "calc(10px + (100% - 20px) * " + target[i] / 8 + ")",
                  }}
                />
              )}
              <input
                type="range"
                min="0"
                max="8"
                value={v}
                onChange={(e) => act(9 * i + Number(e.target.value))}
              />
            </div>
          </label>
        ))}
      </>
    );
  const wire = kind === "wire",
    lit = wire ? powered(cells) : [];
  return (
    <>
      {wire && (
        <small>
          ↘ VSTUP　 ·　 {lit.length} / {cells.length}
        </small>
      )}
      <div
        className="relayGrid"
        style={{ gridTemplateColumns: "repeat(" + cells.length / 3 + ",1fr)" }}
      >
        {cells.map((v, i) => (
          <button
            key={i}
            aria-label={(wire ? "Otočit " : "Spínač ") + (i + 1)}
            data-mask={v}
            data-lit={wire ? lit.includes(i) : !!v}
            onClick={() => act(i)}
          >
            {wire ? (
              <svg viewBox="0 0 60 60">
                {["M30 30V0", "M30 30H60", "M30 30V60", "M30 30H0"].map(
                  (d, j) =>
                    v & (1 << j) ? (
                      <path
                        key={j}
                        d={d}
                        stroke="currentColor"
                        strokeWidth="8"
                      />
                    ) : null,
                )}
                <circle cx="30" cy="30" r="8" fill="currentColor" />
              </svg>
            ) : v ? (
              "✦"
            ) : (
              "○"
            )}
          </button>
        ))}
      </div>
      {wire && (
        <small style={{ display: "block", textAlign: "right" }}>VÝSTUP →</small>
      )}
    </>
  );
}
export function Coupling({ state }) {
  if (!state) return null;
  return (
    <div className="radioSlip" role="status">
      {state.paired
        ? "Okruhy propojeny · +1 ke stabilitě na konci směny"
        : state.seconds
          ? state.name +
            " nahodil okruh · další hráč má " +
            state.seconds +
            " s na potvrzení"
          : "Bonus stability · domluvte se ve dvojici a stiskněte Pokračovat do 6 s po sobě."}
    </div>
  );
}
export function Radio({ radio }) {
  if (!radio) return null;
  return (
    <div className="radioSlip">
      Řekni hráči <strong>{radio.to}</strong> <b>{radio.values.join(" · ")}</b>
    </div>
  );
}
export default function Activity({
  scene,
  board,
  draftId,
  storageKey,
  link,
  seconds,
  send,
  radio,
  misses,
  coupling,
  task,
}) {
  const [moves, set] = useState(() => {
      try {
        return restoreDraft(
          board,
          draftId,
          JSON.parse(sessionStorage.getItem(storageKey)),
        );
      } catch {
        return [];
      }
    }),
    [selected, select] = useState(null);
  useEffect(() => {
    try {
      if (moves.length)
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ id: draftId, moves }),
        );
      else sessionStorage.removeItem(storageKey);
    } catch {
      /* An unavailable storage area must not prevent play. */
    }
  }, [draftId, storageKey, moves]);
  const cells = moves.reduce(
    (state, move) => stepBoard(board, state, move),
    board.cells,
  );
  const done = !board.blind && solved(board, cells);
  function act(value) {
    if (moves.length >= 128) return;
    if (board.kind === "films" || board.kind === "cut") {
      if (selected === null) {
        select(value);
        return;
      }
      select(null);
      if (selected === value) return;
      value += selected * 10;
    }
    set((old) => [...old, value]);
  }
  return (
    <div className="storyCard terminal activity" data-kind={board.kind}>
      <small>
        {[5, 7, 8].includes(scene) ? "01 / 03" : "01 / 02"} · {seconds} s
      </small>
      <h2>{guide[board.kind][0]}</h2>
      <Transmission compact link={link} send={send} />
      <Coupling state={coupling} />
      {radio && <Radio radio={radio} />}
      {board.blind ? (
        <p>
          Hráč <strong>{radio.from}</strong> má tvé tři hodnoty. Nastav je shora
          dolů.{" "}
          {board.kind === "sync"
            ? "Posun stopy pohne i následující."
            : "Pořadí je frekvence, výška a posun."}
        </p>
      ) : (
        <>
          {radio && (
            <small>
              {radio.backup
                ? "Záložní příjem"
                : "Zkouška · příjem od hráče " + radio.from}{" "}
              · {board.target.join(" / ")}
            </small>
          )}
          <p>{guide[board.kind][1]}</p>
        </>
      )}
      <Board board={board} cells={cells} act={act} selected={selected} />
      <Ticket task={task} send={send} />
      <div className="workTools">
        <button
          className="outline"
          disabled={!moves.length && selected === null}
          onClick={() => {
            select(null);
            set([]);
          }}
        >
          Obnovit
        </button>
        <button
          className="outline"
          disabled={!moves.length}
          onClick={() => {
            select(null);
            set(moves.slice(0, -1));
          }}
        >
          Zpět
        </button>
        <button
          disabled={board.blind ? !moves.length : !done}
          onClick={() => send("restore", { moves })}
        >
          {board.blind ? "Ověřit" : "Pokračovat"}
        </button>
      </div>
      <small role="status">
        {board.blind && moves.length < 128
          ? (misses ? "Nesouhlasí · pokus " + misses + ". " : "") +
            "Záloha za " +
            radio.wait +
            " s"
          : done
            ? "✓ Hotovo. Dokonči druhou část."
            : moves.length >= 128
              ? "Vyčerpány tahy. Obnov zadání."
              : "Čas platí pro obě části."}
      </small>
    </div>
  );
}
