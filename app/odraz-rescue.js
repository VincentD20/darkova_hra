const controls = [
  ["A → B", "B → A", "B → C", "C → B"],
  ["Méně vln", "Více vln", "Posun ←", "Posun →"],
  ["I + II", "II + III", "III + IV", "Jen IV"],
];
const instructions = [
  "Přelévej vodu mezi sousedními nádržemi. V každé musí zůstat tři díly, aby se čerpadlo nezadřelo.",
  "Srovnej bílou vlnu se zlatým přerušovaným signálem. Nejdřív dolaď počet vln, potom jejich posun.",
  "Přepínače otáčejí označené výhybky najednou. Veď trať rovně přes všechny čtyři úseky.",
];
function Tanks({ levels }) {
  return levels.map((n, k) => (
    <g key={k} transform={"translate(" + (24 + 114 * k) + " 12)"}>
      <rect width="84" height="120" rx="8" fill="#162f45" stroke="#719aad" strokeWidth="3" />
      <rect y={120 - n * 20} width="84" height={n * 20} rx="5" fill={n === 3 ? "#257962" : "#23578a"} />
      {[1, 2, 3, 4, 5].map((x) => (
        <path key={x} d={"M0 " + 20 * x + "h12"} stroke="#bbe2e7" strokeWidth="2" />
      ))}
      <path d="M-5 60H89" stroke="#ffd078" strokeWidth="3" strokeDasharray="5 4" />
      <text x="42" y="46" fontSize="27">
        {n}
      </text>
      <text x="42" y="109">
        {"ABC"[k]}
      </text>
    </g>
  ));
}
function Radio({ value }) {
  function wave([freq, phase]) {
    return Array.from(
      { length: 325 },
      (_, x) =>
        (x ? "L" : "M") +
        (x + 18) +
        " " +
        Math.round(72 - 45 * Math.sin(Math.PI * 2 * ((freq * x) / 324 + phase / 8))),
    ).join("");
  }
  return (
    <>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => (
        <path key={k} d={"M" + 30 * k + " 12v120"} stroke="#294355" />
      ))}
      <path d="M12 72H348" stroke="#76a4ac" />
      <path d={wave(value)} stroke="#eaffff" fill="none" strokeWidth="3" />
      <path d={wave([3, 0])} stroke="#ffc460" strokeWidth="5" strokeDasharray="6 6" fill="none" />
    </>
  );
}
function Tracks({ mask }) {
  return ["I", "II", "III", "IV"].map((x, k) => {
    const off = !!(mask & (1 << k));
    return (
      <g key={k} transform={"translate(" + (16 + 82 * k) + " 0)"}>
        <text x="41" y="32">
          {x}
        </text>
        <path d="M0 72H82M0 72L82 117" stroke="#345067" strokeWidth="10" fill="none" />
        <path
          d={off ? "M0 72L82 117" : "M0 72H82"}
          stroke={off ? "#f29468" : "#85ebbb"}
          strokeWidth="9"
          fill="none"
        />
        <circle cy="72" r="6" fill="#fff3cd" />
      </g>
    );
  });
}
export default function Station({ s, act }) {
  const { board: b, rescued } = s.arc.mine,
    { kind, value, ready, tip } = b;
  const move = (step) => act("repair", [b.version, step]);
  const label =
    kind === 0
      ? "Hladiny A, B, C · " + value.join(", ")
      : kind === 1
        ? "Počet vln " + value[0] + ", posun " + value[1] + " z 8. Cíl 3 vlny bez posunu."
        : "Výhybky " + [1, 2, 4, 8].map((x) => (value & x ? "odbočka" : "rovně")).join(", ");
  return (
    <section className="odStation">
      <small>Mise 8 · {s.arc.stations[kind].name}</small>
      <h2>{s.arc.jobs20[kind]}</h2>
      {rescued && (
        <details>
          <summary>Doprovod v bezpečí · první krok hotov</summary>
          <p>{rescued}</p>
        </details>
      )}
      <p>{instructions[kind]}</p>
      <svg
        role="img"
        aria-label={label}
        viewBox="0 0 360 144"
        fill="#fff5da"
        fontSize="19"
        fontWeight="bold"
        textAnchor="middle"
      >
        {kind === 0 ? (
          <Tanks levels={value} />
        ) : kind === 1 ? (
          <Radio value={value} />
        ) : (
          <Tracks mask={value} />
        )}
      </svg>
      <div className="odSwitches">
        {controls[kind].map((x, k) => (
          <button
            key={k}
            data-tip={tip === k || undefined}
            onClick={() => move(k)}
            disabled={kind === 0 && (!value[[0, 1, 1, 2][k]] || value[[1, 0, 2, 1][k]] === 6)}
          >
            {x}
          </button>
        ))}
      </div>
      <p role="status">
        {ready
          ? "Stanice připravena. Ověř spojení s ostatními."
          : tip != null
            ? "Další krok · " + controls[kind][tip]
            : "Potřebuješ vodítko? Použij Q nahoře."}
      </p>
      {b.neighbors === "available" && !ready && (
        <div className="odNeighbors">
          <p>Vzpomínáš na svatbu v pekárně? Novomanželé přivedli sousedy. Na jeden krok ti půjčí ruce.</p>
          <button onClick={() => move("neighbors")}>Přivolat sousedy</button>
        </div>
      )}
      {Number.isInteger(b.neighbors) && <p>Sousedé pomohli · {controls[kind][b.neighbors]}</p>}
      <button className="shGo" disabled={!ready} onClick={() => move("connect")}>
        Přejít k přenosu
      </button>
    </section>
  );
}
