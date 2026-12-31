// The same articulated walk is seen through the shop window and on the street.
export function Walker({ child = false, mirror = false }) {
  return (
    <g fill={child ? "#17364c" : "#071523"} stroke="#101c29" strokeLinejoin="round" strokeWidth="1.1">
      <ellipse cy="1" rx="14" ry="2" fill="#030f1b66" stroke="none" />
      {[0, 1].map((i) => (
        <g key={i} className={"odStride " + (i ? "odBackLeg" : "")}>
          <path d="M-3 -18h6L2 -8H-2Z" />
          <g className="odShin">
            <path d="M-2 -10H2V-2L5 0Q5 2 -2 1Z" />
          </g>
        </g>
      ))}
      <g className="odBreath">
        <path d="M-7 -32Q0 -37 7 -32L6 -24L10 -13Q0 -10 -10 -13L-6 -24Z" />
        <path
          d="M-6 -31L-8 -18M6 -31L9 -18"
          stroke={child ? "#30526b" : "#0b1927"}
          strokeLinecap="round"
          strokeWidth="4"
          className="odArm"
        />
        <g className="odLook">
          <path
            fill={child ? "#432b2e" : "#101926"}
            d="M-7 -35Q-11 -48 0 -49Q10 -49 8 -38L10 -33Q1 -29 -9 -34Z"
          />
          {mirror && (
            <>
              <ellipse cy="-39" rx="6" ry="6.6" fill="#f3b88a" />
              <path d="M-7 -40Q-9 -49 1 -48Q9 -48 7 -40L1 -44Q0 -41 -7 -40Z" fill="#452e30" />
              <path d="M-3 -39v1M3 -39v1" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M-1 -35h2" />
            </>
          )}
          <path d="M-7 -44Q-4 -50 2 -48" stroke="#ffd693" fill="none" strokeWidth=".7" />
        </g>
        {child && (
          <g fill="#ffc34c" stroke="#c37a30" strokeWidth=".6">
            <path d="M-8 -34Q0 -31 8 -34V-30Q0 -27 -8 -31Z" />
            <path className="odRibbon" d="M5 -32Q12 -33 17 -29T29 -28L25 -24Q20 -22 14 -27L5 -29Z" />
          </g>
        )}
      </g>
    </g>
  );
}
export function StreetLayer({ rain }) {
  return (
    <svg className="odStreetLayer" viewBox="0 0 683 383" aria-hidden="true">
      {rain &&
        Array.from({ length: 46 }, (_, i) => (
          <path
            key={i}
            d={`M${(i * 131) % 710} -45l-6 28`}
            stroke="#cceeff"
            opacity=".4"
            className="odRain"
            style={{ animationDelay: -i * 0.117 + "s" }}
          />
        ))}
      <g transform="translate(-60 397) scale(3.4)">
        <g className="odPasser">
          <Walker />
        </g>
      </g>
    </svg>
  );
}
export function Era({ index, label }) {
  return (
    <div key={index} className="odEra" role="img" aria-label={label}>
      <div
        className="odEraShot"
        style={{ backgroundPosition: (index % 2 ? 100 : 0) + "% " + (Math.floor(index / 2) * 100) / 3 + "%" }}
      />
      <div
        className="odEraGlow"
        style={{ left: ["63%", "85%", "74%", "12%", "50%", "48%", "28%", "24%"][index] }}
      />
      <div className="odVignette" />
    </div>
  );
}
