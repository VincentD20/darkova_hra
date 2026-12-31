import { Citizen } from "./odraz-map";

const skies = {
  A: ["#384b70", "#ffc477", "#fff1a7"],
  B: ["#464362", "#dd8e78", "#ffce95"],
  C: ["#20536e", "#f4b588", "#8ef3d7"],
  D: ["#10182d", "#864e50", "#ff9859"],
};
export function Sunset({ code, lights }) {
  const dark = code === "D";
  const [top, horizon, lit] = skies[code];
  const [clinic, relay, tram] = lights ?? [];
  return (
    <svg
      viewBox="0 0 760 254"
      className="odSunset"
      role="img"
      aria-label={
        lights ? "Nemocnice, vysílač a koleje po záchraně města" : "Metropolis po posledním rozhodnutí"
      }
    >
      <defs>
        <linearGradient id="odDusk" x2="0" y2="1">
          <stop stopColor={top} />
          <stop offset="1" stopColor={horizon} />
        </linearGradient>
        <linearGradient id="odCanal" x2="0" y2="1">
          <stop stopColor={horizon} />
          <stop offset=".3" stopColor="#285269" />
          <stop offset="1" stopColor="#0b1c2a" />
        </linearGradient>
      </defs>
      <rect width="760" height="164" fill="url(#odDusk)" />
      <circle cx="480" cy="90" r="68" fill={lit} opacity=".14" />
      <circle cx="480" cy="90" r="48" fill={dark ? "#ec9c78" : "#ffefbb"} />
      <path
        d="M12 52Q80 47 175 52T330 49M420 64H611M455 70H568"
        stroke="#ffe8b5"
        opacity=".27"
        strokeWidth="4"
        fill="none"
      />
      {Array.from({ length: 34 }, (_, i) => (
        <path
          key={i}
          transform={"translate(" + i * 23 + " 161) scale(1 " + (0.7 + ((i * 13) % 41) / 28) + ")"}
          d="M-5 0V-45L13 -50H24V0"
          fill="#403650"
          opacity=".55"
        />
      ))}
      {Array.from({ length: 22 }, (_, i) => {
        const h = 32 + ((i * 57) % 76);
        return (
          <g key={i} transform={`translate(${i * 36 - 10} ${161 - h})`}>
            <path d={`M0 ${h}V9L8 0H30L37 9V${h}`} fill={i % 2 ? "#1a3246" : "#26354c"} />
            <path
              d="M6 17H30M6 25H30"
              stroke={dark ? "#34455b" : lit}
              opacity={i % 3 ? 0.64 : 0.3}
              strokeWidth="4"
              strokeDasharray="5 4"
            />
          </g>
        );
      })}
      <rect y="161" width="760" height="93" fill="url(#odCanal)" />
      {Array.from({ length: 19 }, (_, i) => (
        <path
          key={i}
          d={`M${458 + ((i * 17) % 47) - i * 2} ${164 + i * 5}h${37 + i * 3}`}
          stroke="#ffe1a3"
          opacity=".35"
          strokeWidth="2"
        />
      ))}
      {lights ? (
        <g strokeLinejoin="round">
          <g transform="translate(78 82)" stroke="#192635" strokeWidth="4">
            <path d="M-38 80V16H0V-25H86V2H134V80Z" fill="#426277" />
            <path d="M41 -17V9M28 -4H54" stroke={clinic ? "#9effda" : "#ba876a"} strokeWidth="9" />
            <path
              d="M-25 34H128M-25 51H128"
              stroke={clinic ? "#ffdb8d" : "#192a40"}
              strokeWidth="9"
              strokeDasharray="14 6"
            />
          </g>
          <path
            d="M563 162L607 40L653 162H634L607 84L583 162ZM580 115L634 135H580L632 115Z"
            fill="#24354c"
            stroke="#162b40"
            strokeWidth="4"
          />
          <circle cx="607" cy="39" r="7" fill={relay ? "#fff1b1" : "#6c4d51"} />
          {relay && (
            <path
              d="M591 22Q573 39 591 56M623 22Q641 39 623 56M580 11Q551 39 580 67M634 11Q663 39 634 67"
              stroke="#a3ffe6"
              strokeWidth="4"
              fill="none"
            />
          )}
          <path
            d="M0 196H760M74 196V257M391 196V257M712 196V257"
            fill="none"
            stroke="#101c2c"
            strokeWidth="14"
          />
          {tram ? (
            <g className="odTram">
              <rect
                x="215"
                y="146"
                width="224"
                height="43"
                rx="14"
                fill="#d97855"
                stroke="#142638"
                strokeWidth="4"
              />
              <path d="M226 164H429" stroke="#ffedac" strokeWidth="18" strokeDasharray="20 5" />
              <path d="M216 181H436" stroke="#ffdc99" strokeWidth="4" />
            </g>
          ) : (
            [0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${290 + i * 34} 189) scale(.8)`}>
                <Citizen i={i + 1} child={i === 1} />
              </g>
            ))
          )}
        </g>
      ) : (
        <>
          {code === "A" && (
            <g transform="translate(325 161)">
              <path d="M-51 0V-33L-25 -50V-108L0 -144L25 -108V-50L51 -33V0Z" fill="#1e3348" />
              <circle cy="-92" r="16" stroke={lit} fill="none" strokeWidth="6" />
              <path d="M0 -65V0" stroke={lit} strokeWidth="4" />
            </g>
          )}
          {code === "B" && (
            <path
              d="M205 198V104H280L264 119L280 133H205M598 198V97H529L541 112L529 124H598"
              fill="#bd5d54"
              stroke="#202a3f"
              strokeWidth="5"
            />
          )}
          {code === "C" && (
            <path
              d="M0 165Q137 39 298 143Q493 42 760 165"
              fill="none"
              stroke={lit}
              strokeWidth="6"
              strokeDasharray="4 10"
            />
          )}
          <path d="M0 176H198L271 216H396L474 254H0ZM760 176H643L570 208L523 254H760Z" fill="#142335" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${245 + i * 36} 211) scale(.9)`}>
              <Citizen i={i + 2} child={i === 1} />
            </g>
          ))}
          {dark &&
            [175, 386, 647].map((x) => (
              <g key={x} transform={"translate(" + x + " 198)"}>
                <circle r="34" fill="#ffb062" opacity=".17" />
                <path d="M0 4Q-9 -5 0 -18Q9 -5 0 4" fill="#ffc272" />
              </g>
            ))}
        </>
      )}
    </svg>
  );
}
