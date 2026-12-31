import { councilMembers } from "./odraz-world";

const marks = [
  "M-9 10V-10H7V10M-8 -10L2 -6V8L-8 10M-2 2H-1",
  "M-13 0Q0 -17 13 0Q0 17 -13 0ZM4 0A4 4 0 1 1 -4 0A4 4 0 1 1 4 0",
  "M0 -11Q4 -7 10 -7Q11 6 0 12Q-11 6 -10 -7Q-4 -7 0 -11Z",
  "M0 -11V10M-5 10H5M-10 -7H10M-8 -7L-12 3H-4L-8 -7M8 -7L4 3H12L8 -7",
  "M1 0C0 -5 -7 0 -3 4C3 10 11 1 5 -6C-4 -15 -16 -2 -8 8Q0 16 10 8",
  "M-7 7Q-13 -6 10 -11Q13 10 -7 7ZM-10 11L4 -3",
  "M2 0A7 7 0 1 1 -12 0A7 7 0 1 1 2 0M12 0A7 7 0 1 1 -2 0A7 7 0 1 1 12 0",
];
const tones = ["#ffd58b", "#83ecff", "#8bbdff", "#ffc1ad", "#cdb4fa", "#93efc8", "#f2accc"];
const at = (x, y) => `translate(${32 * x + 16} ${32 * y + 16})`;
export function Seat({ index }) {
  const tint = tones[index];
  return (
    <g strokeLinejoin="round" strokeWidth="2">
      <ellipse rx="23" ry="14" cy="3" fill="#141527" opacity=".58" />
      <path d="M-19 2V-36Q0 -53 19 -36V2L9 10H-9Z" fill="#392f4b" stroke="#181931" />
      <path d="M-16 -4V-34Q0 -47 16 -34V-4L10 3H-10Z" fill="#21223e" stroke={tint} />
      <path d={marks[index]} transform="translate(0 -20)" stroke={tint} strokeLinecap="round" fill="none" />
      <path d="M-22 -8V3H-16V-8ZM16 -8V3H22V-8Z" fill="#caa37a" stroke="#291f32" />
    </g>
  );
}
export function Capsule({ open, index }) {
  const color = open ? "#88d1d1" : "#bcfff0";
  return (
    <g strokeWidth="2" strokeLinejoin="round">
      <ellipse cy="3" rx="26" ry="11" fill="#11172788" />
      <path d="M-19 3V-51Q0 -69 19 -51V3L9 11H-9Z" fill="#193445" stroke="#0f1b33" />
      <rect
        x="-13"
        width="26"
        height="45"
        y="-50"
        rx="11"
        fill={open ? "#0c2238" : "#4793a3"}
        stroke={color}
      />
      {open ? (
        <path d="M-9 -32H9M-9 -26H9M-9 -20H9" stroke="#305365" />
      ) : (
        <g fill="#20334d">
          <circle cy="-36" r="6" />
          <path d="M-8 -8V-22Q0 -31 8 -22V-8Z" />
        </g>
      )}
      <path
        transform={open ? "translate(15 -1) skewX(-11)" : ""}
        d="M-11 -7V-41Q0 -59 11 -41V-7Z"
        stroke="#e1fff5"
        fill="#bbfffa"
        opacity=".25"
      />
      <text stroke="none" fill="#caf3e7" fontSize="11" y="6">
        0{index + 1}
      </text>
    </g>
  );
}

export function CouncilFloor({ ch }) {
  const danger = ch >= 20;
  const tint = danger ? "#ff986e" : "#87dee6";
  return (
    <g fill="none" strokeLinecap="round">
      {councilMembers.map(([, , x, y], i) => (
        <g key={i} transform={at(x, y)}>
          <line
            x2={(38 - x) * 32}
            y2={(15 - y) * 32}
            stroke={tones[i]}
            strokeDasharray="3 11"
            strokeWidth="3"
            opacity=".48"
          />
          <ellipse rx="32" ry="19" stroke={tones[i]} strokeWidth="2" />
        </g>
      ))}
      <g transform={at(38, 15)}>
        <circle r="110" stroke="#14182b" strokeWidth="15" opacity=".6" />
        <circle r="110" stroke={tint} strokeWidth="3" strokeDasharray="87 12" />
        <circle r="83" stroke="#f7c687" strokeWidth="3" strokeDasharray="1 9" />
      </g>
      <g transform={at(38, 3)}>
        <path d="M-133 -38Q0 -102 133 -38V8Q0 -49 -133 8Z" fill="#162435" stroke="#907999" strokeWidth="6" />
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} transform={`translate(${(i - 3) * 36} ${(i - 3) ** 2 * 2 - 45}) rotate(${(i - 3) * 6})`}>
            <rect x="-16" y="-16" width="32" height="34" rx="4" fill="#254960" stroke={tint} />
            <path
              d={danger ? "M-10 -8L10 9M-10 9L10 -8" : marks[i]}
              stroke={danger ? tint : tones[i]}
              strokeWidth="2"
            />
          </g>
        ))}
      </g>
      <g transform={at(63, 14)}>
        <ellipse rx="128" ry="94" stroke="#131d32" strokeWidth="16" />
        <ellipse rx="128" ry="94" stroke={tint} strokeDasharray="40 12" strokeWidth="5" />
        <ellipse rx="88" ry="62" stroke={tint} strokeWidth="3" />
        <path d="M-128 0H-193L-231 38H-332M-123 -23H-201L-244 -64H-402" stroke="#14172b" strokeWidth="13" />
        <path
          d="M-128 0H-193L-231 38H-332M-123 -23H-201L-244 -64H-402"
          stroke={tint}
          strokeWidth="3"
          strokeDasharray={danger ? "10 17" : "42 6"}
        />
      </g>
    </g>
  );
}

