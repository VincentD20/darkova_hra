import { EmergencyServices, Seat, Capsule, CouncilFloor, Conduits } from "./odraz-interiors";
import { Forum, NoticeStand } from "./odraz-hall";
import { Auditorium, Projector, Seats } from "./odraz-cinema";
import { Equipment } from "./odraz-room";
import { memo } from "react";
import { cityPlan, witnesses } from "./odraz-world";

const palette = {
  marble: "#846957",
  steps: "#967d6b",
  clockDesk: "#69556c",
  canalDesk: "#466976",
  booth: "#6e4850",
  auditorium: "#624155",
  film: "#54536a",
  foyer: "#996344",
  homes: "#c4866a",
  water: "#976149",
  arts: "#84969b",
  civic: "#c49570",
  corp: "#55758b",
  tech: "#6b7480",
  depot: "#807176",
  bridge: "#a6775b",
  under: "#394256",
  hide: "#805359",
  relic: "#475965",
  council: "#5d4d69",
  cryo: "#386370",
  core: "#3c465e",
  closed: "#663d46",
};
const places = {
  hall: [
    ["U KANÁLU", 26, 8],
    ["POD HODINAMI", 51, 12],
    ["SÍŇ RADY", 39, 4],
    ["VÝCHOD", 39, 29],
  ],
  lumen: [
    ["STŘIŽNA", 24, 8],
    ["KABINA", 52, 6],
    ["SÁL LUMEN", 39, 4],
  ],
  city: [
    ["PŘÍSTAVNÍ ČTVRŤ", 11, 2],
    ["MIRA", 14, 5],
    ["LUMEN  •  ARCHIV", 44, 2],
    ["STUDIO 07", 63, 3],
    ["NÁMĚSTÍ OBNOVY", 19, 12],
    ["VITRA", 8, 14],
    ["RADNICE", 29, 12],
    ["AUREON", 58, 16],
    ["ROZVODNA", 24, 25],
    ["SERVISNÍ DVŮR", 34, 25],
    ["NEXUM  •  DEPO", 57, 25],
    ["PODZEMÍ  ↓", 63, 28],
  ],
  tunnels: [
    ["SERVISNÍ VÝTAH", 65, 22],
    ["ČERPACÍ STANICE", 36, 20],
    ["ODPOR", 28, 4],
    ["ZTRACENÝ ARCHIV", 59, 4],
    ["STARÁ ŠACHTA", 13, 10],
  ],
  chamber: [
    ["KRYOGENNÍ KŘÍDLO", 13, 8],
    ["POZOROVATELNA", 38, 2],
    ["SÍŇ SEDMI", 38, 7],
    ["JÁDRO HARMONY", 63, 8],
    ["VÝTAH  ↑", 38, 27],
  ],
};
function stamp(x, y) {
  return "translate(" + (x * 32 + 16) + " " + (y * 32 + 16) + ")";
}
function Tree({ x = 0, y = 0 }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <ellipse rx="25" ry="12" cx="8" fill="#192c40" opacity=".37" />
      <path d="M-5 0L-3 -26H3L5 0Z" fill="#814b3b" stroke="#382f39" strokeWidth="2" />
      <path
        d="M-5 -15Q-34 -11 -23 -34Q-28 -52 -10 -54Q6 -69 17 -49Q35 -45 24 -28Q23 -8 -5 -15"
        fill="#226365"
        stroke="#19394a"
        strokeWidth="3"
      />
      <path
        d="M-23 -36Q-25 -53 -10 -53Q9 -69 17 -47Q25 -48 25 -37Q20 -25 6 -29Q-9 -19 -23 -36"
        fill="#4a9d77"
      />
      <path d="M-18 -44Q-9 -61 5 -54Q9 -47 0 -43Q-9 -35 -18 -44" fill="#9dc675" />
      <path d="M-19 -37l8 -2M9 -44l6 4" stroke="#c3da83" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}
