import { memo, useEffect, useState, useMemo } from "react";
import { tile, rooms, route, access, stations, target } from "./plan";
import { Avatar } from "./crew";
import { Walker, Fool, Mira, Traffic } from "./performers";
const tones = [
  "#83547f",
  "#49759f",
  "#357f9d",
  "#6859a0",
  "#86bfd6",
  "#347b7e",
  "#995634",
  "#415578",
  "#433955",
];
function ground(open) {
  const paths = {};
  for (let y = 2; y < 33; y++)
    for (let x = 2; x < 58; x++) {
      const type = tile(x, y, open);
      paths[type] =
        (paths[type] || "") + "M" + x * 32 + " " + y * 32 + "h32v32h-32Z";
    }
  return paths;
}
const maps = [ground(false), ground(true), ground("service")];
function Plant({ x, y }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <ellipse cy="9" rx="18" ry="12" fill="#163a51" />
      <ellipse rx="18" ry="11" fill="#ffeeba" />
      {[-55, -26, 0, 26, 55].map((a) => (
        <path
          key={a}
          transform={"rotate(" + a + ")"}
          d="M0 0Q-16 -23 0 -35Q14 -15 0 0"
          fill={a % 2 ? "#218a7b" : "#55e1ad"}
          stroke="#24665c"
        />
      ))}
    </g>
  );
}
function Device({ x, y, title }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <ellipse rx="34" ry="10" cy="12" fill="#142234" opacity=".42" />
      <rect
        x="-25"
        y="-25"
        width="50"
        height="38"
        rx="5"
        fill="#102442"
        stroke="#88eeff"
        strokeWidth="3"
      />
      <path
        d="M-19 4H19"
        stroke="#ffdf91"
        strokeWidth="3"
        strokeDasharray="9 3"
      />
      <text y="-6" fontSize="12" fill="#a8f4ff">
        {title}
      </text>
    </g>
  );
}
function Interior({ i }) {
  if (i === 4) return null;
  if (i === 0)
    return (
      <g>
        <path
          d="M140 107H372L345 165H167Z"
          fill="#341b42"
          stroke="#ffb5d3"
          strokeWidth="4"
        />
        <path d="M150 154H362M148 161H364" stroke="#ffa4c3" />
        <text x="256" y="185" fill="#ffe2f8" letterSpacing="4">
          HARMONY
        </text>
      </g>
    );
  if (i === 3)
    return (
      <g>
        {[80, 100, 120].map((r) => (
          <ellipse
            key={r}
            cx="256"
            cy="145"
            rx={r}
            ry={r * 0.66}
            fill="none"
            stroke="#9efcff"
            strokeDasharray="4 5"
          />
        ))}
        <path
          d="M226 145L256 115L286 145L256 175Z"
          stroke="#ffc676"
          fill="#5c5b95"
          strokeWidth="4"
        />
      </g>
    );
  if (i === 6)
    return (
      <g className="signal">
        <circle
          cx="256"
          cy="128"
          r="52"
          fill="#502733"
          stroke="#ffd889"
          strokeWidth="4"
        />
        <path d="M264 82L225 140H252L244 174L287 115H258Z" fill="#ffdb6a" />
      </g>
    );
  if (i === 8)
    return (
      <g>
        <rect
          x="202"
          y="62"
          width="108"
          height="143"
          rx="5"
          fill="#1e2339"
          stroke="#ff8c90"
          strokeWidth="4"
        />
        <path d="M256 64V202M213 74H299" stroke="#dc7894" strokeWidth="3" />
        <text x="256" y="135" fill="#ffaeba">
          ▼ 01
        </text>
      </g>
    );
  return (
    <g>
      {[0, 1, 2].map((n) => (
        <g
          key={n}
          transform={
            "translate(" +
            (i === 5 ? 95 : 165 + n * 74) +
            " " +
            (i === 5 ? 80 + n * 60 : i === 1 ? 184 : 163) +
            ")"
          }
        >
          <rect x="-32" y="-18" width="64" height="42" rx="6" fill="#102037" />
          <rect
            x="-32"
            y="-22"
            width="64"
            height="39"
            rx="6"
            fill={i === 1 ? "#e1ddc2" : "#375574"}
            stroke="#a9d8ea"
            strokeWidth="2"
          />
          <path
            d="M-23 -10H16M-23 -2H23M-23 6H5"
            stroke={i === 1 ? "#807447" : "#73edff"}
            strokeWidth="3"
          />
        </g>
      ))}
    </g>
  );
}
const Scene = memo(function Scene({ open, encounter, crisis, power, publish }) {
  const paths = maps[open === "service" ? 2 : +open];
  return (
    <>
      <defs>
        <pattern
          id="marble"
          width="64"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 1H64V64H0Z" fill="none" stroke="#e0fcff" opacity=".18" />
          <circle cx="3" cy="3" r="2" fill="#dcfaff" opacity=".45" />
        </pattern>
        <linearGradient id="glass" x2="0" y2="1">
          <stop stopColor="#d0f9ff" />
          <stop offset=".18" stopColor="#8baec8" />
          <stop offset=".2" stopColor="#466583" />
          <stop offset=".8" stopColor="#19304b" />
          <stop offset="1" stopColor="#071832" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#ffe99e" stopOpacity=".7" />
          <stop offset="1" stopColor="#fffcbe" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam" x2="0" y2="1">
          <stop stopColor="white" stopOpacity=".45" />
          <stop offset="1" stopColor="#9bffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="-2200" y="-2500" width="6500" height="6400" fill="#09192c" />
      <path d={paths.hall} fill={crisis ? "#333748" : "#607f99"} />
      <path d={paths.door} fill="#69d6cc" />
      {rooms.map((name, i) => {
        const h = i >= 3 && i < 6 ? 288 : 256;
        return (
          <g
            key={name}
            transform={
              "translate(" +
              (64 + 640 * (i % 3)) +
              " " +
              (64 + [0, 352, 736][Math.floor(i / 3)]) +
              ")"
            }
          >
            <rect
              x="32"
              y="32"
              width="448"
              height={h - 64}
              fill={crisis ? "#343455" : tones[i]}
            />
            {crisis && (
              <g>
                <path
                  d={`M42 52H470M42 ${h - 52}H470`}
                  stroke={power ? "#6ae7ce" : "#ff935a"}
                  strokeWidth="5"
                  strokeDasharray="22 9"
                />
                {[60, 452].map((x) => (
                  <g key={x} transform={"translate(" + x + " 47)"}>
                    <circle
                      r="26"
                      fill={power ? "#1aeab9" : "#ff622a"}
                      opacity=".22"
                      className="warningLight"
                    />
                    <circle r="7" fill={power ? "#afffee" : "#ffe6ad"} />
                  </g>
                ))}
              </g>
            )}
            <rect
              x="42"
              y="42"
              width="428"
              height={h - 84}
              fill="none"
              stroke="#ffe8aa"
              strokeWidth="2"
              opacity=".54"
              rx="19"
            />
            {[0, 1, 2].map((n) => (
              <ellipse
                key={n}
                cx="256"
                cy={h / 2}
                rx={56 + n * 18}
                ry={35 + n * 12}
                fill="none"
                stroke="#dbfaff"
                strokeWidth="2"
                opacity=".46"
                strokeDasharray={n === 1 ? "6 8" : "none"}
              />
            ))}
            <path
              d="M71 32H89L238 232H95ZM423 32H441L415 232H274Z"
              fill="url(#beam)"
            />
            <Interior i={i} />
            {i === 4 ? (
              <>
                <Plant x={160} y={65} />
                <Plant x={410} y={224} />
                {["#ffe889", "#c288ff", "#ff697c", "#54f6b6"].map((c, k) => (
                  <path
                    key={c}
                    d={"M" + (180 + k * 40) + " 32h24v30l-12 -6 -12 6Z"}
                    fill={c}
                  />
                ))}
              </>
            ) : (
              <>
                <Plant x={60} y={h - 56} />
                <Plant x={452} y={h - 56} />
                <Device
                  x={380}
                  y={86}
                  title={
                    [
                      "LIVE",
                      "A01",
                      "INFO",
                      "B",
                      "P01",
                      "HUB",
                      "MW",
                      "CAM",
                      "R01",
                    ][i]
                  }
                />
              </>
            )}
          </g>
        );
      })}
      <rect x="64" y="64" width="1792" height="992" fill="url(#marble)" />
      <path d={paths.void} fill="#09192c" />
      <path
        d={paths.wall}
        fill="url(#glass)"
        stroke="#0a213c"
        strokeWidth="2"
      />
      <path d={paths.locked} fill="#612c49" stroke="#ff9a88" strokeWidth="4" />
      {rooms.map((name, i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (320 + 640 * (i % 3)) +
            " " +
            [80, 464, 896][Math.floor(i / 3)] +
            ")"
          }
        >
          <rect
            x="-115"
            y="-14"
            width="230"
            height="28"
            rx="7"
            fill="#0c2036"
            stroke="#8ad9f0"
          />
          <text y="6" fill="#efffff" fontSize="17" letterSpacing="2">
            {name.toUpperCase()}
          </text>
        </g>
      ))}
      <ellipse cx="944" cy="535" rx="106" ry="59" fill="url(#halo)" />
      <g transform="translate(944 532)">
        <ellipse
          rx="44"
          ry="20"
          stroke="#ffedb9"
          strokeWidth="6"
          fill="#4886ad"
        />
        <g className="hologram">
          <path
            d="M0 -63L26 -34L0 0L-26 -34Z"
            fill="#9ffcff"
            stroke="#efffff"
            strokeWidth="3"
          />
          <path d="M0 -63V0L26 -34Z" fill="#57b9e8" />
          <ellipse
            cy="-24"
            rx="39"
            ry="11"
            stroke="white"
            strokeWidth="2"
            fill="none"
          />
        </g>
      </g>
      <Device x={784} y={496} title="INFO" />
      {!encounter && <Device x={784} y={624} title="SHOP" />}
      <Device x={176} y={528} title="A" />
      <Device x={464} y={528} title="B" />
      <Device x={816} y={240} title="RECEP" />
      <Device x={1424} y={240} title="MAP" />
      <g transform="translate(320 171) scale(1.7)">
        <Avatar i={1} />
      </g>
      <text x="955" y="375" fill="#dafbff" fontSize="19" letterSpacing="5">
        {crisis
          ? power
            ? "SLUŽBY　 ◆　 OBNOVENY"
            : publish
              ? "NOUZOVÝ STAV　 ◆　 VÝPADEK"
              : "NOUZOVÝ STAV　 ◆　 ZÁLOHA"
          : open
            ? "SERVIS　 ◆　 PROBÍHÁ AUDIT"
            : "HARMONY　 LIVE　 ◆　 FESTIVAL"}
      </text>
    </>
  );
});
export default function FestivalMap({ s, onTarget, near }) {
  const [ratio, set] = useState(16 / 9);
  useEffect(() => {
    const update = () => set(innerWidth / innerHeight);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const me = s.players[s.me],
    d = s.story.destination;
  const zone = access(s.story.scene),
    origin = zone === "origin",
    archive = zone === "archive";
  const tx = Math.floor(me?.x / 32),
    ty = Math.floor(me?.y / 32);
  const points = useMemo(
    () =>
      d
        ? route({ x: tx * 32, y: ty * 32 }, d, zone)
            .map((v) => v.x + "," + v.y)
            .join(" ")
        : "",
    [zone, tx, ty, d?.x, d?.y],
  );
  const h = me
    ? Math.max(410, Math.min(840, 740 / Math.sqrt(ratio * 1.6)))
    : origin
      ? Math.max(640, 1024 / ratio)
      : archive
        ? Math.max(544, 896 / ratio)
        : Math.max(1088, 1920 / ratio);
  const w = h * ratio;
  return (
    <svg
      className="map"
      onClick={onTarget}
      viewBox={"0 0 " + w + " " + h}
      aria-label={
        onTarget
          ? "Klepnutím dojdi k cíli nebo ho použij"
          : "Metropolis Central Complex"
      }
    >
      <g className="lens">
        <g
          className="follow"
          style={{
            transform:
              "translate(" +
              (w / 2 - (me?.x ?? (origin ? 512 : archive ? 448 : 960))) +
              "px," +
              (h * 0.5 - (me?.y ?? (origin ? 320 : archive ? 272 : 544))) +
              "px)",
          }}
        >
          {origin ? (
            <Origin />
          ) : archive ? (
            <Archive />
          ) : (
            <Scene
              open={zone}
              encounter={s.story.scene === 3}
              crisis={s.story.scene >= 10}
              power={s.story.servicesHeld}
              publish={s.story.publish}
            />
          )}
          {s.story.scene === 11 && (
            <g transform="translate(432 112)">
              <rect
                x="-82"
                y="-20"
                width="164"
                height="40"
                fill="#12152e"
                stroke="#eba865"
              />
              <text textAnchor="middle" y="6" fill="#ffda91" fontSize="14">
                {s.story.offline ? "BEZ SIGNÁLU" : "HARMONY LIVE"}
              </text>
            </g>
          )}
          {d && me && (
            <polyline
              points={points}
              stroke="#ffe372"
              strokeDasharray="6 11"
              strokeLinecap="round"
              fill="none"
              strokeWidth="5"
            />
          )}
          {d && (
            <g transform={"translate(" + d.x + " " + d.y + ")"}>
              <circle
                r="50"
                fill="#ffca5833"
                stroke="#ffea82"
                strokeWidth="4"
                strokeDasharray="8 5"
              />
              {!near && (
                <path
                  className="hologram"
                  d="M-13 -67H13L0 -47Z"
                  fill="#fff878"
                  stroke="#694421"
                  strokeWidth="2"
                />
              )}
            </g>
          )}
          {!archive && !origin && (
            <>
              {s.story.scene <= 3 && <Fool />}
              <Traffic crisis={s.story.scene >= 10} />
              {s.story.scene === 3 && <Mira {...target(3, me ? s.me : 0)} />}
            </>
          )}
          {s.players.map((a, i) => (
            <Walker
              key={i}
              {...a}
              i={i}
              mine={i === s.me}
              scene={s.story.scene}
              paused={s.paused}
              ready={i === s.me && !!near}
              working={i === s.me && !!(s.story.task || s.story.quiz)}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

const Archive = memo(function Archive() {
  return (
    <g textAnchor="middle">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <rect width="32" height="32" fill="#192139" stroke="#293350" />
        </pattern>
      </defs>
      <rect
        x="16"
        y="16"
        width="864"
        height="512"
        rx="26"
        fill="url(#grid)"
        stroke="#596382"
        strokeWidth="32"
      />
      <path
        d="M176 176H720V368H176Z M448 32V512"
        stroke="#d9b677"
        strokeWidth="2"
        fill="none"
        strokeDasharray="5 6"
      />
      <circle
        cx="448"
        cy="272"
        r="95"
        fill="#12172b"
        stroke="#cfac65"
        strokeWidth="5"
      />
      <circle
        cx="448"
        cy="272"
        r="86"
        fill="none"
        stroke="#cfac65"
        strokeDasharray="2 8"
        strokeWidth="8"
      />
      <text x="448" y="278" fill="#ffe5ae" fontSize="21">
        ARCHIV
      </text>
      {stations[8].map(([x, y], i) => (
        <g
          key={i}
          transform={"translate(" + (x * 32 + 16) + " " + (y * 32 + 16) + ")"}
        >
          <rect
            x="-78"
            y="-55"
            width="156"
            height="48"
            rx="8"
            fill="#342b34"
            stroke="#e9b873"
            strokeWidth="3"
          />
          <text y="-25" fill="#ffe5ae" fontSize="16">
            {["HISTORIE", "PAMĚŤ", "AUTORIZACE", "KONTINUITA"][i]}
          </text>
        </g>
      ))}
    </g>
  );
});
const Origin = memo(function Origin() {
  return (
    <g textAnchor="middle">
      <rect
        x="16"
        y="16"
        width="992"
        height="608"
        rx="50"
        stroke="#674570"
        strokeWidth="32"
        fill="#17132b"
      />
      {[100, 160, 230].map((r) => (
        <circle
          key={r}
          cx="512"
          cy="320"
          r={r}
          strokeDasharray="3 12"
          strokeWidth="5"
          stroke="#8865ad"
          fill="none"
        />
      ))}
      {stations[17].map(([x, y], i) => (
        <g
          key={i}
          transform={"translate(" + (x * 32 + 16) + " " + (y * 32 + 16) + ")"}
        >
          <path
            d={"M0 0 L" + (512 - x * 32 - 16) + " " + (240 - y * 32 - 16)}
            stroke="#b37cda"
            strokeWidth="5"
          />
          <circle
            r="50"
            fill="#291d43"
            stroke={["#89ebca", "#f8b457", "#76cffa"][i]}
            strokeWidth="6"
          />
          <text y="-68" fill="white" fontSize="18">
            {["ŽIVOT", "PAMĚŤ", "SÍŤ"][i]}
          </text>
        </g>
      ))}
      <circle
        cx="512"
        cy="240"
        r="48"
        stroke="#eacaff"
        strokeWidth="3"
        fill="#794892"
      />
      <text x="512" y="158" fill="#eacaff" fontSize="22">
        KOMORA PŮVODU
      </text>
    </g>
  );
});
