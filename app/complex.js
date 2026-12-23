import { memo } from "react";
import { partitions } from "./game";

function Tree({ x, y }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <ellipse cy="12" rx="19" ry="9" fill="#081329" />
      <ellipse
        cy="8"
        rx="16"
        ry="8"
        fill="#bfdada"
        stroke="#192e49"
        strokeWidth="3"
      />
      <path d="M0 9V-8" stroke="#455757" strokeWidth="6" />
      {[-1, 1].map((d) => (
        <g key={d} transform={"scale(" + d + " 1)"}>
          <path d="M0 4Q-24 0 -19 -15Q-3 -17 0 4" fill="#238f88" />
          <path d="M0 3Q-17 -12 -6 -24Q6 -16 0 3" fill="#5ed5a0" />
          <path d="M0 1L-14 -11M0 1L-6 -19" stroke="#99f7c3" />
        </g>
      ))}
    </g>
  );
}
function Orb({ x, y, color }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"} color={color}>
      <ellipse cy="9" rx="49" ry="19" fill="#060f20" />
      <ellipse
        rx="48"
        ry="18"
        fill="#283854"
        stroke="currentColor"
        strokeWidth="3"
      />
      <ellipse rx="36" ry="12" fill="#071729" stroke="#7193b4" />
      <path d="M-25 0L-37 -65H37L25 0Z" fill="currentColor" opacity=".14" />
      <g className="hologram">
        <circle
          cy="-34"
          r="26"
          fill="currentColor"
          fillOpacity=".29"
          stroke="currentColor"
          strokeWidth="2"
        />
        {[0, 60, 120].map((a) => (
          <ellipse
            key={a}
            transform={"rotate(" + a + " 0 -34)"}
            cy="-34"
            rx="32"
            ry="10"
            stroke="currentColor"
            fill="none"
          />
        ))}
        <circle cy="-34" r="6" fill="white" />
      </g>
    </g>
  );
}
export const Complex = memo(function Complex() {
  return (
    <>
      <defs>
        <pattern id="deck" width="50" height="50" patternUnits="userSpaceOnUse">
          <path
            d="M0 1H43L49 7V50H0Z"
            stroke="#9bccec"
            strokeOpacity=".14"
            fill="#719cc4"
            fillOpacity=".05"
          />
          <path d="M5 5h6" stroke="#a4ebff" opacity=".4" />
        </pattern>
        <radialGradient id="pool">
          <stop stopColor="white" stopOpacity=".25" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shaft" x2="0" y2="1">
          <stop stopColor="#b6ffff" stopOpacity=".25" />
          <stop offset="1" stopColor="#73ddff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ledge" x2="0" y2="1">
          <stop stopColor="#83add1" />
          <stop offset=".25" stopColor="#364e70" />
          <stop offset="1" stopColor="#0d1930" />
        </linearGradient>
        <linearGradient id="atrium" x2="0" y2="1">
          <stop stopColor="#5996a8" />
          <stop offset="1" stopColor="#173c57" />
        </linearGradient>
      </defs>
      <rect x="-1800" y="-1800" width="4800" height="4000" fill="#081323" />
      <rect
        x="-1800"
        y="-1800"
        width="4800"
        height="4000"
        fill="url(#deck)"
        opacity=".42"
      />
      <SkyDeck />
      <rect
        y="-160"
        width="1200"
        height="680"
        fill="#101c33"
        stroke="#739abc"
        strokeWidth="6"
      />
      <rect y="-160" width="1200" height="160" fill="url(#atrium)" />
      {["#25405b", "#452c51", "#153951"].map((c, i) => (
        <rect key={i} x={i * 400} y="360" width="400" height="160" fill={c} />
      ))}
      <rect y="-160" width="1200" height="680" fill="url(#deck)" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={"translate(" + i * 100 + " -160)"}>
          <path d="M1 0H98V30L90 38H9L1 30Z" fill="#122d46" stroke="#84bfd6" />
          <path d="M6 4H94V27H6Z" fill="#72cee1" />
          <path
            d="M8 27V18H17V6H25V27H32V13H53V27H59V17H76V8H91V27Z"
            fill="#457b9a"
          />
          <path d="M6 31H94" stroke="#e1ffff" strokeWidth="3" />
          <path d="M6 35H94L45 156H-50Z" fill="url(#shaft)" />
          <path d="M4 668H94" stroke="#8feaff" strokeWidth="3" />
        </g>
      ))}
      {[0, 240, 480, 720, 960].map((x, i) => (
        <g key={i} transform={"translate(" + x + " 0)"}>
          <Tree x={22} y={-46} />
          <Tree x={205} y={-46} />
          <path d="M83 -58H180M83 -52H180" stroke="#bcf8ff" opacity=".55" />
          <path
            d="M34 -15L60 -25L86 -15M34 372L60 382L86 372"
            fill="none"
            stroke="#75fada"
            strokeWidth="3"
          />
        </g>
      ))}
      {partitions.slice(0, -3).map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y + 6} width={w} height={h} fill="#071326" />
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            fill="url(#ledge)"
            stroke="#071326"
          />
        </g>
      ))}
      <Orb x={600} y={-69} color="#6ffaff" />
      <Orb x={1000} y={435} color="#ffac59" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={"translate(" + (200 + i * 400) + " 436)"}>
          {[46, 54, 61].map((n) => (
            <ellipse
              key={n}
              rx={n * 1.67}
              ry={n}
              stroke={i === 1 ? "#ff8bdf" : "#8de1ff"}
              strokeDasharray={n === 54 ? "2 4" : "none"}
              opacity=".65"
              fill="none"
            />
          ))}
          <text y="53" fontSize="13" fill="#e1faff" letterSpacing="3">
            {["SERVIS", "ARÉNA", "JÁDRO"][i]}
          </text>
          {[-1, 1].map((d) => (
            <g key={d} transform={"scale(" + d + " 1)"}>
              <path
                d="M113 -34L130 -12V12L113 34H149V-34Z"
                fill="#142339"
                stroke="#617c91"
              />
              <path
                d="M120 -28L136 -9V9L120 28"
                stroke={i === 1 ? "#ff73dd" : "#72faff"}
                strokeWidth="4"
                fill="none"
              />
            </g>
          ))}
        </g>
      ))}
      <path
        d="M566 436L600 404L634 436L600 468Z"
        fill="#ff85d733"
        stroke="#ffaaf1"
        strokeWidth="3"
      />
      {[146, 184, 222].map((x) => (
        <g key={x}>
          <rect x={x} y="403" width="33" height="34" fill="#0c1525" />
          <rect
            x={x}
            y="397"
            width="33"
            height="31"
            rx="4"
            fill="#55718b"
            stroke="#102039"
            strokeWidth="3"
          />
          <path
            d={"M" + (x + 6) + " 403l20 18m0 -18l-20 18"}
            stroke="#ffc588"
            strokeWidth="3"
          />
        </g>
      ))}
      <text x="600" y="-22" fill="#e4ffff" fontSize="14" letterSpacing="5">
        CENTRAL PLAZA
      </text>
    </>
  );
});

