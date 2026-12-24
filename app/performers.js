import { memo, useLayoutEffect, useRef } from "react";
import { Avatar } from "./crew";
import { colors } from "./game";

const Figure = memo(Avatar);
export const Walker = memo(function Walker({
  x,
  y,
  i,
  name,
  online,
  mine,
  concealed,
  scene,
  paused,
  working,
  ready,
}) {
  const sprite = useRef(null),
    last = useRef({ x, y, scene }),
    stop = useRef();
  useLayoutEffect(() => {
    const node = sprite.current,
      prev = last.current;
    last.current = { x, y, scene };
    const dx = x - prev.x,
      dy = y - prev.y,
      dist = Math.hypot(dx, dy);
    if (paused || !online || working || scene !== prev.scene || dist > 145) {
      clearTimeout(stop.current);
      node.classList.remove("walking");
      if (scene !== prev.scene || working) node.dataset.face = "front";
      return;
    }
    if (dist < 0.01) return;
    const face =
      Math.abs(dx) > Math.abs(dy)
        ? dx < 0
          ? "left"
          : "right"
        : dy < 0
          ? "back"
          : "front";
    if (node.dataset.face !== face) node.dataset.face = face;
    if (!node.classList.contains("walking")) node.classList.add("walking");
    clearTimeout(stop.current);
    stop.current = setTimeout(
      () => node.classList.remove("walking"),
      mine ? 105 : 285,
    );
  }, [x, y, scene, paused, working, online, mine]);
  useLayoutEffect(() => () => clearTimeout(stop.current), []);
  return (
    <g
      className={mine ? "actor local" : "actor"}
      style={{ transform: "translate(" + x + "px," + y + "px)" }}
      opacity={online ? 1 : 0.45}
    >
      {concealed && (
        <circle
          cy="-20"
          r="36"
          stroke="#90ffee"
          strokeWidth="2"
          fill="#4dddc42e"
          strokeDasharray="5 3"
        />
      )}
      <ellipse
        rx="23"
        ry="10"
        fill="#10183299"
        stroke={mine ? "white" : colors[i]}
        strokeWidth="3"
      />
      <g transform="translate(0 -23) scale(1.55)">
        <g
          ref={sprite}
          className="performer"
          opacity={concealed ? 0.45 : 1}
          data-ready={ready || undefined}
          data-working={working || undefined}
        >
          <g className="turn">
            <Figure i={i} />
          </g>
        </g>
      </g>
      <text
        y="-62"
        fontSize="15"
        stroke="#0a1526"
        strokeWidth="5"
        paintOrder="stroke"
        fill={colors[i]}
      >
        {mine ? "TY" : name.slice(0, 8)}
      </text>
    </g>
  );
});

