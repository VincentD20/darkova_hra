import { memo } from "react";
import { shoreline, piers, scenery, frames } from "./harbor";

const land = shoreline
  .map(
    ([x, y, r, b]) =>
      `M${x * 32} ${y * 32}h${(r - x + 1) * 32}v${(b - y + 1) * 32}H${x * 32}Z`,
  )
  .join("");
function Prop({ kind }) {
  switch (kind) {
    case "beacon":
      return (
        <>
          <ellipse rx="66" ry="25" fill="#58445a" />
          <path d="M-46 0L-24 -106H24L46 0Q0 22 -46 0Z" fill="#fff0d3" />
          <path
            d="M-40 -27L-34 -58H34L40 -27Q0 -15 -40 -27ZM-29 -76L-24 -101H24L29 -76Z"
            fill="#ce494e"
            stroke="none"
          />
          <path d="M0 -107H25L46 0L18 8Z" fill="#392f513d" stroke="none" />
          <rect x="-32" y="-141" width="64" height="45" rx="5" fill="#ffc163" />
          <path
            d="M-39 -138L0 -166L39 -138ZM-10 5V-12Q0 -34 10 -12V5Z"
            fill="#38415c"
          />
          <circle cy="-118" r="13" fill="#fff2b0" stroke="none" />
          <path d="M-40 -96H40M-36 -113V-96M36 -113V-96" />
        </>
      );
    case "screen":
      return (
        <>
          <path d="M-85 0V-97H85V0" fill="#402742" strokeWidth="8" />
          <rect
            x="-97"
            y="-111"
            width="194"
            height="96"
            rx="8"
            fill="#ffe1a0"
          />
          <rect x="-87" y="-102" width="174" height="79" fill="#495584" />
          <circle cx="41" cy="-78" r="15" fill="#ffb675" stroke="none" />
          <path
            d="M-86 -43L-55 -62L-34 -48L6 -73L47 -38L85 -51V-24H-86Z"
            fill="#262b52"
            stroke="none"
          />
          <path
            d="M-52 -71L12 -96L-4 -65L-13 -76L-22 -63L-21 -75Z"
            fill="#fff3d4"
            strokeWidth="1.5"
          />
          {[-78, -42, 42, 78].map((x) => (
            <rect
              key={x}
              x={x - 13}
              y="-12"
              width="26"
              height="21"
              rx="6"
              fill="#bf5855"
            />
          ))}
        </>
      );
    case "boat":
      return (
        <>
          <path d="M-81 -32H78L54 0H-51Z" fill="#e97555" />
          <path d="M-71 -20H67" stroke="#ffe2b0" strokeWidth="5" />
          <path d="M-4 -33V-116L-70 -41H-4M7 -106L57 -42H7Z" fill="#ffedbd" />
          <path d="M-4 -116H31L-4 -100Z" fill="#e54a59" />
        </>
      );
    case "cafe":
      return (
        <>
          <rect x="-45" y="-46" width="90" height="46" rx="6" fill="#b8634d" />
          <rect x="-36" y="-39" width="72" height="26" fill="#4a3041" />
          <path d="M-55 -41L-30 -70H32L55 -41Z" fill="#50b9ac" />
          <path d="M-46 -10H46" stroke="#ffd584" strokeWidth="7" />
          <text y="-20" fill="#fff0bf" fontSize="13" stroke="none">
            LIMONÁDA
          </text>
        </>
      );
    default:
      return (
        <>
          <use href="#planeTree" x="-14" color="#47835f" />
          <use href="#planeTree" x="15" y="-15" color="#509890" />
        </>
      );
  }
}
export default memo(function Harbor({ crisis }) {
  return (
    <g textAnchor="middle">
      <defs>
        <linearGradient id="islandDusk" x2="0.5" y2="1">
          <stop stopColor="#436c6d" />
          <stop offset=".6" stopColor="#72926b" />
          <stop offset="1" stopColor="#c3976a" />
        </linearGradient>
        <clipPath id="islandBounds">
          <path d={land} />
        </clipPath>
      </defs>
      <path
        d={land}
        stroke="#2b4259"
        strokeWidth="30"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d={land}
        stroke="#ffc487"
        strokeWidth="18"
        strokeLinejoin="round"
        fill="none"
      />
      <path d={land} fill="url(#islandDusk)" />
      <g clipPath="url(#islandBounds)">
        <path
          d="M1950 350Q2020 328 2150 463T2422 492M2131 960Q2000 800 2136 620T2228 177M1984 819Q2177 759 2283 919L2420 967"
          fill="none"
          stroke="#e0b989"
          strokeWidth="75"
        />
        <path d={land} fill="url(#cobbles)" opacity=".34" />
        <ellipse
          cx="2275"
          cy="512"
          rx="169"
          ry="85"
          fill="#b2745d"
          stroke="#ffdb96"
          strokeWidth="7"
        />
        <ellipse cx="2275" cy="512" rx="152" ry="71" fill="#855879" />
        {Array.from({ length: 44 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${1990 + ((i * 137) % 522)} ${100 + ((i * 97) % 906)})`}
            d="M0 0l-6 -9M0 0l1 -14M1 0l8 -6"
            stroke="#394a514f"
            strokeWidth="3"
          />
        ))}
      </g>
      {piers.map(([x, y, r]) => (
        <g key={y} transform={`translate(${32 * x - 10} ${32 * y})`}>
          <rect
            width={(r - x + 1) * 32 + 20}
            height="64"
            rx="5"
            fill="#915349"
            stroke="#433047"
            strokeWidth="6"
          />
          <path
            d={`M0 32h${(r - x + 1) * 32 + 20}`}
            stroke="#e5a56d"
            strokeWidth="56"
            strokeDasharray="13 3"
          />
          {[0, (r - x + 1) * 32 + 20].map((dx) => (
            <g key={dx} transform={`translate(${dx} 0)`}>
              <circle r="6" fill="#ffe5aa" />
              <circle cy="64" r="6" fill="#ffe5aa" />
            </g>
          ))}
        </g>
      ))}
      {!crisis && (
        <path d="M2240 66L2715 -59V167Z" fill="#fff0a8" opacity=".22" />
      )}
      {scenery.map(([x, y, r, b, kind]) => (
        <g
          key={x + "-" + y}
          transform={`translate(${16 * (x + r + 1)} ${32 * (b + 1) - 9})`}
          stroke="#282544"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <ellipse rx="45" ry="13" fill="#23213e44" stroke="none" />
          <Prop kind={kind} />
        </g>
      ))}
      {frames.map(({ place, at: [x, y] }) => (
        <g key={place} transform={`translate(${32 * x + 16} ${32 * y + 16})`}>
          <circle r="21" fill="#29243e" stroke="#ffc781" strokeWidth="3" />
          <path d="M-11 -7H11V7H-11Z" fill="#f3bf80" />
          <path d="M-9 -5H9M-9 5H9" stroke="#25263a" strokeDasharray="3 2" />
          <rect x="-79" y="27" width="158" height="27" rx="13" fill="#28233b" />
          <text
            fill="#ffdb99"
            y="46"
            fontSize="15"
            fontWeight="700"
            letterSpacing="2"
          >
            {place.toUpperCase()}
          </text>
        </g>
      ))}
      {crisis && <path d={land} fill="#271045" opacity=".42" />}
    </g>
  );
});