function Building({ type, ch, index, ally }) {
  const high = type === "tower",
    cafe = type === "cafe",
    h = high ? 100 : 52;
  const backup = high && ally === "voss" && index % 2 === 0;
  const lit = (i, j) =>
    ch < 8 ||
    (ch < 20 && (index + i * 3 + j) % (ch < 14 ? 4 : 2) !== 0) ||
    (ch < 20 && backup) ||
    (!high && j === 1 && i === 1);
  const tone = high ? "#254861" : cafe ? "#a84c45" : "#b4664d";
  return (
    <g stroke="#203343" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M-47 -10L31 -20L61 1L41 17H-31Z" fill="#15263966" stroke="none" />
      <path d={"M-42 2V-" + h + "H42V2L27 10H-28Z"} fill={tone} />
      {Array.from({ length: high ? 4 : 2 }, (_, i) => (
        <g key={i} transform={"translate(0 " + (-h + i * 23) + ")"}>
          <rect x="-38" width="76" height="17" rx="4" fill="#153045" />
          {[-30, -12, 6, 24].map((x, j) => (
            <rect
              key={x}
              x={x}
              y="3"
              width="13"
              height="10"
              rx="2"
              fill={!lit(i, j) ? "#213444" : high ? "#87d8cf" : i === 1 && j === 0 ? "#598893" : "#ffcd84"}
              stroke="none"
            />
          ))}
          <path d="M-42 16L-34 20H34L42 16" stroke="#e9b879" fill="none" />
        </g>
      ))}
      <g transform={"translate(0 " + -h + ")"}>
        <path d="M-46 -2L-32 -19H30L46 -2L36 4H-35Z" fill="#ffdeb1" />
        <path d="M-38 -3L-27 -15H28L36 -3Z" fill={cafe ? "#e66c4b" : "#277777"} />
        {[-21, -10, 1, 12, 23].map((x) => (
          <path key={x} d={"M" + x + " -14l-2 10"} stroke="#8ac4bc" strokeWidth="2" />
        ))}
        <path d="M-37 -1q1 -16 10 -7q3 -22 14 -6q13 -4 9 10Z" fill="#83b269" />
      </g>
      <rect x="-9" y="-15" width="18" height="23" rx="2" fill="#163445" />
      <path d="M-8 -10H8" stroke="#ffda87" />
      {cafe && <path d="M-43 -34H43L49 -15H-49Z" fill="#ffb951" />}
    </g>
  );
}
function Prop({ type, index, ch, ally, links }) {
  if (type === "tree") return <Tree />;
  if (["tower", "home", "cafe"].includes(type)) return <Building {...{ type, ch, index, ally }} />;
  if (type === "solar")
    return (
      <g stroke="#183848" strokeWidth="3">
        <path d="M-22 6V-12M22 6V-12" />
        <path d="M-43 -3L-34 -34H42L34 -3Z" fill="#275885" />
        <path stroke="#74c1d9" strokeWidth="1.5" d="M-38 -18H38M-13 -33L-21 -4M6 -33L-2 -4M24 -33L16 -4" />
      </g>
    );
  if (type === "pool" || type === "orb" || type === "power")
    return (
      <g transform={type === "orb" ? "scale(2)" : ""} stroke="#183448" strokeWidth="2">
        <ellipse rx="27" ry="14" cy="-2" fill="#0b293a" />
        <ellipse rx="24" ry="12" cy="-7" fill="#65c6ca" stroke="#ffcf91" />
        <path d="M-15 -9V-38H15V-9Q0 3 -15 -9" fill="#25495d" />
        <ellipse rx="16" ry="9" cy="-36" fill="#b9fff0" />
        <path d="M-12 -17Q0 -11 12 -17M-12 -24Q0 -18 12 -24" stroke="#49cfc5" fill="none" strokeWidth="3" />
        {type !== "pool" && ch < 20 && (
          <g className="odOrb">
            <circle cy="-53" r="13" fill="#fff5be" />
            <circle cy="-53" r="21" fill="none" stroke="#72e9e9" strokeDasharray="9 3" />
          </g>
        )}
      </g>
    );
  if (type === "train")
    return (
      <g stroke="#182f43" strokeWidth="3">
        <rect x="-53" y="-31" width="106" height="39" rx="16" fill="#dd9c65" />
        <rect x="-51" y="-37" width="102" height="30" rx="13" fill="#ffe6aa" />
        <rect
          x="-47"
          y="-30"
          width="94"
          height="18"
          rx="8"
          fill={ch < 8 ? "#267989" : ch >= 21 && links?.[2] === "1" ? "#ffdb86" : "#26384c"}
        />
        {ch >= 8 && !(ch >= 21 && links?.[2] === "1") && (
          <path d="M-44 -24h10M34 -24h10" stroke="#ff8866" strokeWidth="5" />
        )}
        <path d="M-30 -30V-12M-12 -30V-12M12 -30V-12M30 -30V-12" stroke="#ffedc5" />
      </g>
    );
  if (type === "case" || type === "desk")
    return (
      <g stroke="#2d263c" strokeWidth="2">
        <rect x="-41" y="-36" width="82" height="42" rx="4" fill="#754550" />
        {[0, 1].map((i) => (
          <g key={i} transform={"translate(-35 " + (-30 + i * 18) + ")"}>
            {Array.from({ length: 10 }, (_, k) => (
              <rect
                key={k}
                x={k * 7}
                width="6"
                height="13"
                fill={["#65b6ad", "#f8b963", "#b56d52", "#7ca386"][(k * 3 + i + index) % 4]}
                strokeWidth=".7"
              />
            ))}
          </g>
        ))}
        <path d="M-42 -38H42" stroke="#e6c497" strokeWidth="6" />
      </g>
    );
  return (
    <g stroke="#162d42" strokeWidth="3">
      <rect x="-22" y="-40" width="44" height="46" rx="6" fill={type === "clinic" ? "#4c9990" : "#33485e"} />
      <rect x="-17" y="-34" width="34" height="30" rx="5" fill="#255269" stroke="#cd9b72" />
      <path
        d={
          type === "clinic"
            ? "M-10 -19H10M0 -29V-9"
            : type === "lift"
              ? "M-9 -20L0 -29L9 -20M0 -29V-10"
              : type === "studio"
                ? "M-8 -29L10 -19L-8 -9Z"
                : "M-10 -28L10 -10M10 -28L-10 -10"
        }
        stroke="#ffe59e"
        fill="none"
        strokeWidth="4"
      />
    </g>
  );
}
function Harbor({ ch, small }) {
  const dark = ch >= 19;
  return (
    <g stroke="#142d40" strokeWidth="3" strokeLinejoin="round">
      <g transform={stamp(1, 4)}>
        <path d="M-59 6L-34 -11L17 -13L53 -5L68 6L34 16L-13 22Z" fill="#435764" />
        <path d="M-43 11L-8 7L5 19M17 -1L36 8L52 4" fill="none" stroke="#859997" />
        <path d="M-25 1L-14 -86H13L24 1Q0 14 -25 1" fill="#edd4ae" />
        <path
          d="M-22 -15L-19 -34Q0 -25 19 -34L21 -15Q0 -6 -22 -15M-17 -54L-15 -70Q0 -62 15 -70L17 -54Q0 -44 -17 -54"
          stroke="none"
          fill="#b35b43"
        />
        <rect x="-18" y="-109" width="36" height="27" fill={dark ? "#75443d" : "#ffdf95"} />
        <path d="M-26 -108L0 -127L26 -108ZM-24 -83H24V-77H-24Z" fill="#b55340" />
        <path d="M-8 -107V-84M8 -107V-84M-5 5V-10H5V5" fill="#182939" />
        {!dark && <path className={small ? undefined : "odBeacon"} d="M13 -101L228 -147V-65L13 -92Z" stroke="none" fill="#ffe6aa" opacity=".17" />}
        <path d="M-55 27H30M-36 37H8M-26 48H17" stroke="#9cdcd4" opacity=".6" />
      </g>
      <g transform={stamp(59, 1)}>
        <path d="M-92 10V-18H-62V-46H-44Q0 -134 44 -46H62V-18H92V10Z" fill="#305570" />
        <path d="M-45 -43Q0 -127 45 -43ZM-24 -43Q0 -127 24 -43Z" fill="#70abb1" />
        <path d="M0 -88V-101M-51 -41H51M-93 -15H93" stroke="#f7bf79" strokeWidth="5" />
        {[-2, -1, 0, 1, 2].map((n) => (
          <path
            key={n}
            transform={"translate(" + n * 21 + " 0)"}
            d="M-7 6V-26Q0 -37 7 -26V6Z"
            fill={dark ? "#374455" : "#ffd991"}
          />
        ))}
      </g>
      {[37, 44].map((x, i) => (
        <g key={x} transform={stamp(x, 23 - i)}>
          <path d="M-47 6H49L31 16H-35Z" fill="#a96040" />
          <path d="M-18 6L-8 -81H6L20 6H9L0 -57L-7 6ZM-39 -68L62 -89L74 -79L-38 -56Z" fill="#d89c50" />
          <path d="M56 -79V-40L51 -33H63L56 -40M-32 -71L-5 -100L58 -91" fill="none" />
          <rect x="-31" y="-58" width="34" height="24" fill="#bf7640" />
          <rect x="-26" y="-54" width="18" height="12" fill={dark ? "#213549" : "#96dbcd"} />
        </g>
      ))}
    </g>
  );
}
function Waterfront({ ch }) {
  const fall = ch >= 19;
  return (
    <g>
      <path d="M-400 84Q140 140 530 104T1340 108T2800 63V-370H-400Z"
        fill={fall ? "#271e37" : ch >= 8 ? "#695e79" : "#f2bc8e"} opacity=".22" />
      {[[4, 10], [29, 5], [48, 23], [73, 23]].map(([x, y], i) => (
        <g key={x} transform={stamp(x, y)}>
          <g className="odRipples" style={{ animationDelay: -1.3 * i + "s" }}>
            {[0, 1, 2, 3, 4, 5].map(k => (
              <path key={k} d={`M${k % 2 ? -17 : -28} ${k*9} h${46-k*6}`}
                fill="none" strokeLinecap="round" strokeWidth="4"
                stroke={fall ? "#ff8c69" : "#ffd896"} opacity={.5 - k*.075} />
            ))}
          </g>
          <g transform="translate(-40 -18)" stroke="#172c3c" strokeWidth="3" strokeLinejoin="round">
            <ellipse rx="25" ry="7" cy="12" fill="#0c253a" opacity=".45" />
            <path d="M-18 5L-9 -9H9L18 5Q0 16 -18 5" fill="#bf6241" />
            <path d="M-10 -6L-7 -26H7L10 -6Z" fill="#ffe5b6" />
            <circle cy="-27" r="6" fill={fall ? "#755349" : "#ffda79"} />
          </g>
        </g>
      ))}
      {!fall && [[4, 8], [31, 10], [47, 21]].map(([x,y], i) => (
        <g key={i} transform={stamp(x,y)}>
          <g className="odGulls" style={{ animationDelay: -i*5 + "s" }} stroke="#fff5da" fill="none"
            strokeLinecap="round" strokeWidth="3">
            <path d="M-17 1Q-6 -5 0 4Q6 -4 17 0M25 -18Q35 -23 40 -14Q45 -22 52 -21M-46 28Q-38 25 -33 32Q-30 25 -20 27" />
          </g>
        </g>
      ))}
    </g>
  );
}

