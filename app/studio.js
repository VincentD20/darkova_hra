import { memo, useEffect, useRef, useState } from "react";
import { colors, walls } from "./game";

const accents = ["#5ce6f3", "#ffba72", "#c196ff", "#5ce8b6", "#ff92c0"];
const crests = [
  "M-9 -9L-11 -18L-2 -12M9 -9L11 -18L2 -12",
  "M-3 -11L-6 -19L4 -16L5 -10",
  "M-9 -7Q-18 -14 -11 -17L-4 -11M9 -7Q18 -14 11 -17L4 -11",
  "M-10 -6L-16 -13L-8 -11M10 -6L16 -13L8 -11",
  "M-7 -10L-6 -17L0 -13L6 -17L7 -10",
  "M-6 -11L-7 -20L-2 -19L-1 -11M6 -11L7 -20L2 -19L1 -11",
];
export function Avatar({ i }) {
  return (
    <g
      fill={colors[i]}
      stroke="#080f21"
      strokeWidth="1.7"
      strokeLinejoin="round"
    >
      <ellipse
        cy="12"
        rx="13"
        ry="4"
        fill="#06091c"
        opacity=".6"
        stroke="none"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={"scale(" + side + " 1)"}>
          <rect
            className={side === 1 ? "step" : "step reverse"}
            x="1"
            y="6"
            width="6"
            height="8"
            rx="2"
          />
          <rect
            x="6"
            y="0"
            width="5"
            height="9"
            rx="2"
            transform="rotate(-12 6 0)"
          />
        </g>
      ))}
      <g className="body">
        <path d="M-6 0H6L7 9H-7Z" />
        <path d="M-5 3L0 8L5 3" fill="#152342" />
        <path d={crests[i]} />
        <rect x="-10" y="-12" width="20" height="16" rx="7" />
        <rect
          x="-8"
          y="-8"
          width="16"
          height="9"
          rx="4"
          fill="#0b1730"
          stroke="none"
        />
        <path
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          d="M-3 -5v3M3 -5v3"
        />
        <path d="M-5 -10h6" stroke="white" opacity=".6" />
      </g>
    </g>
  );
}

