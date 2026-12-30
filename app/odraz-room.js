import { Avatar } from "./crew";

export function Rain() {
  return (
    <>
      <path d="M0 0H200V200H0Z" fill="#de8661" />
      <circle cx="60" cy="50" r="28" fill="#ffe397" />
      <path
        d="M0 60H20V84H40V67H58V92H80V75H100V49H119V70H138V20L157 40V73H180V52H200V143H0Z"
        fill="#695074"
      />
      <path d="M0 50L28 75V118H49V92H75V118H120V105H145V86H178V61L200 40V200H0Z" fill="#18374e" />
      <path d="M0 96L102 142L200 96M102 142L25 210" fill="none" stroke="#429b99" strokeWidth="38" />
      <path d="M0 96L102 142L200 96M102 142L25 210" fill="none" stroke="#ffda8f" strokeWidth="3" />
      <path d="M10 73H18M55 103H66M153 99H168M182 81H196" stroke="#ffd68a" strokeWidth="6" />
      <path d="M4 4H196V196H4Z" fill="none" stroke="#fdd696" strokeWidth="7" />
    </>
  );
}

const walls = ["#355469", "#885746", "#294667", "#467675", "#875069", "#344761", "#446478"];
// Each workstation has the same landmark at street scale and in the character's close-up.
export function Equipment({ role }) {
  if (role === 0)
    return (
      <g>
        <rect x="-53" y="-116" width="106" height="118" fill="#193445" stroke="#9ebbb8" strokeWidth="6" />
        <rect x="-38" y="-103" width="76" height="20" rx="3" fill="#101d32" />
        <path d="M-9 -95l6 6 6-6M13 -98v12" fill="none" stroke="#ffce76" strokeWidth="4" />
        <path d="M-46 0V-77H46V0" fill="#6a9caa" />
        <path d="M-36 0V-77H-18V0M14 0V-77H24V0" fill="#99c3bb" />
        <path d="M0 0V-77" stroke="#172633" strokeWidth="4" />
        <rect x="57" y="-61" width="14" height="32" fill="#102c3c" rx="4" />
        <circle cx="64" cy="-44" r="4" fill="#ffb766" />
      </g>
    );
  if (role === 1)
    return (
      <g>
        <path d="M-64 0V-125H66V0" fill="#442d31" stroke="#d09260" strokeWidth="7" />
        {[0, 1, 2].map((r) => (
          <g key={r} transform={"translate(-59 " + (-5 - r * 40) + ")"}>
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i} transform={"translate(" + i * 12 + " 0)"}>
                <rect
                  width="10"
                  y={-25 - (((i + r * 4) * 7) % 11)}
                  height={25 + (((i + r * 4) * 7) % 11)}
                  fill={["#bf6551", "#ebb970", "#478080", "#75909e"][(i + r) % 4]}
                />
                <path d="M0 -7h10" stroke="#ffdc8c" strokeWidth="2" />
              </g>
            ))}
            <path d="M-9 0H130" stroke="#b87752" strokeWidth="6" />
          </g>
        ))}
      </g>
    );
  if (role === 3)
    return (
      <g>
        <path
          d="M-16 -128H16V-105H39V-73H16V-50H-16V-73H-39V-105H-16Z"
          fill="#f3e8cc"
          stroke="#2b5a64"
          strokeWidth="3"
        />
        <path d="M-35 -90H-10L-4 -105L5 -76L12 -90H34" fill="none" stroke="#e8845a" strokeWidth="5" />
        <path d="M-43 0L-54 -38H45L54 0" fill="#b86c45" />
        <path d="M-61 -38Q-84 -88 -42 -62Q-28 -81 1 -47Q37 -81 46 -55Q92 -73 58 -38" fill="#55a786" />
        <path d="M-18 -38L-26 -21L-7 -26L-4 -7L9 -28L31 -20L19 -38" fill="#75c697" />
      </g>
    );
  if (role === 4)
    return (
      <g>
        <path d="M-51 0L0 -124L51 0" fill="none" stroke="#ebac6c" strokeWidth="9" />
        <g transform="translate(-49 -114) scale(.49)">
          <Rain />
        </g>
        <path d="M-62 -15H62" stroke="#f1b35f" strokeWidth="6" />
      </g>
    );
  return (
    <g>
      <path d="M-5 -54V-7M-32 -6H32" stroke="#162335" strokeWidth="11" />
      <rect x="-69" y="-107" width="138" height="90" rx="8" fill="#0b1c2a" stroke="#9ec1c0" strokeWidth="4" />
      {role === 2 ? (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={"M" + (-53 + i * 20) + " -30v-" + (16 + ((i * 19) % 39))}
              stroke="#59a9ab"
              strokeWidth="12"
            />
          ))}
          <path
            d="M-58 -62L-29 -77L-8 -59L16 -79L45 -85L56 -94"
            stroke="#f6bf6c"
            strokeWidth="4"
            fill="none"
          />
        </g>
      ) : role === 5 ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g
              key={i}
              transform={"translate(" + (-60 + (i % 2) * 62) + " " + (-99 + Math.floor(i / 2) * 38) + ")"}
            >
              <rect width="58" height="34" fill="#3c6874" />
              <path d="M6 34L22 8H34L47 34" fill="#82aca8" />
              <circle cx="50" cy="7" r="3" fill="#ff8062" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <path
            d="M-58 -89L41 -34M-57 -54L47 -88M-12 -98L-31 -28M19 -99L48 -38"
            stroke="#325767"
            strokeWidth="10"
          />
          <path d="M-50 -86H-8V-54H24V-37H54" stroke="#ffcc72" strokeWidth="5" fill="none" />
          <circle cx="54" cy="-37" r="6" fill="#a2e3c4" />
        </g>
      )}
    </g>
  );
}
export function Workroom({ role }) {
  const tint = walls[role];
  return (
    <svg viewBox="0 0 640 202" className="odRoom" aria-hidden="true">
      <defs>
        <linearGradient id="odSkyline" x2="0" y2="1">
          <stop stopColor="#638695" />
          <stop offset=".6" stopColor="#ffba84" />
          <stop offset="1" stopColor="#ffdfa1" />
        </linearGradient>
        <radialGradient id="odGlow">
          <stop stopColor="#ffe7a7" stopOpacity=".5" />
          <stop offset="1" stopColor="#ffb55b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill={tint} d="M0 0H640V202H0Z" />
      <path d="M0 0H93V202H0ZM595 0H640V202H595Z" fill="#0b243866" />
      <path d="M100 0H360V130H100Z" fill="url(#odSkyline)" />
      <circle cx={139 + role * 28} cy="54" r="30" fill="#ffecb3" />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i} transform={"translate(" + (100 + i * 18) + " " + (36 + ((i * 29 + role * 13) % 55)) + ")"}>
          <rect width="19" height="96" fill={i % 2 ? "#4f6475" : "#58677b"} />
          <path d="M4 7H14M4 17H11M4 27H14M4 38H14" stroke="#eab685" strokeWidth="4" />
        </g>
      ))}
      <path d="M152 0V127M303 0V127M97 26H363M97 0V127H363V0" fill="none" stroke="#162733" strokeWidth="9" />
      <path d="M100 80L187 0H230L100 120M215 127L345 0H360V19L247 127" fill="#ffeecc31" />
      <path d="M77 130H382" stroke="#e1aa71" strokeWidth="9" />
      <path d="M0 153H640V202H0Z" fill="#233144" />
      <path d="M0 153H640" stroke="#182233" strokeWidth="7" />
      <ellipse cx="474" cy="102" rx="190" ry="135" fill="url(#odGlow)" />
      <g transform="translate(480 150) scale(.92)">
        <Equipment role={role} />
      </g>
      <path d="M238 0V47M145 0V29" stroke="#172d3a" strokeWidth="4" />
      {[145, 238].map((x, i) => (
        <g key={x} transform={"translate(" + x + " " + (28 + i * 17) + ")"}>
          <circle cy="8" r="10" fill="#ffec92" />
          <path d="M-21 7Q0 -24 21 7Z" fill="#183749" stroke="#ffca7b" strokeWidth="3" />
        </g>
      ))}
      <g transform="translate(315 125) scale(3.1)">
        <Avatar i={role} />
      </g>
      <path d="M-10 161H404L448 193H0Z" fill="#c2855c" />
      <path d="M0 183H448V202H0Z" fill="#6d4543" />
      <path d="M0 185H448" stroke="#f5ac68" strokeWidth="5" />
      <path d="M159 164L232 160L260 174L175 176Z" fill="#ffe1a0" />
      <path d="M186 171L229 168" stroke="#9d6657" strokeWidth="2" />
      <g transform="translate(105 164)">
        <circle cx="20" cy="-17" r="10" fill="none" stroke="#fff1d2" strokeWidth="6" />
        <path d="M-18 -31H18V-6Q18 2 0 2T-18 -6Z" fill="#fff1d2" />
        <ellipse cy="-31" rx="18" ry="4" fill="#653b37" />
        <path
          d="M-9 -41q-6 -6 0 -12t0 -12M3 -38q-6 -6 0 -12t0 -15"
          fill="none"
          stroke="#fff1c8"
          strokeWidth="3"
          opacity=".6"
          className="odSteam"
        />
      </g>
      <path d="M551 202Q516 138 571 153Q501 78 593 115Q535 42 633 89L650 52V205" fill="#182f39" />
      <path d="M622 196Q562 104 636 145Q576 83 646 93V205" fill="#33695c" />
    </svg>
  );
}