export function Conduits({ links }) {
  return (
    <g transform={at(38, 26)} strokeLinejoin="round">
      {["VITRA", "LUMEN", "NEXUM"].map((name, i) => {
        const on = links[i] === "1",
          color = on ? "#93efc8" : "#ffa487";
        return (
          <g key={name} transform={"translate(-135 " + (i * 32 - 24) + ")"}>
            <path d="M42 -52H79" stroke="#1b2134" strokeWidth="16" />
            <path d="M42 -52H79" stroke={color} strokeWidth="4" strokeDasharray={on ? "" : "7 7"} />
            <rect
              x="-42"
              y="-65"
              width="84"
              height="26"
              rx="6"
              stroke={color}
              fill="#101a2d"
              strokeWidth="2"
            />
            <text y="-47" fill={color} fontSize="14" fontWeight="bold">
              {on ? "✓" : "×"} {name}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// Anchor each installation on an existing prop, keeping the route and interaction tiles clear.
export function EmergencyServices({ links, ch }) {
  const after = ch === 21;
  const tint = (i) => (links?.[i] === "1" ? "#91ffcf" : links?.[i] === "-" ? "#ffdb98" : "#ff9b7d");
  return (
    <g strokeLinejoin="round" strokeWidth="3" stroke="#132637">
      <g transform={at(8, 17)}>
        <path d="M-59 -25L-39 -68H25L53 -25V0H-59Z" fill="#86b3ac" />
        <path d="M-59 -25H53L25 -68H-39Z" fill="#e7edcc" />
        <path
          d="M-10 -59H2L4 -51H15L18 -41H6L8 -33H-13L-11 -41H-26L-23 -51H-11Z"
          fill="#c45244"
          stroke="none"
        />
        <path d="M-32 -25V1H25V-25" fill="#193946" />
        <path d="M-42 -19V-1M35 -19V-1" stroke={tint(0)} strokeWidth="6" />
        <path d="M-58 6H49L58 13H-64Z" fill="#4a747d" />
      </g>
      <g transform={at(63, 6)}>
        <text
          x="-65"
          y="-62"
          fill="#ffefc2"
          fontSize="16"
          stroke="#151b2f"
          strokeWidth="5"
          paintOrder="stroke"
          fontWeight="bold"
        >
          LUMEN
        </text>
        <path d="M-31 -32L0 -125L31 -32H21L0 -91L-21 -32Z" fill="#93b9bd" />
        <path d="M-18 -62L11 -85H-11L18 -62Z" fill="none" />
        <path d="M-43 -92Q7 -56 37 -112Q1 -56 -43 -92" fill="#d4e3d6" />
        <circle cy="-123" r="7" fill={tint(1)} />
        <path
          d="M-18 -140Q-34 -126 -18 -109M18 -140Q34 -126 18 -109M-31 -150Q-57 -126 -31 -100M31 -150Q57 -126 31 -100"
          fill="none"
          stroke={tint(1)}
          opacity={links?.[1] === "1" ? 1 : 0.48}
        />
      </g>
      <g transform={at(53, 27)}>
        <path d="M-63 7V-62H64V7" stroke="#243445" strokeWidth="7" fill="none" />
        <path d="M-75 -51L-51 -77H53L76 -51Z" fill="#af6046" />
        <text y="-57" fill="#ffefc2" fontSize="13" stroke="none" fontWeight="bold">
          NEXUM
        </text>
        <path d="M-71 -48H75" stroke={tint(2)} />
        <path d="M-44 -29H44" stroke={tint(2)} strokeWidth="6" strokeDasharray="9 7" opacity=".8" />
      </g>
      {[
        [8, 17, 40],
        [62.8, 6, 42],
        [56, 27, 34],
      ].map(([x, y, d], i) => {
        const on = links?.[i] === "1",
          local = links?.[i] === "-";
        const label = after
          ? on
            ? "V PROVOZU"
            : "BEZ LINKY"
          : on
            ? "OPRAVENO"
            : local
              ? "MÍSTNÍ TÝM"
              : "PORUCHA";
        return (
          <g key={i} transform={at(x, y) + " translate(0 " + d + ")"}>
            <rect
              x="-55"
              y="-17"
              width="110"
              height="25"
              fill="#102535"
              stroke={tint(i)}
              rx="5"
              strokeWidth="2"
            />
            <text y="1" fill={tint(i)} fontWeight="bold" fontSize="13" stroke="none">
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}
