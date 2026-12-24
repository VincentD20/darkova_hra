import { useState } from "react";
import { Avatar } from "./crew";

function Roster({ s, rescue }) {
  return (
    <div className="assembly">
      {s.players.map((a, i) => (
        <div key={i}>
          <svg viewBox="-22 -26 44 48" aria-hidden="true">
            <Avatar i={i} />
          </svg>
          <strong>{a.name}</strong>
          <span data-away={!a.online}>
            {a.online ? "Připojen" : "Bez spojení"}
          </span>
          {rescue && (
            <button className="outline" onClick={() => rescue(i)}>
              Vyprostit
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export function Vote({ s, send, labels }) {
  const f = s.story;
  const [choice, select] = useState(null);
  const options = labels
    .map((label, i) => [i, label])
    .filter(([i]) => !f.runoff || f.runoff.includes(i));
  const player = s.me >= 0;
  const voting = player && !f.complete && !f.discussion;
  return (
    <section className="votePanel">
      {!player && <Roster s={s} />}
      <div className="voteStats">
        <b>
          {f.discussion ? "Diskuse" : "Tajná volba"} ·{" "}
          {f.discussion || f.remaining} s
        </b>
        <span>
          Odpovědi {f.count} / {s.players.length}
        </span>
      </div>
      {f.discussion > 0 && (
        <p>
          Proberte možnosti společně. Po diskusi budete mít 25 sekund na vlastní
          volbu.
        </p>
      )}
      {player && f.complete ? (
        <p role="status">Odpověď uložena. Čekáme na ostatní.</p>
      ) : (
        <div className="voteOptions">
          {[...options, ...(player ? [[-1, "Zdržet se"]] : [])].map(
            ([i, label]) =>
              voting ? (
                <button
                  className="outline"
                  key={i}
                  aria-pressed={choice === i}
                  onClick={() => select(i)}
                >
                  {label}
                </button>
              ) : (
                <span key={i}>{label}</span>
              ),
          )}
        </div>
      )}
      {voting && choice !== null && (
        <button
          className="castVote"
          onClick={() =>
            send(
              choice === -1 ? "abstain" : f.scene < 10 ? "ballot" : "decide",
              { choice, round: Number(!!f.runoff) },
            )
          }
        >
          Potvrdit hlas
        </button>
      )}
    </section>
  );
}

export function Director({ s, send, demo }) {
  const f = s.story;
  const [confirm, ask] = useState(false);
  const vote = [4, 9, 14, 18].includes(f.scene) && !f.epilogue;
  return (
    <div className="directorTools">
      {f.scene < 19 && (
        <>
          <button
            onClick={() => {
              ask(false);
              send("pause");
            }}
          >
            {s.paused ? (f.huddle ? "Ukončit poradu" : "Pokračovat") : "Pauza"}
          </button>
          {!vote && !s.paused && !f.epilogue && (
            <button
              onClick={() => {
                ask(false);
                send("huddle");
              }}
            >
              Svolat poradu
            </button>
          )}
          {!s.paused &&
            (confirm ? (
              <>
                <button onClick={() => ask(false)}>Zrušit</button>
                <button
                  onClick={() => {
                    ask(false);
                    send("advance", {
                      round: Number(!!f.runoff),
                      epilogue: !!f.epilogue,
                    });
                  }}
                >
                  Potvrdit přeskočení
                </button>
              </>
            ) : (
              <button onClick={() => ask(true)}>
                {f.epilogue
                  ? "Zobrazit výsledky"
                  : vote
                    ? "Uzavřít hlasování"
                    : "Další scéna"}
              </button>
            ))}
        </>
      )}
      {f.scene === 19 &&
        !demo &&
        (confirm ? (
          <>
            <button onClick={() => ask(false)}>Zrušit</button>
            <button onClick={() => send("reset")}>Potvrdit reset</button>
          </>
        ) : (
          <button onClick={() => ask(true)}>Vrátit do lobby</button>
        ))}
    </div>
  );
}
export function PauseCard({ s, send }) {
  const [selected, select] = useState(null);
  const f = s.story;
  const rescue = s.admin && !f.huddle && f.rescueZone;
  return (
    <div className="pauseCurtain">
      <div className="storyCard pausedCard">
        <small>SCÉNA {f.scene} · ČAS STOJÍ</small>
        <h2 className="pauseHeading">
          {f.huddle ? "Společná porada" : "Pauza"}
        </h2>
        {f.huddle && (
          <p>
            Co už víte jistě a kde vám chybí důkaz? Společně se domluvte na
            dalším kroku. Tentokrát se nehlasuje.
          </p>
        )}
        {rescue && (
          <p>
            Vybraný hráč se vrátí na začátek zóny. Pokud má otevřený úkol,
            přesune se k jeho stanici.
          </p>
        )}
        <Roster s={s} rescue={rescue ? select : null} />
        {selected !== null && rescue && (
          <button
            onClick={() => {
              send("rescue", { player: selected });
              select(null);
            }}
          >
            Potvrdit přesun · {s.players[selected].name}
          </button>
        )}
        {s.admin && f.rescued != null && (
          <p role="status">
            Hráč na bezpečném místě · {s.players[f.rescued].name}.
          </p>
        )}
      </div>
    </div>
  );
}
