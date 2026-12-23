export default function City() {
  return (
    <svg
      className="city"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sky" cx="32%" cy="69%" r="66%">
          <stop stopColor="#ffba76" />
          <stop offset=".23" stopColor="#c56157" />
          <stop offset=".55" stopColor="#403452" />
          <stop offset="1" stopColor="#090f20" />
        </radialGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fff3bd" />
          <stop offset="1" stopColor="#ff8956" />
        </linearGradient>
        <pattern id="grid" width="9" height="14" patternUnits="userSpaceOnUse">
          <path stroke="#ffab70" strokeWidth="2" d="M1 1h4" />
        </pattern>
      </defs>
      <path fill="url(#sky)" d="M0 0H1440V900H0Z" />
      {Array.from({ length: 180 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 7193) % 1441}
          cy={(i * i * 73) % 625}
          r={(i % 3) * 0.45 + 0.3}
          fill="#fff"
          opacity=".55"
        />
      ))}
      {[161, 170, 215, 340, 344].map((r) => (
        <circle
          key={r}
          cx="460"
          cy="646"
          r={r}
          fill="none"
          stroke="#ffdaac"
          opacity=".29"
        />
      ))}
      <circle cx="460" cy="646" r="151" fill="url(#sun)" />
      {[0, 1, 2].map((j) => (
        <g key={j} fill={["#9f5055", "#472e46", "#11162a"][j]}>
          {Array.from({ length: 42 }, (_, i) => {
            const h =
              65 + ((i * 71 + j * 53) % 137) + Math.abs(i * 39 - 460) * 0.18;
            return (
              <g
                key={i}
                transform={
                  "translate(" +
                  (i * 39 - j * 13) +
                  " " +
                  (745 + j * 58 - h) +
                  ")"
                }
              >
                <path d={"M0 300V10L32 0V22H41V300Z"} />
                <path stroke="#ffae78" opacity=".55" d="M32 0V178M20 6v-32" />
                <rect
                  width="22"
                  y="24"
                  height={h * 0.7}
                  fill="url(#grid)"
                  opacity={(i % 4) * 0.13}
                />
              </g>
            );
          })}
        </g>
      ))}
      {[115, 690, 820, 1280].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + (475 + (i % 2) * 52) + ")"}
        >
          <path
            fill="#101426"
            stroke="#dc8264"
            d="M-50 440V145L-29 113V34L-8 12L0 -110L6 10L28 35V205L47 216V440"
          />
          <path
            stroke="#ffb973"
            strokeWidth="3"
            d="M24 50V180M-23 84V42L0 16M-42 157V286"
          />
          <rect
            x="-18"
            y="100"
            width="29"
            height="245"
            fill="url(#grid)"
            opacity=".55"
          />
          <ellipse
            rx="59"
            ry="9"
            cy="67"
            stroke="#ffaa77"
            fill="none"
            transform="rotate(-12)"
          />
        </g>
      ))}
      <path
        d="M-20 737Q470 916 1460 584V910H-20"
        fill="#080f1f"
        stroke="#f39969"
        strokeWidth="4"
      />
      <path
        d="M-20 753Q470 932 1460 600"
        stroke="#745071"
        fill="none"
        strokeWidth="4"
      />
    </svg>
  );
}