function Sea({ ch }) {
  return (
    <>
      <path
        d="M-400 423Q100 362 450 426T1160 391T2020 407T3100 430M-180 808Q470 690 870 772T1720 759T2760 800"
        stroke="#71caca"
        opacity=".16"
        strokeWidth="78"
        fill="none"
      />
      {[
        [7, 11],
        [29, 7],
        [49, 23],
        [66, 11],
        [18, 23],
        [56, 22],
      ].map(([x, y], i) => (
        <g key={i} transform={stamp(x, y)}>
          <path
            d="M-65 -12H-24M-45 0H19M39 0H67M-23 13H40M-9 24H16"
            stroke={ch >= 19 ? "#93485c" : "#ffd28c"}
            opacity=".35"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M-78 3H-56M18 7H60M-48 18H-11" stroke="#88dcd3" strokeWidth="3" opacity=".5" />
        </g>
      ))}
      {Array.from({ length: 48 }, (_, i) => (
        <g key={i} transform={stamp((i * 37) % 83, -1 - (i % 3) * 1.1)}>
          <Building type={i % 3 ? "tower" : "home"} ch={ch} index={i} />
        </g>
      ))}
      {[
        [2, 9],
        [29, 4],
        [33, 11],
        [48, 22],
        [3, 22],
        [73, 22],
        [47, 30],
      ].map(([x, y], i) => (
        <g key={i} transform={stamp(x, y)}>
          <g className={ch < 8 && i !== 0 ? "odBoat" : undefined} style={{ animationDelay: -i * 1.6 + "s" }}>
            <path d="M-40 5Q-4 24 40 4L31 16H-27Z" fill="#18374a" />
            <path d="M-40 -5Q-6 -20 40 -5L26 5H-28Z" fill="#fed8a1" stroke="#123044" strokeWidth="3" />
            <rect x="-24" y="-11" width="45" height="12" rx="5" fill="#9d4b37" />
            <path d="M-46 14H-20M20 19H39" stroke="#a9fcdd" strokeWidth="2" />
          </g>
        </g>
      ))}
    </>
  );
}
function Mechanical({ chamber }) {
  return (
    <g fill="none">
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i} transform={"translate(" + i * 129 + " 0)"}>
          <path d="M0 -80V201L66 268V404L11 459V860L56 905V1300" stroke="#162334" strokeWidth="48" />
          <path
            d="M0 -80V201L66 268V404L11 459V860L56 905V1300"
            stroke={chamber ? "#826180" : "#66454a"}
            strokeWidth="22"
          />
          <path
            d="M-4 -80V201L62 268V404L7 459V860L52 905V1300"
            stroke="#e8a070"
            strokeDasharray="48 86"
            strokeWidth="3"
          />
        </g>
      ))}
    </g>
  );
}
function Emblem({ x, y, r }) {
  return (
    <g transform={stamp(x, y)} fill="none" stroke="#ffdd9e">
      <circle r={r} strokeWidth="6" strokeDasharray="4 7" />
      <circle r={r - 9} strokeWidth="2" />
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + (i * 360) / 7 + ")"}
          d={"M0 -8Q-21 -29 0 -" + (r - 16) + "Q21 -29 0 -8Z"}
          fill="#ffdb973b"
          strokeWidth="2"
        />
      ))}
    </g>
  );
}
function Streetscape({ ch, news }) {
  return (
    <>
      {[
        [9, 14, 1],
        [14, 14, 1.3],
        [6, 19, 1],
        [18, 6, 1],
        [23, 10, 1.25],
        [25, 20, 1.2],
        [15, 19, 1],
        [31, 14, 1],
        [47, 20, 1.2],
        [54, 19, 1],
        [51, 6, 1],
        [66, 8, 1.15],
        [10, 27, 1],
        [68, 29, 1],
        [35, 25, 1],
      ].map(([x, y, a], i) => (
        <g key={i} transform={stamp(x, y) + " scale(" + a + ")"}>
          <ellipse rx="39" ry="17" fill="#795541" />
          <ellipse rx="39" ry="15" cy="-4" fill="#95b06b" stroke="#f3cf92" strokeWidth="3" />
          {[-1, 1].map((k) => (
            <g key={k} transform={"translate(" + k * 21 + " -4)"}>
              <ellipse rx="11" ry="8" fill="#42785b" />
              <circle cx="-4" cy="-8" r="3" fill="#ffe090" />
              <circle cx="6" cy="-4" r="3" fill="#ee9c68" />
            </g>
          ))}
        </g>
      ))}
      <g transform={stamp(19, 15)}>
        <path d="M-78 3V-47Q0 -102 78 -47V3" stroke="#453247" strokeWidth="15" fill="none" />
        <path d="M-78 3V-47Q0 -102 78 -47V3" stroke="#f4b65d" strokeWidth="9" fill="none" />
        <path d="M-80 -43Q0 -2 80 -43" fill="none" stroke="#764039" strokeWidth="3" />
        {[-3, -2, -1, 0, 1, 2, 3].map((k, i) => (
          <path
            key={i}
            d="M-7 0H7L0 16Z"
            transform={"translate(" + k * 21 + " " + (-23 - k * k * 1.35) + ")"}
            fill={ch >= 8 ? "#975755" : ["#ffe6a1", "#49bea4", "#e6754c"][i % 3]}
          />
        ))}
      </g>
      {[
        [12, 17, 152, 88, "#6dc8bd"],
        [27, 16, 146, 99, "#ebb982"],
        [57, 18, 240, 89, "#7abfcf"],
        [61, 7, 236, 113, "#ca8d80"],
        [30, 27, 208, 91, "#d29965"],
      ].map(([x, y, w, h, t], i) => (
        <g key={i} transform={stamp(x, y)}>
          <rect
            x={-w / 2}
            y={-h / 2}
            width={w}
            height={h}
            rx="13"
            fill="#12284241"
            stroke={t}
            strokeWidth="3"
          />
          <path
            d={"M" + (-w / 2 + 12) + " " + (-h / 2 + 9) + "h" + (w - 24)}
            stroke={t}
            strokeWidth="4"
            strokeDasharray="13 4"
          />
        </g>
      ))}
      {ch <= 7 &&
        [
          [15, 16],
          [22, 18],
          [20, 20],
          [56, 7],
          [56, 8],
          [67, 17],
          [53, 28],
          [11, 7],
          [43, 8],
        ].map(([x, y], i) => (
          <g key={i} transform={stamp(x, y)}>
            <g
              className={[0, 3, 6, 8].includes(i) ? "odPasser" : undefined}
              style={{ animationDelay: -i * 1.3 + "s" }}
            >
              <Citizen i={i} />
            </g>
          </g>
        ))}
      {ch >= 8 &&
        [
          [17, 18],
          [22, 17],
          [25, 15],
          [53, 18],
          [68, 17],
          [55, 28],
        ].map(([x, y], i) => (
          <g key={i} transform={stamp(x, y)}>
            <Citizen i={i} />
            <path d="M11 -5V-54" stroke="#2e3045" strokeWidth="3" />
            <rect x="-7" y="-58" width="36" height="20" rx="3" fill={i % 2 ? "#7c3b4e" : "#25404e"} />
            <text x="11" y="-44" fontSize="11" fill="#ffefb8">
              {ch >= 19
                ? "SOS"
                : news === "inside"
                  ? "KDY?"
                  : news === "rin"
                    ? i % 2
                      ? "RIN"
                      : "KDO?"
                    : i % 2
                      ? "VOLBA"
                      : "KLID"}
            </text>
          </g>
        ))}
    </>
  );
}
export function Citizen({ i, child, speaking }) {
  return (
    <g transform={child ? "scale(.73)" : ""} stroke="#202637" strokeWidth="2" strokeLinejoin="round">
      <ellipse rx="15" ry="5" fill="#10234366" stroke="none" />
      <path d="M-6 0V-14H6V0" fill="#21364a" />
      <path
        d="M-10 -25Q-18 -20 -13 -10L-9 -14V-7H10V-13L14 -10Q19 -21 8 -25Z"
        fill={["#da764d", "#559e9c", "#967dad", "#deb162", "#5f8bab"][i % 5]}
      />
      <circle cy="-34" r="12" fill={["#edb488", "#ae6c50", "#ffd499"][i % 3]} />
      <path
        d="M-12 -31Q-17 -49 1 -47Q14 -48 12 -31L7 -38Q-3 -32 -11 -34Z"
        fill={child ? "#432b2e" : ["#302534", "#834432", "#dbab64", "#e4d7b8"][i % 4]}
      />
      <path d="M-4 -32v3M5 -32v3" className={speaking ? "odEyes" : undefined} />
      {speaking && <ellipse className="odMouth" cy="-26" rx="2.3" ry="1.1" fill="#672c38" stroke="none" />}
      {child && <path d="M8 -15L18 -19L17 -13" stroke="#ffed57" strokeWidth="4" />}
    </g>
  );
}
function Below({ base, resistance, ch }) {
  const tunnel = base === "tunnels";
  const fixtures = tunnel
    ? [
        [64, 20],
        [50, 24],
        [47, 18],
        [45, 14],
        [23, 14],
        [36, 9],
        [32, 25],
        [16, 21],
        [14, 10],
        [54, 10],
      ]
    : [
        [24, 13],
        [25, 19],
        [38, 6],
        [52, 16],
        [51, 11],
        [38, 24],
        [64, 20],
        [60, 10],
      ];
  return (
    <>
      {fixtures.map(([x, y], i) => (
        <g key={i} transform={stamp(x, y)}>
          <rect x="-30" y="-15" width="60" height="30" fill="#19273f" stroke="#617583" strokeWidth="2" />
          <path d="M-24 0H26" stroke="#5c6e7c" strokeWidth="20" strokeDasharray="4 3" />
          <path d="M-29 -14H29M-29 14H29" stroke={tunnel ? "#e59b79" : "#80e5de"} strokeWidth="2" />
        </g>
      ))}
      {tunnel ? (
        <g transform={stamp(29, 6)}>
          <path
            d="M-173 -70Q-43 -17 104 -76T254 -68M-161 -66Q-91 -28 0 -73"
            fill="none"
            stroke="#181826"
            strokeWidth="7"
          />
          {[-102, 90, 183].map((x) => (
            <g key={x} transform={"translate(" + x + " -53)"}>
              <circle r="26" fill="#ffb951" opacity={resistance === "leave" ? 0 : 0.14} />
              <path d="M-10 0L-6 -9H6L10 0Z" fill="#101825" />
              <circle cy="3" r="6" fill={resistance === "leave" ? "#665750" : "#ffdd9e"} />
            </g>
          ))}
          <rect
            x="-62"
            y="-48"
            width="122"
            height="57"
            rx="6"
            fill="#18324a"
            stroke="#ffbf78"
            strokeWidth="3"
          />
          {resistance === "leave" ? (
            <path d="M-38 -34L34 -7M-34 -8L34 -34" stroke="#976b65" strokeWidth="4" />
          ) : (
            <>
              <path
                d="M-50 -37L-9 -23L18 -39L44 -19L11 -5L-9 -23L-41 -1"
                stroke={resistance === "free" ? "#8feac8" : "#ff7c68"}
                fill="none"
                strokeWidth="2"
              />
              {[-41, -9, 12, 34].map((x, i) => (
                <rect key={i} x={x} y={i % 2 ? -21 : -39} width="12" height="16" fill="#ffda90" />
              ))}
            </>
          )}
          {resistance && (
            <text
              y="-60"
              x="125"
              fill="#fff1d2"
              fontSize="13"
              stroke="#14182b"
              strokeWidth="5"
              paintOrder="stroke"
            >
              {{ leave: "ODPOJENO", free: "DOBROVOLNÍCI", deny: "SÍŤ AKTIVNÍ" }[resistance]}
            </text>
          )}
        </g>
      ) : (
        <g transform={stamp(63, 14)}>
          {[0, 1, 2, 3, 4, 5, 6].map((k) => (
            <path
              key={k}
              d="M0 -47V-94L23 -118"
              transform={"rotate(" + (k * 360) / 7 + ")"}
              fill="none"
              stroke={ch >= 20 ? "#ff9672" : "#83e9e1"}
              strokeWidth="3"
            />
          ))}
        </g>
      )}
    </>
  );
}

