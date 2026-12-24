import { useState, useEffect, memo } from "react";

export function Challenge({ f }) {
  if (!f.personalChallenge) return null;
  return (
    <details className="challenge">
      <summary>Tvá tajná výzva · bez bodů</summary>
      <p>
        Jestli se ti chce, zkus během hry {f.personalChallenge}. Nic nemusíš
        potvrzovat.
      </p>
    </details>
  );
}

export function Intermission({ s, send }) {
  const card = s.story.extra;
  if (!s.story.canPlayExtra) return null;
  return (
    <div className="intermission">
      <small>DOBROVOLNÁ PAUZA · BEZ BODŮ</small>
      <Challenge f={s.story} />
      {card && (
        <>
          {card.saying && <b>Doplňte nahlas rodinnou hlášku</b>}
          <p>{card.prompt}</p>
          {card.saying &&
            (card.solution ? (
              <p role="status">
                <strong>{card.solution}</strong>
              </p>
            ) : (
              s.admin && (
                <button onClick={() => send("revealExtra", { id: card.id })}>
                  Odhalit pokračování
                </button>
              )
            ))}
          {card.personal && <b>Tvá karta · {card.personal}</b>}
          {card.options && (
            <>
              {s.me >= 0 &&
                !card.solution &&
                card.options.map((x) => (
                  <button
                    key={x}
                    className={card.answer === x ? "" : "outline"}
                    disabled={!!card.answer}
                    onClick={() =>
                      send("extraVote", { id: card.id, answer: x })
                    }
                  >
                    {x}
                  </button>
                ))}
              <p role="status">
                {card.solution
                  ? "Správně · " + card.solution
                  : "Odpovědi " + card.count + " / " + s.players.length}
                {card.answer && " · Tvoje volba — " + card.answer}
              </p>
              {s.admin && !card.solution && (
                <button onClick={() => send("revealExtra", { id: card.id })}>
                  Odhalit odpověď
                </button>
              )}
            </>
          )}
        </>
      )}
      {s.admin && (
        <div>
          <button
            className="outline"
            onClick={() => send("extra", { kind: "cards" })}
          >
            {card ? "Další otázka" : "Rodinný kvíz"}
          </button>
          <button
            className="outline"
            onClick={() => send("extra", { kind: "live" })}
          >
            Živá výzva
          </button>
          {s.story.canSay && (
            <button
              className="outline"
              onClick={() => send("extra", { kind: "sayings" })}
            >
              Doplň hlášku
            </button>
          )}
          {card && (
            <button
              className="outline"
              onClick={() => send("dismissExtra", { id: card.id })}
            >
              Zavřít výzvu
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Prize({ s, send }) {
  const [pick, select] = useState(null);
  const { gift, reward } = s.story;
  const options = reward?.options;
  return (
    <div className="winterGift">
      <svg viewBox="0 0 280 100" aria-hidden="true">
        <ellipse cx="140" cy="93" rx="90" ry="5" fill="#ffffff15" />
        <path fill="#996442" d="M136 77h8v17h-8z" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            transform={
              "translate(140 " +
              (44 - i * 15) +
              ") scale(" +
              (1 - i * 0.19) +
              ")"
            }
            d="M0 0L-47 41Q0 53 47 41Z"
            fill={["#217571", "#319682", "#67ba94"][i]}
          />
        ))}
        <path
          d="M140 1l4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1Z"
          fill="#ffdb80"
        />
        {Array.from({ length: 26 }, (_, i) => (
          <circle
            className="glint"
            key={i}
            cx={14 + ((i * 83) % 254)}
            cy={8 + ((i * 41) % 80)}
            r={(i % 3) + 1}
            fill="#ffde90"
            style={{ animationDelay: -i * 0.24 + "s" }}
          />
        ))}
      </svg>
      {gift.map((t, i) => (
        <p
          key={i}
          className={i === 5 ? "dedication" : undefined}
          style={{ animationDelay: i * 0.28 + "s" }}
        >
          {t}
        </p>
      ))}
      <div className="souvenir" aria-label="Společná vzpomínka">
        {s.players
          .filter((a) => a.profile)
          .map((a) => (
            <div key={a.name} style={{ color: a.profile.color }}>
              <Portrait profile={a.profile} />
              {a.name}
            </div>
          ))}
      </div>
      {reward?.selected ? (
        <p role="status">
          <strong>Vítězná volba · {reward.selected}</strong>
        </p>
      ) : options?.length ? (
        <fieldset>
          <legend>Vyber kategorii dárku</legend>
          {options.map((x, i) => (
            <button
              key={x}
              aria-pressed={pick === i}
              className={pick === i ? "" : "outline"}
              onClick={() => select(i)}
            >
              {x}
            </button>
          ))}
          {pick != null && (
            <button
              onClick={() => {
                if (
                  confirm(
                    "Potvrdit výběr „" +
                      options[pick] +
                      "“? Po potvrzení už nepůjde změnit.",
                  )
                )
                  send("claim", { index: pick });
              }}
            >
              Potvrdit výběr
            </button>
          )}
        </fieldset>
      ) : (
        <p>
          {reward?.count
            ? "Vítěz vybírá na svém zařízení."
            : "Výběr dárku dokončíte společně po hře."}
        </p>
      )}
    </div>
  );
}

export function HomeCorner({ home, scene }) {
  const [step, set] = useState(0);
  useEffect(() => {
    if (!step) return;
    const id = setTimeout(() => set(0), 4500);
    return () => clearTimeout(id);
  }, [step]);
  const phrase =
    step % 2
      ? home.lines[((step - 1) / 2) % home.lines.length]
      : home.posters[(scene + step / 2) % home.posters.length];
  const play = (e) => {
    e.stopPropagation();
    set((x) => x + 1);
  };
  return (
    <g
      transform="translate(974 548)"
      role="button"
      aria-label={home.name + " · hodit hračku"}
      tabIndex={0}
      style={{ cursor: "pointer", pointerEvents: "all" }}
      onClick={play}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          play(e);
        }
      }}
    >
      <title>{home.name}</title>
      <rect x="-78" y="-58" width="156" height="80" fill="transparent" />
      <rect
        x="-62"
        y="-53"
        width="124"
        height="54"
        rx="16"
        fill="#763e59"
        stroke="#f59d84"
        strokeWidth="2"
      />
      <rect x="-58" y="-22" width="116" height="24" rx="9" fill="#c7706b" />
      <path d="M-50 -40h20v22h-20zM32 -36h17v18H32z" fill="#f3b974" />
      <rect x="31" y="-12" width="19" height="7" rx="2" fill="#191829" />
      <circle cx="35" cy="-9" r="2" fill="#fe836e" />
      <g className={step ? "dogFetch" : "dogNap"} key={step}>
        <path
          d="M-12 -8Q-29 -5 -25 -21"
          stroke="#ffc484"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        <ellipse cy="-10" rx="18" ry="11" fill="#d58a50" />
        <path d="M-5 -21L-9 -39L4 -33L15 -33L25 -39L23 -21Z" fill="#be693e" />
        <ellipse cx="9" cy="-21" rx="16" ry="14" fill="#ffcf96" />
        {step ? (
          <>
            <circle cx="3" cy="-24" r="2" />
            <circle cx="15" cy="-24" r="2" />
          </>
        ) : (
          <path
            d="M0 -23q3 4 6 0M12 -23q3 4 6 0"
            fill="none"
            stroke="#492939"
            strokeWidth="2"
          />
        )}
        <ellipse cx="9" cy="-16" rx="8" ry="6" fill="#fff1d2" />
        <ellipse cx="9" cy="-18" rx="3" ry="2" />
      </g>
      <circle
        className={step ? "toyBounce" : ""}
        key={"toy" + step}
        cx="-34"
        cy="5"
        r="7"
        fill="#67e5ee"
        stroke="#fbf8dc"
        strokeWidth="2"
      />
      <text
        textAnchor="middle"
        y="21"
        fill="#fff3c8"
        stroke="#191527"
        strokeWidth="4"
        paintOrder="stroke"
        fontSize="13"
      >
        {home.name} · ✦
      </text>
      {step > 0 && (
        <foreignObject x="-108" y="-147" width="216" height="90">
          <div className="homeQuote">{phrase}</div>
        </foreignObject>
      )}
    </g>
  );
}

