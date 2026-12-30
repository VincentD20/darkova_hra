import { colors } from "./game";
const skin = ["#ffc999", "#b97452", "#f2ae77", "#8f5140", "#ffd6bb", "#c58962", "#ca895c"];
const hair = ["#123860", "#75273a", "#5a3827", "#fff0c1", "#523378", "#392a34", "#203040"];
const badge = [
  "M0 -3L3 2H-3Z",
  "M-2 -2H2V2H-2Z",
  "M-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  "M0 -3L2 0L0 3L-2 0Z",
  "M0 -3L1 -1L3 -1L2 1L2 3L0 2L-2 3L-2 1L-3 -1L-1 -1Z",
  "M-3 0L-1 -2H1L3 0L1 2H-1Z",
  "M-3 -2H3L0 3Z",
];
const cut = [
  "M-10 -5L-13 -13L-8 -12L-11 -17L-3 -16L5 -21L4 -17Q13 -16 10 -5L6 -11Q2 -6 -7 -6L-4 -9Z",
  "M-10 -6Q-15 -18 -3 -17Q1 -22 5 -17Q14 -17 10 -6L6 -11L2 -10L1 -12L-7 -10Z",
  "M-10 -2Q-17 -17 -1 -18Q15 -20 11 0L7 -3L5 -11Q-1 -7 -8 -9Z",
  "M-11 -7Q-12 -14 -7 -16Q-4 -22 1 -18Q11 -20 11 -7L7 -10Q-4 -6 -7 -12Z",
  "M-10 0Q-16 -21 3 -18Q13 -17 11 -4L6 -11Q3 -6 -5 -3L-3 -7Z",
  "M-11 -6Q-12 -20 2 -18Q13 -18 10 -6L7 -9H-8Z",
  "M-10 -5Q-16 -19 -3 -17Q6 -23 11 -10L10 -5L4 -11L-3 -8L-5 -11Z",
];
export function Avatar({ i }) {
  const c = colors[i];
  return (
    <g stroke="#071225" strokeLinejoin="round" strokeWidth="1.25">
      <ellipse cy="14" rx="13" ry="4" fill="#030716" opacity=".6" />
      {[-1, 1].map((side) => (
        <g key={side} transform={"scale(" + side + " 1)"}>
          <g className={side === 1 ? "step" : "step reverse"}>
            <rect x=".5" y="6" width="5.6" height="9" rx="2" fill="#20334a" />
            <path d="M1 12H7L8 16H1Z" fill="#101d32" />
            <path d="M2 14H7" stroke={c} />
          </g>
          <g className={side === 1 ? "swing" : "swing opposite"}>
            <path d="M5 0Q12 -1 11 8L7 9Z" fill={i === 5 ? "#596579" : c} />
            <circle cx="9" cy="9" r="2" fill={skin[i]} />
          </g>
        </g>
      ))}
      <g className="body">
        {i === 2 && <path d="M-9 -10L-12 8L10 6L10 -10Z" fill={hair[i]} />}
        {i === 4 && <circle cx="-8" cy="-15" r="6" fill={hair[i]} />}
        <path
          d={i === 2 ? "M-6 0H6L8 12H-8Z" : "M-7 0H7L6 10H-6Z"}
          fill={i === 3 ? "#fff5dc" : c}
        />
        <path d="M-6 1L0 5L6 1V9H-4Z" fill="#14243e" stroke="none" />
        <path
          className="insignia"
          d={badge[i]}
          transform="translate(0 6)"
          fill={c}
          stroke="none"
        />
        <path d="M7 6H11" stroke="white" strokeWidth="2" />
        <rect x="-10" y="-15" width="20" height="17" rx="8" fill={skin[i]} />
        <path d={cut[i]} fill={hair[i]} />
        {i === 5 && <path d="M-11 -11Q0 -15 12 -11L13 -8H-11Z" fill={c} />}
        {i === 0 && <path d="M-8 -9L3 -16L-1 -11Z" stroke="none" fill={c} />}
        {i === 1 && <path d="M-10 -4H-7M7 -4H10" stroke="white" />}
        {i === 3 && (
          <path d="M-8 1L0 4L8 1" stroke={c} strokeWidth="3" fill="none" />
        )}
        <g className="expression">
          <path d="M-4 -5v2M4 -5v2" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M-1 -1Q0 0 2 -1"
            stroke="#923f36"
            strokeWidth=".75"
            fill="none"
          />
        </g>
        <g className="nape" style={{ display: "none" }}>
          <rect x="-10" y="-15" width="20" height="17" rx="8" fill={hair[i]} />
          <path
            d="M-7 -4L-4 -1L0 -4L3 -1L7 -5"
            fill="none"
            stroke="#fff"
            opacity=".22"
          />
          <path d="M-5 3H5V9H-5Z" fill="#24354c" />
          <path d="M-3 5H3" stroke={c} />
        </g>
        <path d="M-10 -8V-3" stroke={c} strokeWidth="2.6" />
      </g>
    </g>
  );
}
