import { useId } from "react";

export function Projector({ index }) {
  return (
    <g stroke="#191d2c" strokeWidth="2.5">
      <ellipse cy="5" rx="39" ry="9" fill="#17152666" stroke="none" />
      <path d="M-32 -19H33L37 -3V9H-36V-3Z" fill="#754537" />
      <path d="M-33 -19H33L37 -3H-37Z" fill="#d08b53" />
      <rect x="-20" y="-35" width="32" height="22" rx="4" fill="#436370" />
      <path d="M12 -29L26 -34V-18L12 -21Z" fill="#ffca68" />
      {[-14, 5].map((x) => (
        <g key={x} transform={"translate(" + x + " -40)"}>
          <circle r="10" fill="#ffd691" />
          <circle r="6" fill="none" stroke="#755152" strokeDasharray="4 5" strokeWidth="5" />
          <circle r="2" fill="#152230" />
        </g>
      ))}
      <circle cy="1" r="10" fill="#203443" stroke="#dfa259" />
      <text y="6" fontSize="14" stroke="none" fill="#fff5be" fontWeight="bold">
        {index + 1}
      </text>
    </g>
  );
}
export function Seats() {
  return (
    <g>
      <ellipse cy="3" rx="49" ry="10" fill="#16101e80" />
      {[-30, 0, 30].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"} stroke="#311c30" strokeWidth="2">
          <path d="M-14 -14H14V4L9 8H-10L-14 3Z" fill="#65283d" />
          <rect x="-13" y="-25" width="26" height="24" rx="7" fill="#a7454e" />
          <path d="M-10 -19Q0 -25 10 -19" stroke="#e58d66" fill="none" />
          <path d="M-14 -8V2M14 -8V2" stroke="#dd9c57" strokeWidth="4" />
        </g>
      ))}
    </g>
  );
}
export function Auditorium() {
  return (
    <>
      <path d="M1184 863V316H1310V863Z" fill="#793043" stroke="#b9764e" strokeWidth="4" />
      <path
        d="M1194 856V320M1300 856V320"
        stroke="#ffd484"
        opacity=".8"
        strokeWidth="3"
        strokeDasharray="6 10"
      />
      <g transform="translate(1248 193)">
        <path d="M-367 2V-133H364V2" fill="#34182c" stroke="#c89c69" strokeWidth="5" />
        <rect x="-203" y="-117" width="406" height="106" fill="#f3cb8b" />
        <circle cy="-70" cx="-96" r="30" fill="#fff5c3" />
        {Array.from({ length: 28 }, (_, i) => (
          <path
            key={i}
            d={"M" + (-203 + i * 14.5) + " -11v-" + (17 + ((i * 37) % 42)) + "h14.5V-11"}
            fill={i % 3 ? "#674555" : "#815269"}
          />
        ))}
        <path d="M-154 -131H151L190 0H-194Z" fill="#ffdda526" />
        {[-1, 1].map((side) => (
          <g key={side} transform={"scale(" + side + " 1)"}>
            <path d="M113 -131Q167 -53 239 -40L191 5H315V-131Z" fill="#a02a43" />
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={
                  "M" +
                  (129 + i * 42) +
                  " -130 Q" +
                  (159 + i * 35) +
                  " -46 " +
                  (242 + i * 11) +
                  " -44L" +
                  (206 + i * 28) +
                  " 4"
                }
                stroke="#681e36"
                strokeWidth="19"
                fill="none"
              />
            ))}
            <path d="M230 -42Q260 -34 310 -50" stroke="#ecad55" strokeWidth="9" fill="none" />
          </g>
        ))}
        <text y="-66" fill="#3e2d38" fontSize="24" letterSpacing="9" fontWeight="bold">
          LUMEN
        </text>
        <path d="M-360 -3H357" stroke="#ffcd7e" strokeWidth="6" />
      </g>
      <path d="M1232 675L1069 204H1432L1247 675Z" fill="#ffe5a711" />
      {[9, 13, 17, 21, 25].map((y) => (
        <g key={y} transform={"translate(1248 " + y * 32 + ")"}>
          <path d="M-73 0h8M66 0h8" stroke="#ffdfa1" strokeLinecap="round" strokeWidth="6" />
        </g>
      ))}
      <g transform="translate(1264 941)">
        <path d="M-92 0H92L72 25H-70Z" fill="#aa624e" stroke="#eab770" strokeWidth="4" />
        <text y="19" letterSpacing="5" fill="#ffeabd" fontSize="15">
          FOYER
        </text>
      </g>
    </>
  );
}
export const piers = ["A", "B", "C"];
export const lit = (mask) =>
  [0, 1, 2, 3]
    .filter((i) => mask & (1 << i))
    .map((i) => i + 1)
    .join(", ");