export const Beams = memo(function Beams() {
  return (
    <g pointerEvents="none">
      {[120, 360, 600, 840, 1080].map((x, i) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <ellipse cy="170" rx="117" ry="173" fill="url(#pool)" opacity=".46" />
          {[-1, 1].map((d) => (
            <g key={d} transform={"scale(" + d + " 1)"}>
              <path
                d="M-105 36H-85L38 244H-82Z"
                fill="url(#shaft)"
                opacity={i === 1 ? 0.96 : 0.44}
              />
              <path d="M-103 40H-82" stroke="#ccffff" strokeWidth="4" />
              <path d="M-102 312H-78" stroke="#bafcff" strokeWidth="3" />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
});

export function Gates({ players }) {
  return [242, 478, 721, 961].map((x) => {
    const open = players.some(
      (a) => Math.abs(a.x - x) < 74 && Math.abs(a.y - 180) < 72,
    );
    return (
      <g key={x} transform={"translate(" + x + " 180)"}>
        {[-1, 1].map((side) => (
          <g key={side} transform={"scale(1 " + side + ")"}>
            <g
              className="shutter"
              style={{
                transform: open ? "translateY(35px)" : "translateY(0px)",
              }}
            >
              <path d="M-6 0H6V35H-6Z" fill="url(#ledge)" stroke="#07142a" />
              <path
                d="M0 5V29"
                stroke={open ? "#89ffd9" : "#ffd584"}
                strokeWidth="2"
              />
            </g>
          </g>
        ))}
      </g>
    );
  });
}

export const SkyDeck = memo(function SkyDeck() {
  return (
    <g>
      <defs>
        <pattern
          id="district"
          width="270"
          height="210"
          patternUnits="userSpaceOnUse"
        >
          <rect width="270" height="210" fill="#061327" />
          <path
            d="M0 19H270M0 28H270M8 0V210M16 0V210"
            stroke="#374464"
            strokeWidth="3"
          />
          <path d="M0 22H270" stroke="#e1ae78" strokeDasharray="2 18" />
          {[
            [43, 49, 102, 124],
            [169, 52, 71, 63],
            [167, 138, 76, 45],
          ].map(([x, y, w, h]) => (
            <g key={x} transform={"translate(" + x + " " + y + ")"}>
              <rect
                width={w}
                height={h}
                fill="#1e3659"
                stroke="#375079"
                strokeWidth="6"
              />
              <rect
                width={w}
                height={h}
                fill="none"
                stroke="#88ede9"
                strokeDasharray="4 10"
              />
              <rect x="10" y="12" width="30" height="18" fill="#04132a" />
              <path
                d="M14 15H36M14 20H36M14 25H36"
                stroke="#6b7b97"
                strokeWidth="2"
              />
            </g>
          ))}
        </pattern>
      </defs>
      <rect
        x="-1500"
        y="-1800"
        width="4200"
        height="4000"
        fill="url(#district)"
        opacity=".55"
      />
      <rect
        x="-9"
        y="-169"
        width="1218"
        height="698"
        fill="#020b1a"
        stroke="#62e6fe"
        strokeWidth="2"
      />
    </g>
  );
});
