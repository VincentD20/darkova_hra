import Horizon from "./horizon";
import { Narrator, useReply } from "./voice";
import { conversation } from "./lines";
const faces = {
  Rowan: [
    "#a5e5e1",
    "#885239",
    "#272b37",
    "M10 33Q4 6 29 8Q46 -1 55 18L50 35L44 20L19 25L14 38Z",
  ],
  Vale: [
    "#e9c685",
    "#ce916e",
    "#e8e4de",
    "M11 36L8 16L15 9L46 4L55 14L52 37L45 18L31 23L18 17L15 37Z",
  ],
  "The Fool": [
    "#ffd05f",
    "#efb686",
    "#fff5c8",
    "M11 35L3 15L13 18L9 4L27 12L43 1L41 10L59 6L53 33L44 19L16 25Z",
  ],
  "Lina Sen": [
    "#ffbd73",
    "#eaa178",
    "#612e37",
    "M11 36Q-1 6 28 5Q59 1 54 37L45 18Q38 28 16 24L15 35Z",
  ],
  Eiren: [
    "#cbbafa",
    "#a97258",
    "#d4d7ff",
    "M9 46Q-2 2 32 4Q64 2 55 46L46 35L44 17L34 12L17 23L16 37Z",
  ],
};
export function Dialogue({ f, map = false, lines = conversation(f) }) {
  const [reply, set] = useReply();
  const contacts = [
    ...new Set(
      lines.filter((x) => x?.[1] && x[0] !== "Vypravěč").map((x) => x[0]),
    ),
  ];
  if (!contacts.length) return null;
  return (
    <div className={map ? "mapTalk" : "askContact"}>
      {contacts.map((name) => {
        const answers = lines.filter((x) => x?.[0] === name);
        const active = reply?.[0] === name;
        const next = active ? reply[2] + 1 : 0;
        return (
          <button
            type="button"
            className="outline"
            key={name}
            onClick={() =>
              set(next < answers.length ? [...answers[next], next] : null)
            }
          >
            {active
              ? next < answers.length
                ? "Zeptat se dál"
                : "Zavřít odpověď"
              : "Zeptat se · " + name}
          </button>
        );
      })}
      {reply &&
        (map ? (
          <p className="caption" role="status">
            <strong>{reply[0]}</strong> {reply[1]}
          </p>
        ) : (
          <Answer line={reply} />
        ))}
    </div>
  );
}
function Answer({ line }) {
  const [speaker, text] = line;
  const face = faces[speaker],
    accent = face?.[0] ?? "#75ebff";
  return (
    <div
      className="transmission"
      role="status"

      style={{ "--accent": accent }}
    >
      <svg viewBox="0 0 64 72" aria-hidden="true">
        <rect width="64" height="72" fill={accent} opacity=".14" />
        {face ? (
          <g stroke="#13243a" strokeWidth="2" strokeLinejoin="round">
            {speaker === "Lina Sen" && (
              <circle cx="49" cy="17" r="13" fill={face[2]} />
            )}
            <path d="M1 74Q5 52 32 52Q59 52 63 74" fill={accent} />
            <path d="M21 57L31 68L46 54" fill="#19273e" />
            <path
              d="M12 30Q10 10 32 10Q54 10 52 30L49 45Q32 66 15 45Z"
              fill={face[1]}
            />
            <path d={face[3]} fill={face[2]} />
            <path
              d="M18 29L26 30M37 30L45 28M23 34V36M40 34V36"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d="M30 37L28 42H32M26 46Q32 48 38 45" fill="none" />
            {speaker === "The Fool" && (
              <circle
                cx="40"
                cy="35"
                r="9"
                stroke="#faca43"
                strokeWidth="4"
                fill="none"
              />
            )}
            {speaker === "Rowan" && (
              <path
                d="M8 32V47L30 59L53 47V33"
                fill="none"
                stroke="#322638"
                strokeWidth="6"
              />
            )}
            {speaker === "Eiren" && (
              <path d="M13 40L30 51L50 40L44 56L31 63L20 55Z" fill={face[2]} />
            )}
          </g>
        ) : (
          <g fill="none" stroke={accent}>
            <circle cx="32" cy="36" r="25" strokeDasharray="3 5" />
            <path d="M32 13L50 36L32 59L14 36Z" />
            <circle cx="32" cy="36" r="7" fill={accent} />
          </g>
        )}
      </svg>
      <div>
        <strong>{speaker}</strong>„{text}“
      </div>
    </div>
  );
}

export function Aftermath({ s, send }) {
  const f = s.story,
    e = f.epilogue;
  return (
    <div className="storyCard terminal aftermath">
      <small>THE WORLD BEYOND THE LIE　 /　 EPILOG</small>
      <h2>
        {e.temporary
          ? "Dohoda do příští volby"
          : ["První vlak", "Právo odmítnout", "Čas na obnovu"][e.index]}
      </h2>
      <Horizon ending={e} />
      <p>{e.ending}</p>
      {e.rescue && <p>{e.rescue}</p>}
      {e.archive && <p>{e.archive}</p>}
      {e.letter && <p className="postcard">{e.letter}</p>}
      <Narrator f={f} />
      <p>
        {e.services} {e.records} {e.voices}
      </p>
      <p>
        U monumentu se dvě děti přou, kudy má vést nová trať. Na tabuli nakreslí
        dvě čáry. Čekají. Ani jedna nezmizí.
      </p>
      {s.me >= 0 && !s.paused && <Dialogue f={f} />}
      {s.me >= 0 && !f.complete ? (
        <button onClick={() => send("credits")}>Přejít k výsledkům</button>
      ) : (
        <p>
          Dočteno {f.count} / {s.players.length} · výsledky za {f.remaining} s
        </p>
      )}
    </div>
  );
}
