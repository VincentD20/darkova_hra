export default function Horizon({ ending: e }) {
  const colors = e.temporary
    ? ["#3b3e62", "#ad8190"]
    : [
        ["#533b65", "#ffa66c"],
        ["#19445e", "#68dbc8"],
        ["#202440", "#bc7699"],
      ][e.index];
  return (
    <svg className="horizon" viewBox="0 0 480 108" aria-hidden="true">
      <defs>
        <linearGradient id="lastSky" x2="0" y2="1">
          <stop stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <rect width="480" height="108" fill="url(#lastSky)" />
      <circle
        cx={e.temporary ? 170 : 368}
        cy="50"
        r="28"
        fill="#ffedbc"
        opacity=".8"
      />
      <path
        d="M0 75L45 47L99 61L185 20L248 58L320 46L410 67L480 28V108H0Z"
        fill="#332947"
        opacity=".48"
      />
      {[30, 49, 39, 19, 36, 22, 44, 31, 16, 24, 32, 55, 43, 30, 18, 37, 29].map(
        (h, i) => (
          <g key={i} transform={`translate(${i * 29} ${90 - h})`}>
            <rect width="27" height={h} fill="#191c35" />
            <path
              d="M3 7h5m5 0h8M3 13h8m6 0h4"
              stroke={e.power || i % 3 === 0 ? "#ffe09f" : "#35384e"}
              strokeWidth="3"
            />
          </g>
        ),
      )}
      <path d="M0 86H480V108H0Z" fill="#101426" />
      {e.temporary ? (
        <g stroke="#ffc590" strokeWidth="3">
          <path d="M140 95V37H336V95" fill="#202238" />
          <path d="M162 54H300M162 67H250M162 80H200" strokeDasharray="12 6" />
        </g>
      ) : e.index === 0 ? (
        <g>
          <path d="M0 93H480" stroke="#fdd695" strokeWidth="3" />
          <path d="M61 91V68H266Q283 68 298 91Z" fill="#d67548" />
          <path
            d="M69 77H274"
            stroke="#ffe8be"
            strokeWidth="8"
            strokeDasharray="14 5"
          />
        </g>
      ) : e.index === 1 ? (
        <g stroke="#ffe4af" fill="none" strokeWidth="2">
          <path d="M235 92L250 31L265 92M241 70H259" />
          {[14, 24, 34].map((r) => (
            <circle key={r} cx="250" cy="38" r={r} strokeDasharray="9 5" />
          ))}
        </g>
      ) : (
        <path
          d="M190 92V42H211V24H223V11H235V24H247V42H268V92Z"
          stroke="#ffb88e"
          fill="#312545"
        />
      )}
    </svg>
  );
}
