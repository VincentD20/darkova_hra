import { memo } from "react";
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
function Tower({ x, y, size = 1, accent = "#83f7ff" }) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + size + ")"}
      color={accent}
    >
      <path
        d="M-59 800V168L-42 142V34L-19 0H19L43 34V237L61 259V800"
        fill="url(#metal)"
        stroke="#77c8ed"
      />
      <path d="M-39 153V45H-18V670H-39ZM8 28H32V630H8Z" fill="url(#windows)" />
      <path
        d="M-52 650V176L-36 152M38 207V46L19 12H-17L-36 39M-12 62V443M53 486V265"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
      />
      <path d="M-14 3L0 -107L12 3" fill="#162844" stroke="#a9eaff" />
      <circle cy="-107" r="3" fill="white" />
      {[82, 91, 216, 221].map((c) => (
        <ellipse
          key={c}
          cy={c}
          rx={c > 100 ? 71 : 57}
          ry="9"
          stroke="currentColor"
          strokeWidth="2"
          fill="#203762"
          fillOpacity=".45"
        />
      ))}
      <path
        d="M-29 258H27V376H-29Z"
        fill="currentColor"
        fillOpacity=".28"
        stroke="currentColor"
      />
      <circle
        cy="317"
        r="21"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M0 279V355M-11 317L0 297L11 317L0 337Z"
        stroke="white"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}
export default memo(function City() {
  return (
    <svg
      className="city"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sky" cx="73%" cy="59%" r="66%">
          {[
            "#fff6c2",
            "#ffa9a3",
            "#9778d6",
            "#3c68a5",
            "#122948",
            "#060e1e",
          ].map((c, i) => (
            <stop
              key={c}
              offset={[0, 0.13, 0.29, 0.45, 0.72, 1][i]}
              stopColor={c}
            />
          ))}
        </radialGradient>
        <linearGradient id="metal">
          <stop stopColor="#0d1930" />
          <stop offset=".42" stopColor="#182f52" />
          <stop offset=".46" stopColor="#628ebe" />
          <stop offset=".55" stopColor="#214267" />
          <stop offset=".92" stopColor="#121f3d" />
          <stop offset="1" stopColor="#fdd1af" />
        </linearGradient>
        <linearGradient id="shade">
          <stop stopColor="#070e1c" />
          <stop offset=".34" stopColor="#091328e6" />
          <stop offset=".64" stopColor="#09132800" />
        </linearGradient>
        <linearGradient id="base" x2="0" y2="1">
          <stop stopColor="#08102000" />
          <stop offset="1" stopColor="#060d1b" />
        </linearGradient>
        <pattern
          id="windows"
          width="12"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <path d="M1 1H10M1 6H5" stroke="#78e6ff" strokeWidth="2" />
          <path d="M7 6H10" stroke="#ffdda5" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="1440" height="900" fill="url(#sky)" />
      {times(165, (i) => (
        <circle
          key={i}
          cx={(i * 179) % 1440}
          cy={(i * i * 23) % 597}
          r={(i % 3) * 0.55 + 0.45}
          fill="white"
          opacity=".6"
        />
      ))}
      <g transform="translate(1040 475)">
        <circle r="159" fill="#fff6ca" />
        {[175, 184, 212, 296, 300, 382].map((r) => (
          <circle
            key={r}
            r={r}
            fill="none"
            stroke="#fff9d8"
            opacity=".46"
            strokeDasharray={r === 212 ? "1 6" : "none"}
          />
        ))}
        <ellipse
          rx="465"
          ry="94"
          transform="rotate(-24)"
          fill="none"
          stroke="#cafaff"
          opacity=".6"
        />
      </g>
      {[0, 1, 2].map((j) => (
        <g key={j} opacity={[0.38, 0.68, 1][j]}>
          {times(43, (i) => {
            const h = 120 + ((i * 91 + j * 121) % 201);
            return (
              <g
                key={i}
                transform={
                  "translate(" +
                  (i * 35 - j * 18) +
                  " " +
                  (736 + j * 84 - h) +
                  ")"
                }
              >
                <path
                  d="M0 400V22L20 0H32V54H43V400"
                  fill={["#9b69a0", "#415283", "#102342"][j]}
                />
                <path d="M19 4V-31M32 4V236" stroke="#ffd0b5" />
                <rect
                  y="27"
                  width="25"
                  height={h}
                  fill="url(#windows)"
                  opacity=".55"
                />
              </g>
            );
          })}
        </g>
      ))}
      <Tower x={905} y={390} size={0.53} accent="#ffd594" />
      <Tower x={1175} y={370} size={0.67} />
      <Tower x={794} y={218} size={0.91} />
      <Tower x={1324} y={137} size={1.31} accent="#c4a0ff" />
      <Tower x={612} y={329} size={1.14} accent="#89d1ff" />
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={"translate(0 " + (295 + i * 113) + ") rotate(-7)"}
        >
          <g className="shuttle" style={{ animationDelay: -i * 9 + "s" }}>
            <path d="M0 0h-152" stroke="#95faff" opacity=".65" />
            <path d="M-4 -5H24L42 2H0Z" fill="#eeffff" />
            <path d="M0 3H35" stroke="#152641" strokeWidth="4" />
          </g>
        </g>
      ))}
      <path
        d="M-10 530Q605 886 1450 601"
        stroke="#111f39"
        strokeWidth="39"
        fill="none"
      />
      <path
        d="M-10 512Q605 868 1450 583M-10 523Q605 879 1450 594"
        stroke="#74e9ff"
        strokeWidth="2"
        fill="none"
      />
      <path
        className="traffic"
        d="M-10 508Q605 864 1450 579"
        stroke="white"
        strokeWidth="5"
        strokeDasharray="63 382"
        fill="none"
      />
      <Tower x={1440} y={478} size={2} />
      <rect y="665" width="1440" height="235" fill="url(#base)" />
      <rect width="1440" height="900" fill="url(#shade)" />
    </svg>
  );
});
