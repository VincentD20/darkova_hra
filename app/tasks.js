import { useState } from "react";
import { station, stations } from "./chapter";
const icons = ["◆", "●", "▲", "■"];
function Puzzle({ k, m, send }) {
  const [n, setN] = useState(0),
    [seq, setSeq] = useState([]);
  const [error, setError] = useState(false);
  function submit(answer) {
    const correct =
      k === 0
        ? answer === m.frequency
        : answer.every((v, i) => v === m.pattern[3 - i]);
    setError(!correct);
    if (correct) send("solve", { answer });
    setSeq([]);
  }
  return (
    <div className="puzzle">
      <small>
        {stations[k]}　 /　 {k ? "Vzorek 07" : "Nosná vlna"}
      </small>
      {k === 0 ? (
        <>
          <p>Sečti kanály na {m.frequency + 10} MHz. Začínáš na 10 MHz.</p>
          <strong>{10 + n} MHz</strong>
          {[1, 3].map((d) => (
            <button key={d} onClick={() => setN(n + d)}>
              +{d}
            </button>
          ))}
          <button className="outline" onClick={() => setN(0)}>
            ↺
          </button>
          <button onClick={() => submit(n)}>Vyslat</button>
        </>
      ) : (
        <>
          <p>Zadej vzorek odzadu</p>
          <strong>{m.pattern.map((i) => icons[i]).join("　")}</strong>
          <p>
            {seq.map((i) => icons[i]).join("　")} {"＿ ".repeat(4 - seq.length)}
          </p>
          {icons.map((icon, i) => (
            <button
              key={i}
              onClick={() =>
                seq.length === 3 ? submit([...seq, i]) : setSeq([...seq, i])
              }
            >
              {icon}
            </button>
          ))}
        </>
      )}
      {error && <p role="alert">Signál nesouhlasí. Zkus to znovu.</p>}
    </div>
  );
}
export function Tasks({ s, send }) {
  const m = s.mission,
    k = station(s.players[s.me]);
  return (
    <>
      <p>
        {m.solved[m.target] ? "✓ Mise splněna" : "Osobní mise"} ·{" "}
        {stations[m.target]}　
        {!m.used && !m.solved[m.target] && (
          <button onClick={() => send("jump")}>{m.ability} · 1×</button>
        )}
      </p>
      {k >= 0 &&
        (m.solved[k] ? (
          <p>✓ {stations[k]} dokončeno</p>
        ) : (
          <Puzzle key={k} k={k} m={m} send={send} />
        ))}
    </>
  );
}
export function Final({ s }) {
  const winners = s.ranking.filter((a) => a.total === s.ranking[0].total);
  return (
    <>
      <small>KONEC PRVNÍ KAPITOLY</small>
      <h2>
        {s.published ? "Metropolis slyší její hlas" : "Tajná kopie přežila"}
      </h2>
      <p>
        Z reproduktoru se ozve režisérka. „Nejsem pryč. Jen mě vymazali z vašeho
        včerejška.“
      </p>
      <h3>Vítězství · {winners.map((a) => a.name).join(" a ")}</h3>
      <table>
        <thead>
          <tr>
            {["Hráč", "Osobní", "Mise", "Tým", "Celkem"].map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {s.ranking.map((a) => (
            <tr key={a.name}>
              <td>
                {a.name}
                <br />
                <small>{a.team}</small>
              </td>
              <td>{a.personal}</td>
              <td>{a.secret}</td>
              <td>{a.bonus}</td>
              <td>{a.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export function Missing() {
  return (
    <svg
      className="missing"
      viewBox="0 0 400 128"
      role="img"
      aria-label="Kamera 07. Režisérka mizí z obrazu."
    >
      <defs>
        <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0H4" stroke="#90ddec" opacity=".22" />
        </pattern>
      </defs>
      <rect width="400" height="128" rx="8" fill="#121e33" />
      <path
        d="M0 25H400M0 105H400M130 0V128M270 0V128M0 70H400"
        stroke="#29485b"
      />
      <path
        d="M12 32V12H32M368 12H388V32M12 96V116H32M368 116H388V96"
        fill="none"
        stroke="#8acfcf"
      />
      <text x="26" y="46" fill="#fe8187">
        ● CAM 07
      </text>
      <text x="288" y="97" fill="#95eeea">
        00:00:07
      </text>
      <text x="200" y="67" textAnchor="middle" fill="#ff9482">
        NENALEZENA
      </text>
      <g className="director">
        <path fill="#24375b" d="M158 96Q148 7 200 7T242 96Z" />
        <path fill="#ffd7b4" d="M194 67H206L213 97H187Z" />
        <path
          fill="#ffb797"
          d="M170 44Q171 9 202 14Q233 20 229 53Q222 79 201 82Q178 79 170 44"
        />
        <path
          fill="#182444"
          d="M166 64Q145 5 205 6Q245 10 234 64L209 27Q197 47 166 48Z"
        />
        <path
          stroke="#603e4d"
          strokeWidth="3"
          d="M179 52H190M209 52H220M194 69H206"
        />
        <path
          fill="#4a8fba"
          d="M130 128L146 102L183 82L200 109L217 82L254 102L270 128Z"
        />
        <path
          d="M165 52Q158 6 201 6Q241 8 235 59L222 68H213"
          fill="none"
          stroke="#6fecec"
          strokeWidth="4"
        />
        <rect x="229" y="40" width="11" height="21" rx="5" fill="#c6fbf9" />
      </g>
      <rect width="400" height="128" fill="url(#lines)" />
    </svg>
  );
}
