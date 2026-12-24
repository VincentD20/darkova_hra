import { memo, useState } from "react";
import { bridges, district, venues, gardens, tile } from "./plan";
import Harbor from "./harbor-view";
import { Avatar } from "./crew";

// Compile the shared street plan once. A single path per surface keeps
// the moving camera independent of the number of floor tiles.
const surfaces = {},
  edges = [];
district.forEach((row, y) =>
  row.forEach((kind, x) => {
    if (x >= 58) return;
    const key = typeof kind === "object" ? "entrance" : kind;
    const left = x * 32,
      top = y * 32;
    surfaces[key] = (surfaces[key] || "") + `M${left} ${top}h32v32h-32Z`;
    if (kind === "wall") {
      for (const [a, b, d] of [
        [0, -1, "h32"],
        [-1, 0, "v32"],
        [1, 0, "m32 0v32"],
        [0, 1, "m0 32h32"],
      ])
        if (district[y + b]?.[x + a] !== "wall")
          edges.push(`M${left} ${top}${d}`);
    }
  }),
);
const outline = edges.join("");
const floors = [
  "#854d59",
  "#a58473",
  "#729895",
  "#47568c",
  "#526772",
  "#905d47",
  "#445879",
  "#493f62",
];
const groves = Array.from({ length: 43 }, (_, i) => [
  i * 48 - 40,
  34 - ((i * 47) % 66),
]).concat(
  Array.from({ length: 38 }, (_, i) => [i * 55 - 30, 1090 + ((i * 19) % 62)]),
  Array.from({ length: 22 }, (_, i) => [1868 + ((i * 47) % 66), i * 52]).filter(
    ([, y]) => y < 310 || (y > 415 && y < 810) || y > 925,
  ),
);
function Tree({ x, y, i }) {
  return (
    <use
      href="#planeTree"
      transform={`translate(${x} ${y}) scale(${0.72 + ((i * 17) % 8) * 0.055})`}
      color={["#328879", "#568f62", "#439988", "#c37950", "#33796a"][i % 5]}
    />
  );
}
function Stall({ x, y, color, title }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="#22233d" strokeWidth="2.5">
      <ellipse
        cy="15"
        rx="35"
        ry="12"
        fill="#382943"
        opacity=".36"
        stroke="none"
      />
      <rect x="-26" y="-19" width="52" height="41" rx="4" fill="#965043" />
      <rect x="-22" y="-10" width="44" height="25" fill="#36283e" />
      <path
        d="M-31 -8L-23 -29H23L31 -8V-2Q26 4 21 -2Q16 4 10 -2Q5 4 0 -2Q-5 4 -10 -2Q-16 4 -21 -2Q-26 4 -31 -2Z"
        fill={color}
      />
      <path
        fill="#fff1d2"
        stroke="none"
        d="M-21 -10L-16 -28H-9L-11 -10ZM-4 -10L-3 -28H3L5 -10ZM11 -10L9 -28H16L21 -10Z"
      />
      <path d="M-29 17H29" stroke="#ffd28c" strokeWidth="5" />
      <text y="12" fontSize="11" fontWeight="800" stroke="none" fill="#fff0b0">
        {title}
      </text>
    </g>
  );
}
function Garland({ x, y, width }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M0 0q${width / 2} 72 ${width} 0`}
        fill="none"
        stroke="#393045"
        strokeWidth="3"
      />
      {Array.from({ length: 13 }, (_, i) => {
        const t = (i + 1) / 14;
        return (
          <g
            key={i}
            transform={`translate(${t * width} ${144 * t * (1 - t)}) rotate(${(0.5 - t) * 32})`}
          >
            {i % 2 ? (
              <circle r="5" fill="#fff2b0" />
            ) : (
              <path
                d="M-9 0H9L0 19Z"
                fill={["#ff9971", "#ffe59d", "#68efd8"][i % 3]}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}
function Waterfront() {
  return (
    <>
      <path
        d="M43 736H1877V800H43Z"
        fill="url(#waves)"
        stroke="#754852"
        strokeWidth="8"
      />
      <path
        d="M45 733H1875M45 801H1875"
        fill="none"
        stroke="#f8c785"
        strokeWidth="4"
      />
      {bridges.map(([x, width]) => (
        <g key={x} transform={`translate(${x * 32} 730)`}>
          <rect
            width={width * 32}
            height="76"
            rx="3"
            fill="#b17050"
            stroke="#4d3344"
            strokeWidth="4"
          />
          <path
            d={`M0 37H${width * 32}`}
            stroke="#e09b65"
            strokeWidth="68"
            strokeDasharray="13 3"
          />
          {[0, width * 32].map((a) => (
            <g transform={`translate(${a} 0)`} key={a}>
              <path d="M0 0V75" stroke="#52323e" strokeWidth="8" />
              <path d="M0 0V75" stroke="#ffda91" strokeWidth="3" />
              <circle r="6" fill="#ffe5ae" />
              <circle cy="75" r="6" fill="#ffe5ae" />
            </g>
          ))}
        </g>
      ))}
      {[
        [150, 769],
        [1254, 764],
        [1428, 770],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            d="M-46 0Q-25 -33 46 0Q-25 33 -46 0"
            fill="#a05844"
            stroke="#ffcf83"
            strokeWidth="4"
          />
          <path d="M-15 -11V11M7 -9V9" stroke="#ffd088" strokeWidth="5" />
        </g>
      ))}
    </>
  );
}
function Promenade() {
  return (
    <>
      <path
        d="M578 388Q643 330 707 378T696 459Q622 459 578 388ZM664 672Q699 630 766 672T731 733H552Q470 690 664 672ZM1100 678Q1135 643 1243 659Q1344 673 1332 732H1160ZM1162 410Q1299 368 1281 489Q1178 519 1162 410Z"
        fill="#70936d"
        stroke="#f3bf83"
        strokeWidth="5"
      />
      {[
        [551, 692],
        [627, 689],
        [1289, 703],
        [708, 433],
        [1196, 471],
        [147, 390],
        [1306, 261],
        [1766, 393],
      ].map(([x, y], i) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) rotate(${i % 2 ? 12 : -9})`}
        >
          <rect
            x="-26"
            y="-10"
            width="52"
            height="19"
            rx="3"
            stroke="#583941"
            fill="#be744f"
            strokeWidth="4"
          />
          <path d="M-25 -3H25M-25 3H25" stroke="#ffce88" strokeWidth="3" />
          <path d="M-19 -11V11M19 -11V11" stroke="#563346" strokeWidth="4" />
        </g>
      ))}
      {[
        [669, 418],
        [752, 690],
        [1234, 458],
        [1266, 694],
        [162, 371],
        [1336, 201],
        [546, 334],
        [1802, 384],
        [413, 808],
        [1430, 806],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx="15" ry="5" fill="#412e4f" opacity=".42" />
          <path d="M0 0V-40" stroke="#47324a" strokeWidth="6" />
          <path
            d="M-10 -52H10L6 -34H-6Z"
            fill="#fff2b0"
            stroke="#56334b"
            strokeWidth="3"
          />
          <circle cy="-44" r="43" fill="url(#lampLight)" />
        </g>
      ))}
    </>
  );
}
function Details() {
  return (
    <>
      {/* Live stage with spotlights, civic desks, visitor counter. */}
      <path
        d="M145 99H380L367 155Q260 185 157 155Z"
        fill="#493552"
        stroke="#f99b85"
        strokeWidth="5"
      />
      <path
        d="M151 105L238 105L197 235H94ZM307 105H361L416 211H320Z"
        fill="#ffdb9f"
        opacity=".22"
      />
      <g transform="translate(287 151) scale(1.7)">
        <Avatar i={1} />
      </g>
      <path
        d="M916 131H1035V164H916ZM1068 284H1173V310H1068Z"
        fill="#593b46"
        stroke="#dfa668"
        strokeWidth="6"
      />
      <path
        d="M1512 185Q1540 283 1660 234"
        stroke="#354052"
        strokeWidth="34"
        fill="none"
      />
      <path
        d="M1512 179Q1540 277 1660 228"
        stroke="#ffc681"
        strokeWidth="20"
        fill="none"
      />
      <Stall x={1430} y={252} title="MAPY" color="#459d9c" />
      {/* Stepped amphitheatre */}
      {[0, 1, 2].map((n) => (
        <path
          key={n}
          d={`M${182 + n * 22} ${617 - n * 14}q${111 - n * 22} 60 ${222 - n * 44} 0`}
          fill="none"
          stroke={n === 1 ? "#ffbb7a" : "#7bc6d6"}
          strokeWidth="9"
          strokeDasharray="21 4"
        />
      ))}
      <ellipse
        cx="315"
        cy="517"
        rx="85"
        ry="48"
        stroke="#cec4ff"
        fill="#343a68"
        strokeWidth="4"
      />
      <path d="M315 482L352 517L315 553L278 517Z" fill="#bc8bea" />
      <path d="M315 482V553L278 517Z" fill="#f3ceff" />
      <Stall x={176} y={528} title="A" color="#d7546a" />
      <Stall x={464} y={528} title="B" color="#357da0" />
      {/* Workshop, generating station and sidings */}
      <path
        d="M1610 538H1754V635H1694M142 974H371V898H542"
        fill="none"
        stroke="#352f47"
        strokeWidth="21"
      />
      <path
        d="M1610 534H1754V631H1694M142 970H371V894H542"
        fill="none"
        stroke="#eda556"
        strokeWidth="11"
      />
      {[286, 371, 456].map((x) => (
        <g key={x} transform={`translate(${x} 918)`}>
          <circle r="30" fill="#31354c" stroke="#e8b88b" strokeWidth="6" />
          <path d="M4 -22L-13 4H0L-5 21L15 -4H2Z" fill="#ffc650" />
        </g>
      ))}
      <path
        d="M890 948L920 933H1013L1043 948"
        fill="none"
        stroke="#78b0c3"
        strokeWidth="23"
      />
      <path d="M1424 916H1732M1424 950H1732" stroke="#b48b90" strokeWidth="5" />
      <path
        d="M1424 933H1732"
        stroke="#211f3b"
        strokeDasharray="10 14"
        strokeWidth="25"
      />
      {[
        [1610, 475],
        [1651, 475],
        [1692, 556],
        [1382, 987],
        [1424, 987],
        [1510, 885],
        [1092, 957],
      ].map(([x, y]) => (
        <use key={x + "-" + y} href="#crate" x={x} y={y} />
      ))}
    </>
  );
}
export const Terrain = memo(function Terrain({
  open,
  encounter,
  crisis,
  power,
  publish,
}) {
  return (
    <>
      <defs>
        <radialGradient id="lampLight">
          <stop stopColor="#ffdc78" stopOpacity=".74" />
          <stop offset="1" stopColor="#ffc569" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="squareLight" x2=".28" y2="1">
          <stop stopColor="#9b8991" />
          <stop offset=".48" stopColor="#cf9a7f" />
          <stop offset="1" stopColor="#796786" />
        </linearGradient>
        <pattern
          id="cobbles"
          width="82"
          height="42"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 1H82M0 22H82M27 1V22M65 22V42"
            stroke="#462f50"
            opacity=".18"
            fill="none"
            strokeWidth="1.5"
          />
          <path
            d="M3 3H23M34 24H61"
            stroke="#ffdaa3"
            opacity=".35"
            strokeWidth="2"
          />
        </pattern>
        <pattern
          id="waves"
          width="94"
          height="46"
          patternUnits="userSpaceOnUse"
        >
          <rect width="94" height="46" fill="#286282" />
          <path
            d="M1 7q16 4 32 0M37 33q21 4 43 0"
            fill="none"
            stroke="#5899ab"
            strokeWidth="3"
          />
        </pattern>
        <g id="planeTree">
          <ellipse cy="6" cx="9" rx="35" ry="16" fill="#293049" opacity=".36" />
          <path d="M0 4V-40" stroke="#513744" strokeWidth="12" />
          <path
            d="M-28 -18Q-48 -34 -30 -53Q-32 -69 -14 -69Q-3 -93 20 -73Q43 -70 35 -46Q48 -25 22 -17Q6 0 -12 -14Z"
            fill="currentColor"
            stroke="#233d4a"
            strokeWidth="3"
          />
          <path
            d="M-30 -47Q-37 -65 -13 -68Q-2 -90 19 -71L10 -57Q-5 -62 -9 -49Z"
            fill="#e2de79"
            opacity=".53"
          />
          <path
            d="M-24 -28Q-9 -19 -2 -32Q18 -26 29 -41Q40 -23 20 -20Q4 -4 -12 -17Z"
            fill="#134264"
            opacity=".43"
          />
        </g>
        <g id="crate">
          <rect
            width="36"
            height="33"
            rx="4"
            fill="#ac6950"
            stroke="#3b2a46"
            strokeWidth="3"
          />
          <path
            d="M4 5H32L4 29H32Z"
            fill="none"
            stroke="#eeac70"
            strokeWidth="4"
          />
        </g>
      </defs>
      <rect x="-2200" y="-2500" width="6500" height="6400" fill="url(#waves)" />
      <rect
        x="44"
        y="52"
        width="1832"
        height="1020"
        rx="38"
        fill="url(#squareLight)"
        stroke="#433950"
        strokeWidth="18"
      />
      <rect x="62" y="64" width="1796" height="991" fill="url(#cobbles)" />
      <path
        d="M68 361Q585 315 713 501T1160 646T1850 370M688 1060Q611 812 871 653T1302 65"
        fill="none"
        stroke="#f7cf9f"
        strokeWidth="72"
        opacity=".22"
      />
      <path
        d="M68 361Q585 315 713 501T1160 646T1850 370M688 1060Q611 812 871 653T1302 65"
        fill="none"
        stroke="#fff1c8"
        strokeWidth="4"
        opacity=".45"
        strokeDasharray="14 12"
      />
      <ellipse
        cx="961"
        cy="560"
        rx="231"
        ry="127"
        fill="#f8c58a"
        opacity=".22"
        stroke="#fff1bc"
        strokeWidth="11"
      />
      <ellipse
        cx="961"
        cy="560"
        rx="215"
        ry="114"
        fill="none"
        stroke="#914f51"
        strokeWidth="3"
        strokeDasharray="30 7"
      />
      <Harbor crisis={crisis && !power} />
      <Waterfront />
      <Promenade />
      {groves.map(([x, y], i) => (
        <Tree key={i} x={x} y={y} i={i} />
      ))}
      <path d={surfaces.wall} fill="#372f47" transform="translate(4 9)" />
      <path d={surfaces.wall} fill="#624151" />
      <path d={surfaces.wall} transform="translate(0 -8)" fill="#a45751" />
      <path
        d={outline}
        transform="translate(0 -8)"
        stroke="#f6ad71"
        strokeWidth="4"
        fill="none"
      />
      {venues.map(({ name, label: [x, y] }, i) => (
        <g key={name}>
          <path d={surfaces[i]} fill={floors[i]} />
          <path d={surfaces[i]} fill="url(#cobbles)" opacity=".55" />
          <g transform={`translate(${x * 32 + 16} ${y * 32 + 6})`}>
            <rect
              x="-85"
              y="-15"
              width="170"
              height="30"
              rx="13"
              fill="#30263f"
              stroke="#f1ba79"
              strokeWidth="2"
            />
            <text
              y="5"
              fontSize="15"
              fontWeight="800"
              letterSpacing="1.5"
              fill="#ffedc5"
            >
              {name.toUpperCase()}
            </text>
          </g>
          {venues[i].doors.map(([a, b]) => (
            <rect
              key={a + "-" + b}
              x={a * 32}
              y={b * 32}
              width="32"
              height="32"
              fill={tile(a, b, open) === "locked" ? "#962f45" : "#f2c07e"}
              stroke={tile(a, b, open) === "locked" ? "#ff9174" : "#ffeaba"}
              strokeWidth="3"
              strokeDasharray="6 3"
            />
          ))}
        </g>
      ))}
      <Details />
      {gardens.map(
        ([x, y], i) =>
          x !== 31 &&
          x !== 32 && <Tree key={i} i={i} x={x * 32 + 16} y={y * 32 + 16} />,
      )}
      <g transform="translate(1024 480)">
        <ellipse cy="5" rx="43" ry="27" fill="#4a5269" />
        <ellipse
          rx="41"
          ry="24"
          fill="#4ebec9"
          stroke="#ffe0a2"
          strokeWidth="7"
        />
        <path
          d="M-28 1Q-19 -41 0 -17Q20 -43 28 1M0 -3V-51"
          stroke="#b2f6ec"
          strokeWidth="5"
          fill="none"
        />
        <circle cy="-53" r="7" fill="#d3fff2" />
      </g>
      <Garland x={586} y={326} width={457} />
      <Garland x={1184} y={311} width={335} />
      <Stall x={784} y={496} title="INFO" color="#ce534d" />
      <Stall x={1166} y={641} title="KINO" color="#b65383" />
      {crisis && (
        <rect
          x="44"
          y="52"
          width="1832"
          height="1020"
          rx="38"
          fill={power ? "#22558c" : "#271045"}
          opacity={power ? ".15" : ".42"}
        />
      )}
    </>
  );
});