export function Portrait({ profile }) {
  const { portrait: i = 0, color } = profile;
  const hair = [
    "#613349",
    "#342536",
    "#684232",
    "#a65735",
    "#563543",
    "#28293f",
    "#974939",
  ][i];
  return (
    <svg className="familyFace" viewBox="0 0 52 54" aria-hidden="true">
      <circle cx="26" cy="27" r="25" fill="#121832" stroke={color} />
      <path d="M7 45Q26 26 45 45Q26 61 7 45" fill={color} />
      <rect
        x="11"
        y="7"
        width="30"
        height={i % 3 === 0 ? 34 : 24}
        rx="12"
        fill={hair}
      />
      <rect x="14" y="11" width="24" height="27" rx="11" fill="#f3bf98" />
      <path
        d={
          [
            "M11 24Q8 1 32 7Q42 7 41 23L24 13Z",
            "M11 20V7L17 10L20 3L26 9L35 4L42 18Z",
            "M12 23Q12 1 33 8Q46 10 39 22L33 13Z",
            "M11 17Q21 0 39 12L42 20L30 14L21 20Z",
            "M10 19Q28 -7 42 17L22 14Z",
            "M10 19L13 7L36 6L41 18L25 14Z",
            "M10 17Q13 1 37 9L40 17L32 14L22 20L23 14Z",
          ][i]
        }
        fill={hair}
      />
      <g fill="#282137">
        <circle cx="21" cy="24" r="1.6" />
        <circle cx="31" cy="24" r="1.6" />
      </g>
      {i % 2 === 1 && (
        <path
          d="M16 21h9v6h-9zM27 21h9v6h-9zM25 23h2"
          stroke="#413349"
          fill="none"
        />
      )}
      <path
        d="M22 30q4 4 8 0"
        fill="none"
        stroke="#973e40"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <text x="26" y="49" textAnchor="middle" fill="#131936" fontSize="11">
        {profile.badge}
      </text>
    </svg>
  );
}