export function Harbor({ dock = 1, mask = 11, page }) {
  const id = useId();
  const replay = page != null;
  return (
    <svg
      className="odHarbor"
      viewBox="0 0 480 210"
      role="img"
      aria-label={
        replay ? "Den obnovy u přívozu" : "Molo " + piers[dock] + ", svítí lampy " + (lit(mask) || "žádné")
      }
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#464371" />
          <stop offset="1" stopColor="#ffae72" />
        </linearGradient>
        <radialGradient id={id + "lamp"}>
          <stop stopColor="#fffbb4" stopOpacity=".7" />
          <stop offset="1" stopColor="#ffd480" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 0H480V124H0Z" fill={"url(#" + id + ")"} />
      <circle cx="367" cy="61" r="43" fill="#ffe3a3" />
      {Array.from({ length: 31 }, (_, i) => (
        <g key={i} transform={"translate(" + i * 16 + " " + (48 + ((i * 37) % 47)) + ")"}>
          <path d="M0 70V4L8 0L17 4V70" fill={i % 3 ? "#3f405d" : "#565274"} />
          <path d="M4 13H11M5 22H13M4 31H11" stroke={i % 2 ? "#f2b789" : "#998595"} strokeWidth="3" />
        </g>
      ))}
      <path d="M0 112H480V210H0Z" fill="#184359" />
      {Array.from({ length: 30 }, (_, i) => (
        <path
          key={i}
          d={"M" + ((i * 131) % 465) + " " + (118 + ((i * 27) % 85)) + "h" + (14 + (i % 5) * 7)}
          stroke={i % 3 ? "#417587" : "#eaad74"}
          opacity=".6"
          strokeWidth="2"
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={"translate(" + (26 + 142 * i) + " 113)"}>
          <path d="M0 0V-65" stroke="#151e33" strokeWidth="7" />
          <path
            d="M-12 -55H12L10 -80H-10Z"
            fill={mask & (1 << i) ? "#fff1a7" : "#1c2a43"}
            stroke="#242739"
            strokeWidth="4"
          />
          {mask & (1 << i) ? (
            <circle cy="-66" r="33" fill={"url(#" + id + "lamp)"} />
          ) : (
            <path d="M-8 -75L8 -59M-8 -59L8 -75" stroke="#b6bac6" strokeWidth="3" />
          )}
          {!replay && (
            <text
              y="-25"
              fill="#fff"
              fontSize="15"
              fontWeight="bold"
              stroke="#182338"
              strokeWidth="5"
              paintOrder="stroke"
            >
              {i + 1}
            </text>
          )}
        </g>
      ))}
      <path d="M0 112H480" stroke="#101c33" strokeWidth="9" />
      {!replay &&
        piers.map((name, i) => (
          <text
            key={name}
            x={98 + i * 142}
            y="107"
            fill="#fff1ce"
            stroke="#171e33"
            strokeWidth="5"
            paintOrder="stroke"
            fontWeight="bold"
            fontSize="22"
          >
            {name}
          </text>
        ))}
      <g transform={"translate(" + (98 + 142 * dock) + " 163)"}>
        <g className={page === 0 ? "odDepart" : ""} transform={page === 1 ? "translate(148 0)" : undefined}>
          <path fill="#f1ad6e" d="M-53 -9L-43 -34H36L43 -9" />
          <path d="M-39 -22H29" stroke="#1b4358" strokeWidth="12" strokeDasharray="14 4" />
          <path d="M-65 -12H65L41 6H-45Z" fill="#fbe8b6" stroke="#132539" strokeWidth="3" />
          <path d="M-52 -2H51" stroke="#bb4c52" strokeWidth="5" />
          <path d="M-61 12H34M-85 16H-32" stroke="#7ab5be" strokeWidth="2" />
        </g>
      </g>
      <path d="M0 181H480V210H0Z" fill="#744854" />
      <path d="M0 181H480" stroke="#f0aa68" strokeWidth="4" />
      <path d="M0 196H480" stroke="#503343" strokeWidth="27" strokeDasharray="3 24" />
      {replay && (
        <g transform="translate(66 177)">
          <ellipse rx="25" ry="6" fill="#322e46" />
          <path d="M-11 -24H10L15 -4H-15Z" fill="#44a598" stroke="#281e35" strokeWidth="3" />
          <circle cy="-35" r="13" fill="#ffc59d" />
          <path d="M-14 -31Q-20 -55 0 -52Q16 -54 14 -33L3 -43L-14 -32" fill="#533649" />
          <path d="M11 -18L31 -20L26 -13L34 -7L12 -10Z" fill="#ffdc58" />
        </g>
      )}
      {page === 1 && (
        <g transform="translate(275 16)">
          <rect width="179" height="110" rx="6" fill="#0c2234" stroke="#97e2ca" strokeWidth="2" />
          <g fill="#ccf8de" fontSize="17" fontWeight="bold">
            <text x="89" y="23">
              NA PALUBĚ
            </text>
            <text x="89" y="48">
              ✓　MIRA
            </text>
            <text x="89" y="71">
              ✓　ADA
            </text>
            <text x="89" y="97" fill="#ffda91" fontSize="16">
              PLÁN · −2 DNY
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}