export const Scene = memo(function Scene(props) {
  const { open, crisis, publish, power, encounter } = props;
  const [fallback, setFallback] = useState(false);
  const baked = !fallback && !crisis;
  return (
    <>
      {baked ? (
        <>
          <rect x="-2200" y="-2500" width="6500" height="6400" fill="#286282" />
          <image
            href="/district.webp"
            x="-80"
            y="-96"
            width="2720"
            height="1280"
            onError={() => setFallback(true)}
          />
          {open &&
            venues
              .filter((v) => v.restricted)
              .flatMap((v) =>
                v.doors.map(
                  ([a, b]) =>
                    tile(a, b, open) === "door" && (
                      <rect
                        key={a + "-" + b}
                        x={a * 32}
                        y={b * 32}
                        width="32"
                        height="32"
                        fill="#f2c07e"
                        stroke="#ffeaba"
                        strokeWidth="3"
                        strokeDasharray="6 3"
                      />
                    ),
                ),
              )}
        </>
      ) : (
        <Terrain {...props} />
      )}
      {!encounter && <Stall x={784} y={624} title="KÁVA" color="#398783" />}
      <text
        x="890"
        y="409"
        fontSize="18"
        fontWeight="800"
        letterSpacing="4"
        fill="#ffe5aa"
        stroke="#49364c"
        strokeWidth="5"
        paintOrder="stroke"
      >
        {crisis
          ? power
            ? "SLUŽBY OBNOVENY"
            : publish
              ? "VÝPADEK"
              : "ZÁLOŽNÍ PROVOZ"
          : open
            ? "PROBÍHÁ AUDIT"
            : "FESTIVAL • METROPOLIS"}
      </text>
    </>
  );
});
