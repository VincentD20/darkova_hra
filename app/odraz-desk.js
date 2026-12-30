import { useState, useEffect } from "react";
import {
  jobs,
  validDraft,
  inspected,
  button,
  motor,
  events,
  files,
  transcripts,
  canStep,
  blocked,
} from "./odraz-work";
import { Workroom, Rain } from "./odraz-room";

function Lift({ v, put }) {
  const [cursor, seek] = useState(0);
  return (
    <>
      <svg
        viewBox="0 0 300 110"
        className="odTrace"
        aria-label="Graf motoru nahoře a tlačítka dole"
        role="img"
      >
        {motor.map((_, x) => (
          <path key={x} d={"M" + (20 + x * 26) + " 2v100"} stroke="#345467" />
        ))}
        {[motor, button].map((line, i) => (
          <g key={i}>
            <path
              d={
                "M20 " +
                (44 + 50 * i) +
                line.map((h, k) => "H" + (20 + k * 26) + "V" + (44 + i * 50 - 30 * h)).join("")
              }
              fill="none"
              stroke={i ? "#86ddd2" : "#ffc971"}
              strokeWidth="3"
            />
            {v[i] >= 0 && <circle cx={20 + 26 * v[i]} cy={44 + 50 * i - 30 * line[v[i]]} r="5" fill="#fff" />}
          </g>
        ))}
        <path d={"M" + (20 + 26 * cursor) + " 3v102"} stroke="#fff" strokeDasharray="5 3" strokeWidth="2" />
      </svg>
      <label>
        Záznam · {cursor} s
        <input
          aria-label="Čas záznamu"
          type="range"
          min="0"
          max="10"
          value={cursor}
          onChange={(e) => seek(Number(e.target.value))}
        />
      </label>
      <div className="odRow">
        {["Motor", "Tlačítko"].map((x, i) => (
          <button key={x} onClick={() => put(i, cursor)}>
            {x} · {v[i] < 0 ? "uložit" : v[i] + " s"}
          </button>
        ))}
      </div>
    </>
  );
}
function Overlay({ v, put }) {
  return (
    <>
      <svg
        viewBox="0 0 300 148"
        className="odTrace"
        role="img"
        aria-label={"Plán, posun vodorovně " + v[0] + ", svisle " + v[1]}
      >
        <path d="M-20 133Q55 41 142 84T325 12" fill="none" stroke="#286484" strokeWidth="34" />
        <path d="M0 43H300M90 0V148M214 0V148M0 110H300" stroke="#76959a" strokeWidth="5" />
        <path
          d="M39 17H72V32H39ZM106 10H155V32H106ZM226 76H264V99H226ZM103 124H150V142H103Z"
          fill="#466a74"
        />
        <g transform={"translate(" + v[0] * 12 + " " + v[1] * 12 + ")"} stroke="#ffca77" fill="none">
          <path d="M36 26H256V124H36Z" fill="#e5923220" strokeDasharray="5 3" />
          <path
            d="M50 72V53H77V72ZM106 103V78H128V103ZM140 103V78H158V103ZM175 65V51H197V65Z"
            fill="#d18455"
          />
          <path d="M81 43H99M90 34V52M205 110H223M214 101V119" strokeWidth="4" />
        </g>
        {[90, 214].map((x, i) => (
          <circle key={x} cx={x} cy={i ? 110 : 43} r="11" fill="none" stroke="white" strokeWidth="2" />
        ))}
      </svg>
      <div className="odRow">
        {["Doleva", "Nahoru", "Dolů", "Doprava"].map((name, k) => {
          const axis = k === 0 || k === 3 ? 0 : 1,
            next = v[axis] + (k < 2 ? -1 : 1);
          return (
            <button
              aria-label={name}
              disabled={Math.abs(next) > 3}
              key={name}
              onClick={() => put(axis, next)}
            >
              {["←", "↑", "↓", "→"][k]}
            </button>
          );
        })}
      </div>
    </>
  );
}
function Documents({ v, put }) {
  return (
    <>
      <p>Rada AUREONu · zápis 17 · jednání v 9.00</p>
      {files.map((row, i) => (
        <div key={i}>
          <small>{["Registr", "Složka", "Podpis ředitele"][i]}</small>
          <div className="odFiles">
            {row.map(([a, b], k) => (
              <button key={k} aria-pressed={v[i] === k} onClick={() => put(i, k)}>
                {a} → {b}
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
function Interview({ v, put }) {
  return transcripts.map((row, i) => (
    <div key={i} className="odInterview">
      <small>Rozhovor 0{i + 1}</small>
      <div>
        {row.map((line, k) => (
          <button aria-pressed={v[i] === k} key={k} onClick={() => put(i, k)}>
            {line}
          </button>
        ))}
      </div>
    </div>
  ));
}
function Gallery({ v, put }) {
  return (
    <div className="odPainting">
      {v.map((turn, i) => (
        <button
          aria-label={"Otočit obraz " + (i + 1) + ", " + turn * 90 + " stupňů"}
          key={i}
          onClick={() => put(i, (turn + 1) % 4)}
        >
          <svg
            viewBox={(i % 2) * 100 + " " + Math.floor(i / 2) * 100 + " 100 100"}
            style={{ transform: "rotate(" + turn * 90 + "deg)" }}
            aria-hidden="true"
          >
            <Rain />
          </svg>
        </button>
      ))}
    </div>
  );
}
function Watch({ v, put }) {
  return (
    <>
      <p>Čas na služebně · 08.15</p>
      {events.map(([minute, who, text], i) => (
        <button className="odEvent" key={i} aria-pressed={!!v[i]} onClick={() => put(i, 1 - v[i])}>
          <span>
            {v[i] ? "✓" : "–"}　08.{minute} · {who}
          </span>
          {text}
        </button>
      ))}
    </>
  );
}
function Plan({ v, set }) {
  return (
    <div className="odPlan">
      {Array.from({ length: 16 }, (_, i) => {
        const index = v.indexOf(i),
          open = canStep(v.at(-1), i),
          barrier = blocked.includes(i);
        const name =
          i === 0
            ? "Dům"
            : i === 15
              ? "Řeka"
              : barrier
                ? i % 2
                  ? "Stavba"
                  : "Schody"
                : index >= 0
                  ? index + 1
                  : "·";
        return (
          <button
            key={i}
            aria-label={"Pole " + (i + 1) + " " + name}
            disabled={index < 0 && !open}
            aria-pressed={index >= 0}
            onClick={() => set(index >= 0 ? v.slice(0, index + 1) : [...v, i])}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
function guidance(role, v) {
  if (v.includes(-1)) return;
  if (role === 0) return "Zkontroluj první skok každé křivky. Čas přepíšeš dalším stisknutím.";
  if (role === 2) return "Kódy na sebe nenavazují. Ověř začátek u čísla 17.";
  if (role === 3) return "Úryvky se liší. Zkus najít úplně stejná slova.";
  if (role === 5 && v.filter(Boolean).length <= 2)
    return "Zkontroluj čas a zdroj. Někdo něco skutečně viděl?";
  if (
    role === 6 &&
    v.length > 1 &&
    ![...Array(16).keys()].some((i) => !v.includes(i) && canStep(v.at(-1), i))
  )
    return "Slepá ulička. Klepni na některý předchozí krok.";
}
const tools = [Lift, Overlay, Documents, Interview, Gallery, Watch, Plan];
function load(key, role) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (validDraft(role, saved)) return saved;
  } catch {}
  return jobs[role].start;
}
export default function Desk({ s, act }) {
  const role = s.players[s.me].avatar,
    job = jobs[role],
    Tool = tools[role];
  const key = "od-work/" + s.code + "/" + s.me + "/" + role;
  const [v, change] = useState(() => load(key, role));
  const ready = inspected(role, v);
  function set(next) {
    change(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => window.scrollTo(0, 0);
  }, []);
  return (
    <section className="odDesk">
      <Workroom role={role} />
      <small>
        {s.arc.mine.name} · {s.arc.mine.work}
      </small>
      <h2>{job.title}</h2>
      <p>{job.goal}</p>
      <Tool v={v} set={set} put={(i, x) => set(v.map((n, k) => (k === i ? x : n)))} />
      <div className="odRow">
        <button onClick={() => set(job.start)}>Od začátku</button>
        <button className="shGo" onClick={() => act("inspect", v)} disabled={!ready}>
          Otevřít záznam
        </button>
      </div>
      <p role="status">
        {ready
          ? "Hotovo. Podívej se, co se stalo."
          : guidance(role, v) || "Nápovědu najdeš nahoře pod tlačítkem „" + s.arc.mine.skill + "“."}
      </p>
    </section>
  );
}