function Player({ p, i, mine }) {
  const last = useRef(p);
  const [walk, setWalk] = useState(0);
  useEffect(() => {
    const dx = p.x - last.current.x;
    if (!dx && p.y === last.current.y) return;
    last.current = p;
    setWalk(dx < 0 ? -1 : 1);
    const timer = setTimeout(() => setWalk(0), 380);
    return () => clearTimeout(timer);
  }, [p.x, p.y]);
  const label = mine
    ? "TY"
    : p.name.length > 8
      ? p.name.slice(0, 7) + "…"
      : p.name;
  const offset = Math.max(32 - p.x, Math.min(0, 1168 - p.x));
  return (
    <g
      className="actor"
      style={{ transform: "translate(" + p.x + "px," + p.y + "px)" }}
      opacity={p.online ? 1 : 0.45}
    >
      <title>{p.name}</title>
      {mine && (
        <ellipse
          rx="17"
          ry="8"
          cy="10"
          stroke="white"
          strokeWidth="2"
          fill="none"
        />
      )}
      <g
        className={walk ? "walking" : ""}
        transform={"scale(" + (walk < 0 ? -1 : 1) + " 1)"}
      >
        <Avatar i={i} />
      </g>
      <text
        x={offset}
        y={p.y < 34 || (i >= 3 && p.y < 325) ? 29 : -23}
        fontSize="10"
        fill={mine ? "white" : colors[i]}
        stroke="#060d1b"
        strokeWidth="3"
        paintOrder="stroke"
      >
        {label}
      </text>
    </g>
  );
}
function Console({ box, index }) {
  const [x, y, w, h] = box;
  const color = accents[Math.floor(x / 240)];
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <rect y="3" width={w} height={h} rx="5" fill="#070e1c" />
      <rect width={w} height={h - 4} rx="4" fill="#273553" stroke="#61728b" />
      {index < 8 ? (
        <>
          <path
            d={"M7 6V" + (h - 10)}
            stroke={color}
            strokeWidth="2"
            strokeDasharray="22 6"
          />
          <path
            d={"M0 " + (y ? 0 : h - 6) + "h14"}
            stroke="white"
            strokeWidth="3"
          />
        </>
      ) : (
        Array.from({ length: Math.floor(w / 28) }, (_, i) => (
          <g key={i} transform={"translate(" + (i * 29 + 4) + " 3)"}>
            <rect width="24" height={h - 12} rx="2" fill="#091629" />
            {Array.from({ length: 6 }, (_, k) => (
              <path
                key={k}
                d={
                  "M" +
                  (4 + k * 3) +
                  " " +
                  (h - 17) +
                  "v-" +
                  (3 + (((k + 4) * (i + 5) + index) % 10))
                }
                stroke={color}
                strokeWidth="2"
              />
            ))}
            <path
              d={"M2 " + (h - 10) + "h19"}
              stroke="#a3afbf"
              strokeDasharray="2 2"
            />
          </g>
        ))
      )}
    </g>
  );
}
const Floor = memo(function Floor() {
  return (
    <>
      <defs>
        <pattern
          id="studio-grid"
          width="30"
          height="30"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 30V0H30" fill="none" stroke="#ccdfff" opacity=".14" />
          <circle r="1.6" fill="#aac6db" opacity=".35" />
        </pattern>
      </defs>
      {["REŽIE", "STUDIO", "ARCHIV", "VYSÍLAČ", "LABORATOŘ"].map((name, i) => (
        <g
          key={i}
          transform={"translate(" + 240 * i + " 0)"}
          color={accents[i]}
        >
          <rect
            width="240"
            height="360"
            fill={["#112c40", "#332638", "#231f41", "#103439", "#382139"][i]}
          />
          <rect width="240" height="360" fill="url(#studio-grid)" />
          <path
            d="M15 140V34L34 14H206L225 34V140M15 220V326L34 346H206L225 326V220"
            fill="none"
            stroke="currentColor"
            opacity=".48"
          />
          <rect
            x="62"
            y="7"
            width="116"
            height="25"
            rx="5"
            fill="#090f20"
            stroke="currentColor"
          />
          <text
            x="120"
            y="24"
            letterSpacing="2"
            fontSize="12"
            fill="currentColor"
          >
            0{i + 1}　{name}
          </text>
          <path
            d="M46 340H194"
            stroke="currentColor"
            strokeDasharray="4 5"
            opacity=".6"
          />
          {[-1, 1].map((side) => (
            <g key={side} transform={"translate(120 0) scale(" + side + " 1)"}>
              <path
                d="M-98 54v22m0 202v22"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                d="M-95 110L-72 137H-60M-95 250L-72 223H-60"
                stroke="currentColor"
                opacity=".45"
                fill="none"
              />
            </g>
          ))}
        </g>
      ))}
      <g fill="none" stroke="#ffba72">
        {[60, 76, 82].map((r) => (
          <circle
            key={r}
            cx="360"
            cy="180"
            r={r}
            opacity=".45"
            strokeDasharray={r === 76 ? "3 4" : "none"}
          />
        ))}
        <path
          d="M360 143L397 180L360 217L323 180Z M360 161L379 180L360 199L341 180Z"
          opacity=".4"
        />
      </g>
      <g fill="none" stroke="#62e8f5" opacity=".55">
        {[19, 38, 57].map((r) => (
          <circle key={r} cx="116" cy="180" r={r} />
        ))}
        <path d="M51 180H181M116 115V245" />
        <path
          className="radar"
          d="M116 180L116 123A57 57 0 0 1 152 136Z"
          fill="#62e8f555"
        />
      </g>
      {walls.map((box, index) => (
        <Console key={index} box={box} index={index} />
      ))}
      {[242, 478, 721, 961].map((x) => (
        <path
          key={x}
          d={"M" + (x - 10) + " 169l9 11-9 11m12-22l9 11-9 11"}
          stroke="#fff"
          opacity=".55"
          fill="none"
          strokeWidth="3"
        />
      ))}
    </>
  );
});
export default function MapView({ s }) {
  const me = s.players[s.me];
  const [compact, resize] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(max-width: 600px)");
    const change = () => resize(mq.matches);
    change();
    mq.addEventListener("change", change);
    return () => mq.removeEventListener("change", change);
  }, []);
  const width = me ? (compact ? 420 : 720) : 1200;
  const left = me ? Math.max(0, Math.min(1200 - width, me.x - width / 2)) : 0;
  return (
    <svg
      viewBox={left + " 0 " + width + " 360"}
      className="map"
      aria-label="Mapa studia Metropolis"
    >
      <Floor />
      {[840, 1080].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " 180)"}
          color={accents[i + 3]}
          opacity={s.done ? 1 : 0.45}
        >
          <circle
            r="48"
            stroke="currentColor"
            fill="currentColor"
            fillOpacity=".08"
            strokeDasharray="4 3"
          />
          <g fill="none" stroke="currentColor" strokeWidth="3">
            {i === 0 ? (
              <path d="M-30 0H-17L-10 -20L0 20L10 -20L16 0H30" />
            ) : (
              <path d="M-14 -24C-14 0 14 0 14 24M14 -24C14 0 -14 0 -14 24M-13 -19H13M-10 -12H10M-10 12H10M-13 19H13" />
            )}
          </g>
          <text fill="currentColor" y="65" fontSize="13">
            {!s.done
              ? "UZAMČENO"
              : s.mission?.solved[i]
                ? "✓ HOTOVO"
                : i
                  ? "VZOREK 07"
                  : "SIGNÁL"}
          </text>
        </g>
      ))}

      <g transform="translate(620 180)" color={s.done ? "#68eddb" : "#ff797c"}>
        <circle
          r="48"
          stroke="currentColor"
          fill="currentColor"
          fillOpacity=".08"
          strokeDasharray="7 4"
        />
        <circle
          r="32"
          className={s.done ? "" : "signal"}
          fill="currentColor"
          fillOpacity=".22"
        />
        <path
          d="M0 -22L20 13H-20Z"
          stroke="currentColor"
          strokeWidth="2"
          fill="#170f20"
        />
        <text y="8" fill="currentColor" fontSize="19">
          {s.done ? "✓" : "!"}
        </text>
        <text y="32" fontSize="11" fill="currentColor">
          {s.done ? "OK" : "ERROR"}
        </text>
      </g>
      {s.players.map((p, i) => (
        <Player key={i} p={p} i={i} mine={i === s.me} />
      ))}
    </svg>
  );
}