const displays = [
  [266, 526, "Služby"],
  [156, 213, "Spíž"],
  [1436, 293, "Kino"],
  [742, 265, "Klidová zóna"],
  [1548, 458, "Doprava"],
  [478, 454, "Turnaj"],
  [345, 893, "Inventář"],
  [1224, 844, "Centrála"],
];
function Displays({ posters }) {
  const [active, open] = useState(null);
  useEffect(() => {
    if (active === null) return;
    const timer = setTimeout(() => open(null), 5500);
    return () => clearTimeout(timer);
  }, [active]);
  return displays.map(([x, y, name], i) => {
    const show = (e) => {
      e.stopPropagation();
      open((v) => (v === i ? null : i));
    };
    return (
      <g
        key={i}
        role="button"
        aria-label={name}
        tabIndex={0}
        transform={"translate(" + x + " " + y + ")"}
        style={{ pointerEvents: "all", cursor: "pointer" }}
        onClick={show}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            show(e);
          }
        }}
      >
        <rect
          x="-32"
          y="-25"
          width="64"
          height="48"
          rx="8"
          fill="#12172c"
          stroke={i % 2 ? "#f5ba70" : "#73dfde"}
          strokeWidth="2"
        />
        <g
          stroke={i % 2 ? "#f5ba70" : "#73dfde"}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        >
          {
            [
              <path
                key="a"
                d="M-11 -18h22V3h-22zM-11 -12h22M-6 -15h3M-5 -6q5 9 10 0"
              />,
              <path
                key="b"
                d="M-14 -18H14V3H-14ZM-14 -7H14M-9 -16h5v9h-5ZM5 -4h5v7H5Z"
              />,
              <path key="c" d="M-16 -18h32V1h-32ZM-3 -13l8 5-8 5ZM-6 4H6" />,
              <path
                key="d"
                d="M3 -19a11 11 0 1 0 8 17Q-5 -4 3 -19ZM11 -16v6M8 -13h6"
              />,
              <path
                key="e"
                d="M-16 -3v-6l6 -2 5 -6H6l6 7 4 2v5H-16ZM0 -17v6M-10 -11H11M-8 -3a3 3 0 1 0 .1 0M9 -3a3 3 0 1 0 .1 0"
              />,
              <path
                key="f"
                d="M-11 -18Q0 -22 11 -18L0 3ZM-8 -14Q0 -17 8 -14M-3 -10h1M2 -7h1"
              />,
              <path key="g" d="M-9 -19H9L7 -1H-7ZM2 -19l-4 7 5 1-4 6" />,
              <path
                key="h"
                d="M-13 -16H13V1H-13ZM0 -16v-5M-6 -11v3M6 -11v3M-4 -4h8"
              />,
            ][i]
          }
        </g>
        <text textAnchor="middle" y="16" fill="#fff1d2" fontSize="9">
          {name}
        </text>
        {active === i && (
          <foreignObject x="-104" y="-112" width="208" height="88">
            <div className="homeQuote">{posters[i]}</div>
          </foreignObject>
        )}
      </g>
    );
  });
}

export const DistrictDisplays = memo(Displays, (a, b) =>
  a.posters.every((x, i) => x === b.posters[i]),
);
