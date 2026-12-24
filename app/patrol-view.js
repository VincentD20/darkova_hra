import { memo, useMemo } from "react";
import { beam } from "./patrol";
export const Patrol = memo(
  function Patrol({ x, y, dir, alert }) {
    const points = useMemo(() => beam({ x, y, dir }), [x, y, dir]);
    const color = alert ? "#ff5b50" : "#ffba5d";
    return (
      <g
        pointerEvents="none"
        style={{ transform: `translate(${x}px,${y}px)` }}
        className="archiveDrone"
      >
        <g transform={"scale(" + dir + " 1)"}>
          <polygon
            points={points}
            fill={color}
            fillOpacity=".24"
            stroke={color}
            strokeWidth="1.5"
          />
          <ellipse cy="15" rx="18" ry="5" fill="#06041a88" />
          <path
            d="M-23 -4L-10 -13H10L21 0L10 12H-10Z"
            fill="#392f4b"
            stroke="#dac2a0"
            strokeWidth="2"
          />
          <path
            d="M-14 -7H0M-16 -2H-4M-12 3H-4"
            stroke="#988399"
            strokeWidth="3"
          />
          <circle cx="10" r="6" fill={color} stroke="#240f23" strokeWidth="3" />
        </g>
      </g>
    );
  },
  (a, b) =>
    a.x === b.x && a.y === b.y && a.dir === b.dir && a.alert === b.alert,
);
