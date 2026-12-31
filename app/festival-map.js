import CityMap from "./odraz-map";
import { HomeCorner, DistrictDisplays } from "./celebration";
import { Patrol } from "./patrol-view";
import { rooms } from "./negative";
import { frames } from "./harbor";
import { memo, useEffect, useState, useMemo } from "react";
import { columns, walkingRoute, access, stations, target } from "./plan";
import { shelves, plates } from "./vault";
import { dispatcher } from "./dispatch";
import { Scene } from "./district";
import { Walker, Fool, Mira, Traffic, Pedestrians } from "./performers";
export default function FestivalMap({ s, onTarget, near, onReel, children }) {
  const [ratio, set] = useState(() =>
    typeof window === "undefined" ? 16 / 9 : innerWidth / innerHeight,
  );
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
        ? walkingRoute({ x: tx * 32, y: ty * 32 }, d, zone)
            .map((v) => v.x + "," + v.y)
            .join(" ")
        : "",
    [zone, tx, ty, d?.x, d?.y],
  );
  // Fit the shared camera around the party and their destinations.
  const visible=s.players.filter(p=>!s.arc||p.deck===s.field.deck);
  const group = s.field && !me ? [...visible,...s.field.sites] : null;
  const xs=group?.map(p=>p.x), ys=group?.map(p=>p.y);
  const mid = a => (Math.max(...a)+Math.min(...a))/2;
  const span = a => Math.max(...a)-Math.min(...a);
  const h = group ? Math.max(630,(span(ys)+240)*1.37,(span(xs)+310)/ratio)
    : me && s.arc
    ? Math.max(640,Math.min(990,980/Math.sqrt(ratio*1.6)))
    : me
    ? Math.max(410, Math.min(840, 740 / Math.sqrt(ratio * 1.6)))
    : origin
      ? Math.max(640, 1024 / ratio)
      : archive
        ? Math.max(544, 896 / ratio)
        : Math.max(1088, (columns * 32) / ratio);
  const w = h * ratio;
  // Paint the local player last. Give a shared position one name instead of a stack of labels.
  const actors = [];
  s.players.forEach((a, i) => {
    if (!s.arc || (a.deck === s.field.deck && i !== s.me)) actors.push({ a, i });
  });
  if (s.arc && me) actors.push({ a: me, i: s.me });
  function label(a, index) {
    if (s.arc && actors.some(({ a: b }, j) =>
      j > index && Math.abs(a.x - b.x) < 56 && Math.abs(a.y - b.y) < 19
    )) return "";
    return a.role || (a.profile ? a.profile.badge + " " + a.name : a.name);
  }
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
              (w / 2 -
                (group ? mid(xs) : me?.x ?? (origin ? 512 : archive ? 448 : columns * 16))) +
              "px," +
              (h * 0.5 - (group ? mid(ys)-h*.045 : me?.y ?? (origin ? 320 : archive ? 272 : 544))) +
              "px)",
          }}
        >
          {s.arc ? <CityMap zone={zone} ch={s.arc.ch} links={s.arc.links} resistance={s.arc.resistance} news={s.arc.news} ally={s.arc.ally} bread={s.arc.bread} escort={s.arc.ch===2&&["walking","family","patrol"].includes(s.arc.escort)}/> : origin ? (
            <Origin />
          ) : archive ? (
            <>
              <Archive />
              {s.story.vault && !s.story.unsealed && (
                <Patrol
                  {...s.story.vault.guard}
                  alert={s.story.vault.warning}
                />
              )}
              {s.story.vault &&
                plates.map(({ x, y }, i) => (
                  <g
                    key={i}
                    transform={`translate(${x} ${y})`}
                    stroke={s.story.vault.lights[i] ? "#64ffe8" : "#ffbe76"}
                  >
                    <circle r="50" fill="#192132" strokeWidth="4" />
                    <circle
                      r="39"
                      strokeDasharray="3 5"
                      fill="#264155"
                      strokeWidth="6"
                    />
                    <text textAnchor="middle" y="9" fontSize="26" fill="white">
                      {i ? "B" : "A"}
                    </text>
                  </g>
                ))}
            </>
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
          {!s.arc && !archive && !origin && (
            <>
              {s.story.scene <= 3 && <Fool />}
              <Pedestrians paused={s.paused} crisis={s.story.scene >= 10} />
              {s.story.scene <= 3 && (
                <g
                  transform={`translate(${dispatcher.x} ${dispatcher.y})`}
                  pointerEvents="none"
                >
                  <ellipse cy="15" rx="14" ry="5" fill="#12152e88" />
                  <path d="M-8 16V4H8V16H2V9H-2V16Z" fill="#283459" />
                  <path
                    d="M-6 -4L-13 9L11 9L7 -4Z"
                    fill="#ffc352"
                    stroke="#43284a"
                    strokeWidth="2"
                  />
                  <circle
                    cy="-10"
                    r="10"
                    fill="#d78c66"
                    stroke="#43284a"
                    strokeWidth="2"
                  />
                  <path
                    d="M-11 -9Q-14 -24 0 -23Q14 -23 10 -7L4 -16L-6 -10Z"
                    fill="#633240"
                  />
                  <path
                    d="M-4 -11v3M4 -11v3M-2 -5h4M10 -4v-9"
                    stroke="#351f35"
                    strokeWidth="2"
                  />
                  <rect
                    x="7"
                    y="-5"
                    width="7"
                    height="12"
                    rx="2"
                    fill="#242b49"
                  />
                  <circle cx="10" r="2" fill="#75fff0" />
                  <text
                    y="-31"
                    textAnchor="middle"
                    fill="#ffda85"
                    stroke="#241934"
                    strokeWidth="4"
                    paintOrder="stroke"
                    fontSize="14"
                  >
                    ✧ Bára
                  </text>
                </g>
              )}
              <Traffic crisis={s.story.scene >= 10} />
              {s.story.scene === 3 && <Mira {...target(3, me ? s.me : 0)} />}
            </>
          )}
          {onReel &&
            frames.map(
              ({ place, at: [x, y] }, i) =>
                !s.story.bag.reels.includes(i) &&
                !(s.story.film.tour && s.story.film.index === i) && (
                  <g
                    key={i}
                    transform={`translate(${x * 32 + 16} ${y * 32 + 16})`}
                    style={{ cursor: "pointer" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onReel(i);
                    }}
                  >
                    <title>{place}</title>
                    <circle
                      r="33"
                      fill="#14152bdd"
                      stroke="#ffcb7a"
                      strokeWidth="3"
                    />
                    <circle r="19" fill="#ffcc84" />
                    <path
                      d="M0 -10h.1M-10 0h.1M10 0h.1M0 10h.1"
                      stroke="#322649"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path d="M0 18H23" stroke="#ffcc84" strokeWidth="3" />
                  </g>
                ),
            )}
          {[5, 7].includes(s.story.scene) &&
            rooms.map(({ x, y }, i) => (
              <g
                key={i}
                transform={`translate(${x} ${y - 15})`}
                pointerEvents="none"
              >
                <ellipse cy="15" rx="33" ry="9" fill="#14132b88" />
                <path
                  d="M-29 -6H30V13H-29Z"
                  fill="#824635"
                  stroke="#291d32"
                  strokeWidth="3"
                />
                <path d="M-29 -6L-23 -18H23L30 -6Z" fill="#e2a56d" />
                {i === 0 ? (
                  <g fill="#4a4563" stroke="#ffce8a" strokeWidth="3">
                    <rect x="-15" y="-25" width="31" height="15" />
                    <circle cx="-10" cy="-32" r="9" />
                    <circle cx="10" cy="-32" r="9" />
                    <path d="M16 -20L26 -26V-12Z" />
                  </g>
                ) : (
                  <>
                    <path d="M-22 -13L2 -16L11 -9L-17 -7Z" fill="#ffdfa1" />
                    <path
                      d="M4 -12H22M13 -12V-27"
                      stroke="#342733"
                      strokeWidth="7"
                    />
                    <circle cx="13" cy="-28" r="6" fill="#c4554a" />
                  </>
                )}
                <path d="M-8 2H8" stroke="#ffcf83" strokeWidth="4" />
              </g>
            ))}
          {s.story.home ? (
            <>
              <HomeCorner home={s.story.home} scene={s.story.scene} />
              <DistrictDisplays posters={s.story.home.posters} />
            </>
          ) : (
            s.story.pet && (
              <g transform="translate(335 210)">
                <title>{s.story.pet}</title>
                <ellipse rx="15" ry="4" fill="#12132888" />
                <path
                  d="M-9 -9Q-19 -10 -15 -17M-6 -9V-2M6 -9V-2"
                  stroke="#dc9857"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
                <ellipse cy="-10" rx="11" ry="6" fill="#eeb274" />
                <circle cx="8" cy="-16" r="7" fill="#ffcf96" />
                <ellipse cx="3" cy="-15" rx="3" ry="6" fill="#834836" />
                <circle cx="11" cy="-17" r="1.5" />
                <circle cx="15" cy="-14" r="2" />
              </g>
            )
          )}
          {children}
          {actors.map(({ a, i }, k) => (
            <Walker
              key={i}
              {...a}
              name={label(a, k)}
              i={a.avatar??i}
              concealed={i === s.me && !!s.story.vault?.hidden}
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
        <pattern
          id="files"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <rect width="32" height="32" fill="#3c2933" />
          <path
            d="M5 5V26M13 7V26M22 4V26M28 9V26"
            stroke="#ad7159"
            strokeWidth="5"
          />
          <path d="M0 26H32" stroke="#e1ae77" strokeWidth="3" />
          <path d="M3 19H16M20 14H25" stroke="#ffd19e" strokeWidth="2" />
        </pattern>
        <pattern id="grid" width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill="#2c2632" stroke="#413243" />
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
      {shelves.map(([x, y, w, h]) => (
        <g key={x + "-" + y}>
          <rect
            x={32 * x}
            y={32 * y + 7}
            width={32 * w}
            height={32 * h}
            rx="4"
            fill="#0c0b1b"
          />
          <rect
            x={32 * x}
            y={32 * y}
            width={32 * w}
            height={32 * h}
            rx="4"
            stroke="#774741"
            strokeWidth="3"
            fill="url(#files)"
          />
        </g>
      ))}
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
      <defs>
        <pattern
          id="grate"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0H12V12" stroke="#68819d" opacity=".34" fill="none" />
        </pattern>
        <linearGradient id="glass">
          <stop stopColor="#40667d" />
          <stop offset=".45" stopColor="#98eedd" />
          <stop offset="1" stopColor="#144757" />
        </linearGradient>
      </defs>
      <path
        d="M44 74H225L299 148V480L240 539H45M982 141H821L720 242V450L803 533H982"
        fill="none"
        stroke="#392c53"
        strokeWidth="58"
      />
      {[
        [100, 129, 8],
        [198, 129, 5],
        [832, 192, 3],
      ].map(([x, y, v], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path
            d={`M0 52V115H${i === 2 ? -128 : 198 - x}L${512 - x} ${240 - y}`}
            fill="none"
            stroke="#43788b"
            strokeWidth="12"
          />
          <rect
            x="-36"
            y="-75"
            width="72"
            height="150"
            rx="14"
            fill="#12162a"
            stroke="#50627e"
            strokeWidth="4"
          />
          <rect
            x="-26"
            y="-57"
            width="52"
            height="103"
            rx="16"
            fill="none"
            stroke="#608699"
            strokeWidth="3"
          />
          <rect
            x="-22"
            y={i ? 36 : -53}
            width="44"
            height={i ? 6 : 95}
            rx="6"
            fill="url(#glass)"
          />
          <path
            d="M-21 -31h12M-21 -6h12M-21 19h12"
            stroke="#efffff"
            strokeWidth="3"
          />
          <text y="66" fill="#ccfaff" fontSize="16">
            {"ABC"[i]} · {v} l
          </text>
        </g>
      ))}
      <rect x="36" y="38" width="950" height="561" rx="36" fill="url(#grate)" />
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