function Neighbors({ ch, bread, news, ally }) {
  const fall = ch >= 19;
  const pushed = news === "rin";
  const tint = pushed ? "#ffae85" : news === "public" ? "#8ce1bc" : "#c2cfdb";
  return (
    <>
      {!fall && (
        <g transform={stamp(22, 14)}>
          <rect x="-47" y="-56" width="94" height="58" rx="4" fill="#192c40" stroke={tint} strokeWidth="3" />
          {news === "public" ? (
            [-1, 0, 1].map((i) => (
              <g key={i} transform={"translate(" + i * 25 + " -35) rotate(" + i * 8 + ")"}>
                <rect x="-10" y="-13" width="20" height="25" fill="#f3deb5" />
                <path d="M-7 -7H7M-7 -2H4M-7 3H6" stroke="#573d40" strokeWidth="2" />
              </g>
            ))
          ) : pushed ? (
            <path
              d="M-32 -31H-10L17 -45V-18L-10 -25H-32ZM24 -40Q35 -32 24 -24M32 -46Q48 -32 32 -17"
              fill={tint}
              stroke={tint}
              strokeWidth="3"
            />
          ) : (
            <path d="M-29 -31H29" stroke={tint} strokeWidth="6" strokeDasharray="9 3" />
          )}
          <text y="-4" fontSize="11" fill={tint}>
            {pushed ? "RIN · ŽIVĚ" : news === "public" ? "SPISY" : "ÚDRŽBA"}
          </text>
        </g>
      )}
      {ally && (
        <g transform={stamp(26, 19)}>
          <path d="M-32 6V-26H31V6Z" fill="#8f5840" stroke="#442e32" strokeWidth="3" />
          <path d="M-31 -26L30 6M-31 6L30 -26" stroke="#dda66e" strokeWidth="5" />
          <rect x="-29" y="-19" width="58" height="19" fill="#233344" />
          <text y="-5" fontSize="12" fill="#fff1bc">
            {{ town: "SKLAD", union: "✚ VITRA", voss: "AUREON" }[ally]}
          </text>
        </g>
      )}
      {bread === 2 && (
        <g transform={stamp(7, 7)}>
          {[-1, 1].map((i) => (
            <path
              key={i}
              transform={"translate(" + i * 14 + " 0)"}
              d="M-7 -31L7 -31L4 -25Q25 5 0 4Q-22 5 -4 -25Z"
              fill="#ead091"
              stroke="#593d32"
              strokeWidth="3"
            />
          ))}
        </g>
      )}
      {bread === 3 && (
        <g transform={stamp(21, 6)}>
          {[-1, 1].map((x, i) => (
            <g key={x} transform={"translate(" + x * 23 + " -10)"}>
              <Citizen i={i + 2} />
            </g>
          ))}
          <path
            d="M-40 -11H40V16H-40Z"
            fill={fall ? "#996541" : "#f2d2b7"}
            stroke="#522f36"
            strokeWidth="3"
          />
          {[-1, 0, 1].map((i) => (
            <g key={i} transform={"translate(" + i * 24 + " -10)"}>
              <ellipse rx="11" ry="7" stroke="#733f23" fill="#f5a64d" strokeWidth="2" />
              <path d="M-5 -3L-2 2M0 -3L3 2" stroke="#ffe0a2" strokeWidth="2" />
            </g>
          ))}
          {!fall && (
            <path
              d="M-48 5V-62Q0 -102 48 -62V5"
              stroke="#ffe1a4"
              strokeDasharray="8 4"
              strokeWidth="5"
              fill="none"
            />
          )}
        </g>
      )}
    </>
  );
}
const CityMap = memo(function CityMap({
  zone,
  ch,
  links,
  resistance,
  news,
  ally,
  bread,
  small = false,
  escort = false,
}) {
  const { base, shapes, edges, walls, items, closures } = cityPlan(zone);
  const sea = base === "city",
    id = small ? "pocket" : "main",
    theater = base === "lumen",
    hall = base === "hall",
    fall = zone === "cityFall";
  const tint = zone === "city" ? "#78d2c2" : fall ? "#ee8969" : "#b199ca";
  return (
    <g pointerEvents="none" textAnchor="middle">
      <defs>
        <linearGradient id={id + "depth"} x1="0" y1="0" x2=".28" y2="1">
          <stop stopColor={fall ? "#a44543" : "#ffdc9c"} stopOpacity=".22" />
          <stop offset=".45" stopColor="#92c6b8" stopOpacity=".025" />
          <stop offset="1" stopColor="#08152f" stopOpacity=".37" />
        </linearGradient>
        <radialGradient id={id + "light"}>
          <stop stopColor="#ffde8a" stopOpacity=".4" />
          <stop offset="1" stopColor="#ffe599" stopOpacity="0" />
        </radialGradient>
        <pattern id={id + "waves"} width="129" height="63" patternUnits="userSpaceOnUse">
          <rect width="129" height="63" fill={sea ? (fall ? "#222c49" : "#1c5e74") : "#0b1829"} />
          <path
            d="M3 9H43M11 14H28M79 32H104M69 37H89M111 55H125"
            opacity={sea ? 0.35 : 0.12}
            stroke="#71cdc3"
            strokeWidth="2"
          />
        </pattern>
        <pattern id={id + "stone"} width="64" height="64" patternUnits="userSpaceOnUse">
          <path
            d="M0 0H64V64H0ZM0 32H64M32 0V32"
            stroke="#211934"
            strokeOpacity=".17"
            fill="none"
            strokeWidth="2"
          />
          <path d="M0 2H64M0 34H64" stroke="#ffe3c3" strokeOpacity=".24" strokeWidth="2" />
        </pattern>
        <pattern id={id + "plank"} width="13" height="28" patternUnits="userSpaceOnUse">
          <path d="M0 0V28" stroke="#302843" strokeWidth="4" />
          <path d="M3 0V28" stroke="#f4b77a" strokeWidth="2" />
        </pattern>
      </defs>
      <rect x="-3600" y="-2400" width="9800" height="6200" fill={"url(#" + id + "waves)"} />
      {!small &&
        (sea ? <Sea ch={ch} /> : theater || hall ? null : <Mechanical chamber={base === "chamber"} />)}
      {sea && (
        <>
          <path d={walls} stroke="#79e6d3" opacity=".13" strokeWidth="45" fill="none" />
          <path d={walls} stroke="#baf5e3" opacity=".23" strokeWidth="26" fill="none" />
        </>
      )}
      {sea && !small && <Waterfront ch={ch} />}
      {sea && <Harbor ch={ch} small={small} />}
      <path d={walls} transform="translate(6 10)" fill="#07162488" />
      <path d={walls} fill="#192a42" stroke="#142331" strokeWidth="2" />
      {Object.entries(shapes).map(([type, d]) => (
        <g key={type}>
          <path d={d} fill={palette[type]} />
          {!small && (
            <path
              d={d}
              fill={"url(#" + id + (type === "bridge" || type === "water" ? "plank" : "stone") + ")"}
            />
          )}
        </g>
      ))}
      <path d={walls} fill={"url(#" + id + "depth)"} />
      <path d={edges} stroke="#283342" strokeWidth="9" fill="none" />
      <path d={edges} stroke={sea ? "#ffd197" : tint} strokeWidth="3" fill="none" />
      {sea && (
        <>
          <Emblem x={19} y={17} r={79} />
          <path d="M1680 927H2130M1680 940H2130" stroke="#584355" strokeWidth="5" />
          <path
            d="M1072 190H1296M1600 493H1820"
            stroke="#d3fff2"
            opacity=".45"
            strokeWidth="5"
            strokeDasharray="8 8"
          />
          {[
            [2, 6],
            [3, 10],
            [28, 6],
            [32, 6],
            [28, 8],
            [32, 8],
            [37, 16],
            [41, 16],
            [37, 18],
            [41, 18],
            [43, 26],
            [47, 26],
          ].map(([x, y], k) => (
            <g key={k} transform={stamp(x, y)}>
              {!fall && <ellipse rx="65" ry="48" cy="-12" fill={"url(#" + id + "light)"} />}
              <path d="M0 6V-22" stroke="#343247" strokeWidth="6" />
              <circle cy="-19" r="8" fill={fall ? "#845267" : "#ffe6a5"} stroke="#392f42" strokeWidth="3" />
            </g>
          ))}
        </>
      )}
      {base === "chamber" && (
        <>
          <Emblem x={38} y={15} r={130} />
          <CouncilFloor ch={ch} />
          {ch === 21 && links && <Conduits links={links} />}
          <Emblem x={63} y={14} r={101} />
        </>
      )}
      {!small &&
        (sea ? (
          <Streetscape ch={ch} news={news} />
        ) : theater ? (
          <Auditorium />
        ) : hall ? (
          <>
            <Forum hearing={ch === 13} />
            <Emblem x={39} y={17} r={64} />
          </>
        ) : (
          <Below base={base} resistance={resistance} ch={ch} />
        ))}
      {(sea || base === "chamber" || base === "tunnels" || !small) &&
        items.map(([type, x, y, role], k) => (
          <g key={k} transform={stamp(x, y)}>
            {type === "pod" ? (
              <Capsule open={ch >= 17} index={k} />
            ) : type === "chair" ? (
              <Seat index={role} />
            ) : type === "notice" ? (
              <NoticeStand side={role} />
            ) : type === "seats" ? (
              <Seats />
            ) : type === "projector" ? (
              <Projector index={role} />
            ) : type === "work" ? (
              <g transform="scale(.47)">
                <ellipse rx="81" ry="15" fill="#192a4159" />
                <Equipment role={role} />
              </g>
            ) : (
              <Prop type={type} index={k} ch={ch} ally={ally} links={links} />
            )}
          </g>
        ))}
      {fall && (
        <g pointerEvents="none">
          <path d={walls} fill="#10132e" opacity=".27" />
          {closures.map(([x, y, r, b]) => (
            <g key={x} transform={stamp((x + r) / 2, (y + b) / 2)}>
              {[-1, 1].map((side) => (
                <g key={side} transform={"translate(" + side * 78 + " 0)"}>
                  <path d="M-12 17H12L5 -12H-5Z" fill="#fd8955" stroke="#351f31" strokeWidth="3" />
                  <path d="M-7 1H7" stroke="#ffdfa1" strokeWidth="5" />
                  <circle className="odAlarm" cy="-19" r="32" fill="#ff7535" opacity=".22" />
                  <circle cy="-19" r="6" fill="#ffe1a0" />
                </g>
              ))}
            </g>
          ))}
          {[
            [12, 17],
            [65, 6],
            [60, 29],
          ].map(([x, y], i) => {
            const on = links?.[i] === "1",
              local = links?.[i] === "-",
              color = on ? "#7af5ce" : local ? "#ffcf85" : "#ff9564";
            return (
              <g key={x} transform={stamp(x, y)}>
                {on && <ellipse rx="105" ry="76" fill={"url(#" + id + "light)"} />}
                <circle
                  r="50"
                  fill="#832e271f"
                  stroke={color}
                  strokeDasharray={on ? "" : "9 10"}
                  strokeWidth="4"
                />
              </g>
            );
          })}
          <EmergencyServices links={links} ch={ch} />
        </g>
      )}
      {sea && ch >= 8 && !small && <Neighbors {...{ ch, news, ally, bread }} />}
      {!small &&
        witnesses(base, ch, resistance).map(
          ([name, x, y], k) =>
            !(escort && name === "Ada") && (
              <g key={name} transform={stamp(x, y)}>
                <Citizen i={k + 1} child={name === "Ada"} />
                {base === "chamber" && (
                  <text
                    y="21"
                    fontSize="14"
                    fill="#ffedbd"
                    stroke="#1b1933"
                    strokeWidth="5"
                    paintOrder="stroke"
                  >
                    {name}
                  </text>
                )}
                <circle cy="-61" r="11" fill="#133452" stroke="#90f7cc" strokeWidth="2" />
                <text y="-57" fill="#bcffed" fontSize="12">
                  ···
                </text>
              </g>
            ),
        )}
      {zone === "citySplit" && !small && (
        <g transform={stamp(39, 17)}>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${side * 93} 0)`}>
              <path d="M-12 -37V32M12 -37V32" stroke="#213145" strokeWidth="7" />
              <rect
                x="-22"
                y="-31"
                width="44"
                height="54"
                rx="6"
                fill="#352936"
                stroke="#ffd798"
                strokeWidth="3"
              />
              <path
                d="M-20 -17l12 -12m-12 35l34 -34M-9 20l29 -29M14 20l6 -6"
                stroke="#ffac68"
                strokeWidth="6"
              />
              <circle cy="-40" r="13" fill="#ffa74a" opacity=".3" />
              <circle cy="-40" r="6" fill="#ffdd86" />
            </g>
          ))}
        </g>
      )}
      {closures.map(([x, y, r, b]) => (
        <g key={x} transform={stamp((x + r) / 2, (y + b) / 2)}>
          <rect
            x="-74"
            y="-19"
            width="148"
            height="38"
            rx="7"
            fill="#602a3b"
            stroke="#ffbe74"
            strokeWidth="3"
          />
          <text fill="#ffe2a8" fontSize="17" y="6">
            × UZAVŘENO
          </text>
        </g>
      ))}
      {places[base].map(([label, x, y], k) => {
        if (fall && label === "STUDIO 07") return null;
        if (hall && !small && ch === 9 && k < 2) return null;
        if (small && sea && ![0, 2, 4, 7, 8, 10].includes(k)) return null;
        const w = label.length * 9 + 29;
        return (
          <g
            key={label}
            transform={stamp(x, y) + (small ? (theater || hall ? " scale(1.3)" : " scale(2.4)") : "")}
          >
            <rect
              x={-w / 2}
              y="-15"
              width={w}
              height="30"
              rx="8"
              fill="#102535"
              stroke={tint}
              strokeWidth="2"
            />
            <text fill="#ffedca" fontSize="14" letterSpacing="1.1" fontWeight="bold" y="5">
              {label}
            </text>
          </g>
        );
      })}
      {base === "tunnels" && ch >= 16 && (
        <g transform={stamp(7, 8)}>
          <circle r="39" stroke="#bafbf1" strokeWidth="4" fill="#0b122c" />
          <text fill="#e2ffea" y="6">
            ◈
          </text>
        </g>
      )}
    </g>
  );
});
export default CityMap;
