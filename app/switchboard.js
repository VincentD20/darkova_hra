import { useState } from "react";

export default function Switchboard({ task, send }) {
  const { needs, labels, modes } = task;
  const [values, set] = useState(() => labels.map(() => (needs ? 0 : null)));
  const total = needs?.reduce((a, b) => a + b, 0);
  const remaining = needs
    ? total - values.reduce((a, b) => a + b, 0)
    : values.filter((v) => v === null).length;
  function update(i, value) {
    set((old) => old.map((v, j) => (i === j ? value : v)));
  }
  return (
    <div className="switchboard">
      <div className="bus" aria-live="polite">
        {needs ? "Volná energie" : "Bez nastavení"}{" "}
        <b>
          {remaining} / {total ?? labels.length}
        </b>
      </div>
      {labels.map((label, i) => (
        <div className="circuit" key={label} role="group" aria-label={label}>
          <span>
            {label}
            {needs && <small>min. {needs[i]}</small>}
          </span>
          {needs ? (
            <div className="supply">
              <button
                className="outline"
                aria-label={"Ubrat · " + label}
                disabled={!values[i]}
                onClick={() => update(i, values[i] - 1)}
              >
                −
              </button>
              <output>{values[i]}</output>
              <button
                className="outline"
                aria-label={"Přidat · " + label}
                disabled={!remaining}
                onClick={() => update(i, values[i] + 1)}
              >
                +
              </button>
              <div className="cells" aria-hidden>
                {Array.from({ length: total }, (_, k) => (
                  <i key={k} className={k < values[i] ? "on" : ""} />
                ))}
              </div>
            </div>
          ) : (
            <div className="routes">
              {modes.map((mode, j) => (
                <button
                  className="outline"
                  aria-pressed={values[i] === j}
                  aria-label={label + " · " + mode}
                  key={mode}
                  onClick={() => update(i, j)}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      <button
        className="commit"
        disabled={remaining !== 0}
        onClick={() => send("submit", { settings: values })}
      >
        {needs ? "Zapojit okruhy" : "Potvrdit zapojení"}
      </button>
    </div>
  );
}