export const Mira = memo(function Mira({ x, y }) {
  return (
    <g
      transform={`translate(${x + 37} ${y - 34})`}
      stroke="#19253c"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <ellipse cy="31" rx="22" ry="6" fill="#12203b77" stroke="none" />
      <path d="M-9 12V28H-2L0 14L3 28H11L8 12Z" fill="#263859" />
      <path
        d="M-11 0Q-22 4 -14 15L-9 12L-13 22H13L11 7L18 9L19 3L10 -1Z"
        fill="#ffb24c"
      />
      <g className="body">
        <circle cx="12" cy="-22" r="8" fill="#562b35" />
        <rect x="-14" y="-25" width="28" height="27" rx="12" fill="#eaa178" />
        <path
          d="M-14 -7Q-22 -30 0 -29Q18 -30 14 -7L9 -16Q-2 -10 -10 -14L-11 -7Z"
          fill="#612e37"
        />
        <path d="M-8 -8v2M3 -8v2" strokeWidth="3" strokeLinecap="round" />
        <path d="M-6 -3Q-3 0 0 -3" fill="none" />
        <path d="M-7 0L-1 10L6 0" fill="none" stroke="#25457b" />
        <rect
          x="-5"
          y="7"
          width="9"
          height="11"
          rx="2"
          fill="#197eff"
          stroke="#e4faff"
        />
        <path d="M-3 11H2" stroke="white" />
      </g>
      <g className="paperBird">
        <path d="M12 0L5 -12L16 -7L24 -16L22 -6L31 -9L21 1Z" fill="#fffae7" />
        <path d="M12 0L16 -7L21 1" fill="#accee6" strokeWidth="1" />
      </g>
      <text
        y="-42"
        fontSize="14"
        fill="#fff3ca"
        strokeWidth="5"
        paintOrder="stroke"
      >
        MIRA
      </text>
    </g>
  );
});
export const Fool = memo(function Fool() {
  return (
    <g
      transform="translate(848 505)"
      stroke="#24233c"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <ellipse cy="23" rx="21" ry="6" fill="#15274677" />
      <path d="M-8 9L-13 22H-5L0 12L5 22H14L9 9" fill="#503365" />
      <path
        d="M-9 -4L-21 7L-15 12L-10 7L-14 16L1 11L13 16L9 2L19 5L21 -1L8 -5"
        fill="#65d6c6"
      />
      <path d="M-1 -4L-3 13L13 16L9 -3" fill="#f88549" />
      <g className="foolHead">
        <rect x="-13" y="-26" width="26" height="25" rx="10" fill="#efb686" />
        <path
          d="M-13 -13L-18 -26L-11 -24L-7 -32L0 -28L8 -34L7 -28Q19 -28 13 -13L7 -21L-9 -17Z"
          fill="#fff5c8"
        />
        <circle cx="5" cy="-12" r="6" fill="#ffda54" />
        <path d="M-8 -12H-4M5 -14V-10M-5 -6Q0 -1 4 -6" fill="none" />
      </g>
      <path d="M15 -7L28 -13L31 -3L18 3Z" fill="#fff4b9" />
      <text
        y="-43"
        fontSize="12"
        fill="white"
        paintOrder="stroke"
        strokeWidth="4"
      >
        THE FOOL
      </text>
    </g>
  );
});
export const Traffic = memo(function Traffic({ crisis }) {
  return (
    <g
      className="courier"
      transform={crisis ? "translate(0 742)" : "translate(0 357)"}
    >
      <g className="flight">
        <ellipse cy="16" rx="19" ry="5" fill="#0c193c55" />
        <path
          d="M-31 -6H30L21 3H-21Z"
          fill="#465683"
          stroke="#152338"
          strokeWidth="2"
        />
        <rect
          x="-15"
          y="-10"
          width="30"
          height="19"
          rx="8"
          fill="#f4f4ed"
          stroke="#172c48"
          strokeWidth="2"
        />
        <rect x="-4" y="-6" width="17" height="9" rx="4" fill="#142039" />
        <circle cx="8" cy="-2" r="3" fill={crisis ? "#ff664a" : "#7ffff1"} />
        <path d="M-32 -9H-17M17 -9H32" stroke="#fff" strokeWidth="3" />
      </g>
    </g>
  );
});

// Short pedestrian routes confined to open pavement in plan.js.
const crossings = [
  [650, 531, 311, 2, 12],
  [967, 629, -298, 4, 14],
  [711, 374, 265, 1, 11],
  [1201, 596, -203, 5, 9],
];
export const Pedestrians = memo(function Pedestrians({ paused, crisis }) {
  return (
    <g
      className={"passers" + (paused ? " still" : "")}
      aria-hidden="true"
      opacity=".8"
      pointerEvents="none"
    >
      {crossings.slice(0, crisis ? 2 : 4).map(([x, y, d, i, t]) => (
        <g key={i} transform={"translate(" + x + " " + y + ")"}>
          <g
            className="crossing walking"
            style={{
              "--distance": d + "px",
              animationDuration: (crisis ? t * 0.66 : t) + "s",
              animationDelay: -i + "s",
            }}
          >
            <g stroke="#182338" strokeWidth="1.4" strokeLinejoin="round">
              <ellipse cy="12" rx="10" ry="3" fill="#14132d66" stroke="none" />
              <path className="step" d="M-5 5h4v8h-5Z" fill="#283150" />
              <path className="step reverse" d="M1 5h4l1 8H1Z" fill="#283150" />
              <path
                d="M-5 -3Q-10 0 -8 6L-5 5V8H6V4L8 6Q10 -3 4 -3Z"
                fill={colors[i]}
              />
              <circle cy="-7" r="7" fill={i % 2 ? "#c9835d" : "#ffcb94"} />
              <path
                d="M-7 -6Q-10 -15 0 -15Q9 -15 7 -6L4 -10L0 -8L-4 -9Z"
                fill={i === 4 ? "#edb94e" : "#573552"}
              />
              <path d="M-3 -7v2M3 -7v2M-5 -2L5 6" fill="none" />
            </g>
          </g>
        </g>
      ))}
    </g>
  );
});
