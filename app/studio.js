import { memo, useEffect, useRef, useState } from "react";
import { colors, walls, partitions } from "./game";

const accents = ["#5ce6f3", "#ffba72", "#c196ff", "#5ce8b6", "#ff92c0"];
import { Avatar } from "./crew";
export { Avatar } from "./crew";
import { Complex, Beams, Gates } from "./complex";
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
      className={mine ? "actor local" : "actor"}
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
      <rect y="7" width={w} opacity=".45" height={h} rx="6" fill="#030916" />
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
      ) : x > 1000 ? (
        [14, 46, 78].map((a) => (
          <g key={a} transform={"translate(" + a + " 13)"}>
            <ellipse rx="12" ry="9" fill="#111e35" stroke="#bad8e4" />
            <rect
              x="-8"
              y="-19"
              width="16"
              height="30"
              rx="6"
              fill="#ef88b855"
              stroke="#ffaad2"
            />
            <path d="M-5 -14V4M-2 -15V-9" stroke="#ffdcee" strokeWidth="2" />
            <ellipse cy="-19" rx="8" ry="3" fill="#122042" stroke="#fbb0d1" />
          </g>
        ))
      ) : x === 325 ? (
        <g>
          <rect
            x="3"
            y="-6"
            width="64"
            height="26"
            fill="#0c1932"
            stroke="#e7a873"
            rx="4"
          />
          <text x="35" y="10" fontSize="10" fill="#ffce91" letterSpacing="2">
            {y < 100 ? "● LIVE" : "CAM 07"}
          </text>
          <path
            d="M10 24H60"
            stroke="#89ffff"
            strokeWidth="3"
            strokeDasharray="7 2"
          />
        </g>
      ) : x > 500 && x < 700 ? (
        [5, 32, 59].map((a) => (
          <g key={a} transform={"translate(" + a + " -6)"}>
            <rect
              width="24"
              height="34"
              fill="#101631"
              stroke="#8887bc"
              rx="2"
            />
            {[5, 12, 19, 26].map((n) => (
              <path
                key={n}
                d={"M3 " + n + "h18"}
                stroke="#b899ff"
                strokeDasharray="12 3 2"
                strokeWidth="2"
              />
            ))}
          </g>
        ))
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
      {walls.slice(0, -partitions.length).map((box, index) => (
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
  const [ratio, resize] = useState(16 / 9);
  useEffect(() => {
    const change = () => resize(window.innerWidth / window.innerHeight);
    change();
    window.addEventListener("resize", change);
    return () => window.removeEventListener("resize", change);
  }, []);
  const height = me
    ? Math.max(300, Math.min(590, 590 / Math.sqrt(ratio * 1.55)))
    : Math.max(680, 1200 / ratio);
  const width = height * ratio;
  const x = me
    ? Math.max(-width * 0.22, Math.min(1200 - width * 0.78, me.x - width / 2))
    : 600 - width / 2;
  const y = me
    ? Math.max(
        -160 - height * 0.36,
        Math.min(520 - height * 0.62, me.y - height * 0.47),
      )
    : 180 - height / 2;
  return (
    <svg
      viewBox={"0 0 " + width + " " + height}
      preserveAspectRatio="xMidYMid slice"
      className="map"
      aria-label="Mapa studia Metropolis"
    >
      <g className="lens">
        <g
          className="follow"
          style={{ transform: "translate(" + -x + "px," + -y + "px)" }}
        >
          <Complex />
          <Floor />
          <Gates players={s.players} />
          <Beams />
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

          <g
            transform="translate(620 180)"
            color={s.done ? "#68eddb" : "#ff797c"}
          >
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
        </g>
      </g>
    </svg>
  );
}
