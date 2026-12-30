import { useState } from "react";

export function NoticeStand({ side }) {
  return (
    <g stroke="#252437" strokeWidth="3">
      <ellipse cy="6" rx="57" ry="9" fill="#14142a66" stroke="none" />
      <path d="M-39 5V-68M39 5V-68" stroke="#573d33" strokeWidth="9" />
      <rect x="-53" y="-75" width="106" height="70" rx="4" fill="#936449" />
      <rect
        x="-47"
        y="-69"
        width="94"
        height="57"
        fill={side ? "#57466b" : "#1c4d5a"}
        stroke="#f3c78d"
        strokeWidth="2"
      />
      {[0, 1, 2, 3, 4].map((k) => (
        <g
          key={k}
          transform={"translate(" + (-36 + k * 18) + " -47) rotate(" + ((k % 3) - 1) * 7 + ")"}
          stroke="none"
        >
          <path fill="#f3ddba" d="M-7 0H7V25H-7Z" />
          <circle cy="7" r="4" fill="#805557" />
          <path stroke="#705366" strokeWidth="2" d="M-4 14H4M-4 18H3" />
        </g>
      ))}
      <text y="-54" fontSize="11" fontWeight="bold" fill="#fff1cd" stroke="none">
        {side ? "POD HODINAMI" : "U KANÁLU"}
      </text>
    </g>
  );
}
export function Forum({ hearing }) {
  return (
    <g transform="translate(1264 160)">
      <path d="M-65 726V166H65V726Z" fill="#1e4652" stroke="#d7a464" strokeWidth="4" />
      <path d="M-55 719V180M55 719V180" stroke="#ffe0a6" strokeWidth="3" strokeDasharray="5 9" />
      <path d="M-251 140Q0 258 251 140M-260 157Q0 275 260 157" stroke="#d6b486" fill="none" strokeWidth="5" />
      <path
        d="M-218 62V-44L0 -108L218 -44V62L109 62V18H-109V62Z"
        fill="#36314a"
        stroke="#ae8160"
        strokeWidth="4"
      />
      {[-182, -131, 131, 182].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path d="M-14 -34H14V53H-14Z" fill="#b38568" />
          <path d="M-9 -34H-3V53H-9Z" fill="#ffe2a6" />
          <path d="M-20 1H20M-21 92H21" stroke="#d4ae7f" strokeWidth="13" transform="translate(0 -38)" />
        </g>
      ))}
      <path d="M-245 -39L0 -117L245 -39Z" fill="#614359" stroke="#e4b580" strokeWidth="6" />
      <circle cy="-54" r="38" fill="#ffc773" stroke="#462f3e" strokeWidth="6" />
      <circle cy="-54" r="32" fill="#392f43" stroke="#edb85e" strokeWidth="5" strokeDasharray="3 13.75" />
      <path d="M0 -79V-54L17 -41" stroke="#fff0bd" strokeWidth="5" fill="none" />
      <path d="M-93 0H93V86H-93Z" fill="#203647" stroke="#cda16f" strokeWidth="3" />
      <text y="46" fontSize="18" fontWeight="bold" letterSpacing="3" fill="#ffda97">
        {hearing ? "SLYŠENÍ" : "RADNICE"}
      </text>
      {hearing && (
        <g>
          <path d="M-56 68L-143 210H143L56 68" fill="#6fe2d533" />
          {Array.from({ length: 21 }, (_, i) => (
            <path
              key={i}
              d={"M" + (i - 10) * 5 + " 113v-" + (10 + ((i * 41) % 29))}
              stroke="#7eeed7"
              strokeWidth="3"
            />
          ))}
        </g>
      )}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={"M-99 " + (672 + i * 9) + "h230"} stroke="#d6b486" strokeWidth="4" />
      ))}
    </g>
  );
}
function Cameo({ id }) {
  const coat = ["#305960", "#903f3c", "#40867e", "#43405b", "#884928", "#473738", "#704272"][id],
    hair = ["#613933", "#242431", "#3f262a", "#674642", "#912f2c", "#b2a292", "#281b2b"][id];
  return (
    <svg viewBox="0 0 42 46" width="42" height="46" aria-hidden="true">
      <rect width="42" height="46" rx="4" fill="#b29675" />
      <circle cx="21" cy="21" r="17" fill="#edc994" />
      <path d="M4 46Q3 31 16 31H27Q39 31 39 46" fill={coat} />
      <path d="M14 30L21 40L28 30" fill="#fff1ce" />
      {id % 2 === 0 && <rect x="7" y="7" width="28" height="25" rx="9" fill={hair} />}
      <rect x="11" y="9" width="20" height="23" rx="8" fill={["#d49870", "#f3bd83", "#be7653"][id % 3]} />
      <path
        d={
          id % 3 === 0
            ? "M8 21V10L15 5H29L35 11V23L26 12L19 17L16 14Z"
            : id % 3 === 1
              ? "M9 19V9L17 4H31L34 16L26 13L16 15Z"
              : "M9 22V10L23 4H29L35 12V19L23 12L12 21Z"
        }
        fill={hair}
      />
      <path d="M16 19V22M26 19V22" stroke="#342435" strokeWidth="3" />
      <path d="M18 26Q21 29 24 26" stroke="#874342" strokeWidth="1.5" fill="none" />
      {(id === 1 || id === 5) && <path d="M11 22Q21 33 31 22V29L25 35H16L11 29Z" fill={hair} />}
      {(id === 0 || id === 5) && (
        <g stroke="#343344" strokeWidth="1.5" fill="none">
          <circle cx="16" cy="21" r="4" />
          <circle cx="26" cy="21" r="4" />
          <path d="M20 21H22" />
        </g>
      )}
    </svg>
  );
}

