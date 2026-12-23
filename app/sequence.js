import { memo } from "react";

const towers = Array.from({ length: 31 }, (_, i) => ({
  x: i * 42 - 36,
  h: 48 + ((i * 79) % 140),
}));
function Skyline({ crisis }) {
  return (
    <>
      <circle cx="600" cy="220" r="151" fill="url(#sunset)" />
      {[0, 1].map((layer) => (
        <g
          key={layer}
          transform={`translate(${layer * 18} ${layer * 74})`}
          opacity={layer ? 1 : 0.55}
        >
          {towers.map(({ x, h }, i) => (
            <g key={x} transform={`translate(${x} ${360 - h})`}>
              <path
                d="M0 400V20H6V8H20V0H30V16H39V400Z"
                fill={layer ? "#0c182e" : "#293047"}
              />
              <rect
                x="4"
                y="24"
                width="30"
                height={h}
                fill="url(#lit)"
                className={crisis && i % 3 ? "brownout" : ""}
              />
            </g>
          ))}
        </g>
      ))}
      <path
        d="M538 600L572 220L584 196L600 60L616 196L628 220L662 600"
        fill="#12172d"
        stroke="#f8d2ba"
        strokeWidth="2"
      />
      <path
        d="M600 91V403M574 225H626M570 248H630"
        stroke="currentColor"
        strokeWidth="4"
      />
      <circle cx="600" cy="62" r="7" fill="#fff" />
      <g className="shuttle">
        <path d="M-110 0H0L16 5H-110Z" fill="#fff9cd" />
        <path d="M-320 5H0" stroke="currentColor" strokeWidth="3" />
      </g>
      <path
        d="M0 460Q460 280 1200 450V780H0Z"
        fill="#0b1021"
        stroke="currentColor"
        strokeWidth="4"
      />
    </>
  );
}
function Vault({ count }) {
  return (
    <>
      <path
        d="M0 0L600 303L1200 0M0 660L600 303L1200 660"
        stroke="#c0acff"
        opacity=".35"
        strokeWidth="3"
      />
      <g className="iris">
        {[146, 180, 216].map((r, i) => (
          <circle
            key={r}
            cx="600"
            cy="224"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={i === 1 ? 10 : 2}
            strokeDasharray={i === 1 ? "2 12" : "90 18"}
          />
        ))}
      </g>
      {Array.from({ length: count }, (_, i) => {
        const offset = i - (count - 1) / 2;
        return (
          <g
            key={i}
            transform={`translate(${600 + offset * 93} ${142 + Math.abs(offset) * 20})`}
          >
            <rect
              width="76"
              height="196"
              x="-38"
              rx="38"
              fill="#14233e"
              stroke="#b899ff"
              strokeWidth="4"
            />
            <rect
              width="64"
              height="184"
              x="-32"
              y="6"
              rx="32"
              fill="url(#glassTube)"
            />
            <ellipse cy="57" rx="13" ry="17" fill="#292541" />
            <path
              d="M-8 71Q-32 78 -22 121L-15 115L-12 165H-3L0 120L4 165H13L16 112L22 121Q30 76 8 71Z"
              fill="#292541"
            />
            <path d="M-32 37H32M-32 155H32" stroke="#dbceff" strokeWidth="3" />
            <text y="221" fontSize="18" textAnchor="middle" fill="#e1dafa">
              0{i + 1}
            </text>
          </g>
        );
      })}
    </>
  );
}
export default memo(function Sequence({ scene, count, publish }) {
  const vault = scene === 15,
    crisis = scene === 10;
  const accent = vault ? "#ba93ff" : crisis ? "#ff855e" : "#5be7f8";
  return (
    <svg
      className={vault ? "sequence vault" : "sequence skyline"}
      aria-hidden="true"
      viewBox="0 0 1200 760"
      preserveAspectRatio="xMidYMin slice"
      style={{ color: accent }}
    >
      <defs>
        <radialGradient id="filmSky" cy="32%" r="66%">
          <stop stopColor={accent} />
          <stop
            offset=".56"
            stopColor={crisis && publish ? "#853243" : "#293455"}
          />
          <stop offset="1" stopColor="#060d1d" />
        </radialGradient>
        <linearGradient id="sunset" x2="0" y2="1">
          <stop stopColor="#fffcd9" />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
        <linearGradient id="glassTube">
          <stop stopColor="#674f92" />
          <stop offset=".46" stopColor="#d2fffb" />
          <stop offset="1" stopColor="#6962ad" />
        </linearGradient>
        <pattern id="lit" width="10" height="14" patternUnits="userSpaceOnUse">
          <rect width="4" height="7" fill={accent} />
        </pattern>
      </defs>
      <rect width="1200" height="760" fill="url(#filmSky)" />
      <g className="tracking">
        {vault ? <Vault count={count} /> : <Skyline crisis={crisis} />}
      </g>
    </svg>
  );
});
