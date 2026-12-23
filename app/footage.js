import { Mira } from "./performers";

export default function Footage() {
  return (
    <svg
      className="footage"
      viewBox="0 0 400 126"
      role="img"
      aria-label="Kamera 07. Ve 12:04 mizí Mira Sol s odznakem 417 ze záznamu. Papírový pták zůstává."
    >
      <defs>
        <pattern
          id="scanLines"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 1H4" stroke="#a9ffff" opacity=".17" />
        </pattern>
      </defs>
      <rect width="400" height="126" fill="#101c33" />
      <path d="M0 0H400V90H0Z" fill="#243f55" />
      <path
        d="M0 14H400M0 83H400M140 0V90L90 126M260 0V90L310 126"
        fill="none"
        stroke="#517b8b"
        strokeWidth="2"
      />
      <g transform="translate(200 66) scale(1.45)">
        <g className="erased">
          <Mira x={-37} y={34} />
        </g>
        <path
          d="M12 0L5 -12L16 -7L24 -16L22 -6L31 -9L21 1Z"
          className="fallenBird"
          fill="#fffae7"
        />
      </g>
      <rect width="400" height="126" fill="url(#scanLines)" />
      <g fontSize="14" fontFamily="monospace">
        <text x="16" y="34" fill="#ffafa4">
          ● CAM 07
        </text>
        <text x="16" y="113" fill="#adfaff">
          12:04:<tspan className="frameOne">17</tspan>
          <tspan x="66.6" className="frameTwo">
            18
          </tspan>
        </text>
        <text x="281" y="111" fill="#87ecff">
          ID · 417
        </text>
        <text className="frameTwo" x="271" y="40" fill="#ffb196">
          NENALEZENA
        </text>
      </g>
    </svg>
  );
}