export function Register({ s, act }) {
  const { task, solved } = s.arc.mine;
  const [marks, set] = useState([]);
  const { profiles, street, opposite, copy, peers } = task;
  const names = profiles.map((x) => x.name).join(" · ");
  if (solved)
    return (
      <details>
        <summary>Moje vydání · {street}</summary>
        <p>{names}</p>
      </details>
    );
  return (
    <section className="odBoard">
      <small>Předvolební vydání · {street}</small>
      <h2>Koho sousedé neviděli?</h2>
      {copy ? (
        <p>
          <strong>{opposite}</strong> · {copy.join(" · ")}
        </p>
      ) : (
        <p>
          Přečtěte si navzájem jména.
          <br />
          <strong>{opposite}</strong> · {peers.map((i) => s.players[i].name).join(", ")}
        </p>
      )}
      <p>Označ dvě jména ze svého vydání, která ve druhém chybí.</p>
      {profiles.map(({ id, name, job }, k) => (
        <button
          key={id}
          className="odProfile"
          aria-pressed={marks.includes(k)}
          onClick={() => set(marks.includes(k) ? marks.filter((x) => x !== k) : [...marks.slice(-1), k])}
        >
          <Cameo id={id} />
          <span>
            <strong>{name}</strong>
            <br />
            {job}
          </span>
          <span aria-hidden="true">{marks.includes(k) ? "✓" : "○"}</span>
        </button>
      ))}
      <button className="shGo" disabled={marks.length !== 2} onClick={() => act("solve", marks)}>
        Ověřit rozdíly · {marks.length}/2
      </button>
    </section>
  );
}

export function Editions({ s }) {
  return (
    <section className="odBox">
      <h2>Jeden okrsek, dvě vydání</h2>
      <p>Střídejte se po ulicích. Přečtěte jména z telefonů a porovnejte, kdo v druhé ulici chybí.</p>
      {s.arc.bulletins.map(({ street, readers }) => (
        <p key={street}>
          <strong>{street}</strong> · {readers.map((i) => s.players[i].name).join(", ") || "Papírová kopie"}
        </p>
      ))}
    </section>
  );
}
