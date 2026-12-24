import { memo, useEffect, useState, useMemo } from "react";
import { tile, rooms, route, access, stations, target } from "./plan";
import { Avatar } from "./crew";
import { Walker, Fool, Mira, Traffic } from "./performers";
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
        fill="#0b1c21"
        stroke="#c3ae82"
        strokeWidth="2"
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
// Quadrants share a single bitmap. Reflect repeated rooms to vary the entrances.
const sets = [0, 1, 1, 2, null, 3, 3, 0, 2];
function Interior({ i, h }) {
  const set = sets[i];
  return (
    <svg
      x="32"
      y="32"
      width="448"
      height={h - 64}
      viewBox={
        set == null ? "0 0 2 2" : (set % 2) + " " + Math.floor(set / 2) + " 1 1"
      }
      preserveAspectRatio="none"
      overflow="hidden"
    >
      <image
        href={set == null ? "/maps/plaza.webp" : "/maps/rooms.webp"}
        width="2"
        height="2"
        preserveAspectRatio="none"
        transform={
          [2, 6, 7, 8].includes(i)
            ? "translate(2 0) scale(-1 1) translate(" +
              (set % 2 === 0 ? 1 : -1) +
              " 0)"
            : undefined
        }
      />
    </svg>
  );
}
const Scene = memo(function Scene({ open, encounter, crisis, power, publish }) {
  const paths = maps[open === "service" ? 2 : +open];
  return (
    <>
      <defs>
        <linearGradient
          id="stoneCap"
          gradientTransform="rotate(74)"
          spreadMethod="reflect"
          gradientUnits="userSpaceOnUse"
          x2="165"
        >
          <stop stopColor="#0d181b" />
          <stop offset=".43" stopColor="#354043" />
          <stop offset=".7" stopColor="#20282c" />
          <stop offset="1" stopColor="#151f25" />
        </linearGradient>
        <pattern
          id="shutters"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill="#401f17" />
          <path d="M1 0V8" stroke="#cf6440" strokeWidth="2" />
        </pattern>
        <radialGradient id="passLight">
          <stop stopColor="#ffc681" stopOpacity=".52" />
          <stop offset="1" stopColor="#ffba55" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="shade">
          <stop offset=".46" stopColor="#071320" stopOpacity="0" />
          <stop offset="1" stopColor="#041020" stopOpacity=".45" />
        </radialGradient>
      </defs>
      <rect x="-2200" y="-2500" width="6500" height="6400" fill="#091318" />
      <image
        href="/maps/plaza.webp"
        x="-480"
        y="-280"
        width="2880"
        height="1660"
        preserveAspectRatio="none"
      />
      <rect
        x="-480"
        y="-280"
        width="2880"
        height="1660"
        fill="#061827"
        opacity=".66"
      />
      <path d={paths.hall} fill="#b9ced1" opacity=".09" />
      <path
        d="M64 334H1856M64 402H1856M64 718H1856M64 786H1856"
        stroke="#fdd095"
        strokeWidth="2"
        opacity=".46"
      />
      <path d={paths.door} fill="#bcdfca" opacity=".19" />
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
            <Interior i={i} h={h} />
            <rect
              x="32"
              y="32"
              width="448"
              height={h - 64}
              fill="url(#shade)"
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
          </g>
        );
      })}
      <path
        d={paths.wall}
        transform="translate(2 7)"
        fill="#030a0c"
        opacity=".65"
      />
      <path
        d={paths.wall}
        transform="translate(-1 -2)"
        fill="#b9ac86"
        opacity=".63"
      />
      <path d={paths.wall} fill="url(#stoneCap)" opacity=".91" />
      {[576, 704, 1216, 1344].map((x) => (
        <g key={x}>
          {[466, 622].map((y) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              <ellipse rx="68" ry="92" fill="url(#passLight)" />
              <rect
                x="-5"
                y="-13"
                width="10"
                height="26"
                rx="3"
                fill="#372b28"
              />
              <rect
                x="-2"
                y="-10"
                width="4"
                height="20"
                rx="2"
                fill="#ffebb4"
              />
            </g>
          ))}
        </g>
      ))}
      {rooms.map((name, i) => {
        const x = 320 + 640 * (i % 3),
          y = [320, 416, 800][Math.floor(i / 3)];
        return (
          <g key={name} transform={`translate(${x} ${y})`}>
            {[-42, 42].map((offset) => (
              <g
                key={offset}
                transform={`translate(${offset} ${i < 3 ? -12 : 12})`}
              >
                <circle r="57" fill="url(#passLight)" />
                <rect
                  x="-4"
                  y="-3"
                  width="8"
                  height="6"
                  rx="2"
                  fill="#ffefc0"
                />
              </g>
            ))}
          </g>
        );
      })}
      {crisis && (
        <rect
          x="64"
          y="64"
          width="1792"
          height="992"
          fill={power ? "#07323d" : "#10091c"}
          opacity={power ? ".15" : ".42"}
        />
      )}
      <path
        d={paths.locked}
        fill="url(#shutters)"
        stroke="#ff9a88"
        strokeWidth="4"
      />
      {rooms.map((name, i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (320 + 640 * (i % 3)) +
            " " +
            [80, 430, 816][Math.floor(i / 3)] +
            ")"
          }
        >
          <rect
            x="-115"
            y="-14"
            width="230"
            height="28"
            rx="7"
            fill="#071318"
            opacity=".88"
            stroke="#af986c"
          />
          <text y="6" fill="#ffe9c3" fontSize="15" letterSpacing="2">
            {name.toUpperCase()}
          </text>
        </g>
      ))}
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
