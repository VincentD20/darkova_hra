import { useState } from "react";

export default function Live({ s, act }) {
  const { live, ch } = s.arc;
  const [expanded, toggle] = useState(false);
  if (!live) return null;
  const { round, card, turns, open, title, rules, topics, sides, available } = live;
  const seated = turns.includes(s.me),
    player = s.me >= 0 && !s.players[s.me].away;
  const name = (i) => s.players[i].name;
  const run = (cmd) => act("live", [round, cmd]);
  const active = turns.length > 0;
  const visible = expanded || active || !player;
  return (
    <section className="odBox odLive">
      <small>Naživo u stolu · dobrovolně · bez bodů</small>
      {player && !active ? (
        <button className="odLiveToggle" aria-expanded={visible} onClick={() => toggle(!expanded)}>
          {title} {visible ? "▴" : "▾"}
        </button>
      ) : (
        <h2>{title}</h2>
      )}
      {visible && (
        <>
          {!open && <p>{rules}</p>}
          {ch === 1 && card && (
            <p className="odPrivate">
              <small>Tvůj výrobek</small>
              <strong>{card}</strong>
            </p>
          )}
          {ch === 3 &&
            (open ? (
              <>
                <small>Řešení</small>
                <h2>{card}</h2>
                {player && live.more && <button onClick={() => run("again")}>Další scénka</button>}
              </>
            ) : live.empty ? (
              <p>Všechny scénky už jste viděli.</p>
            ) : active ? (
              seated ? (
                <div className="odPrivate">
                  <small>Jen pro tebe · skryj displej</small>
                  <h2>{card}</h2>
                  <button onClick={() => run("show")}>Ukázat řešení všem</button>
                </div>
              ) : (
                <p>
                  Předvádí <strong>{name(turns[0])}</strong>. Co se na záznamu děje?
                </p>
              )
            ) : player ? (
              <button onClick={() => run("act")}>Budu předvádět</button>
            ) : (
              <p>Dobrovolník si na telefonu vybere „Budu předvádět“.</p>
            ))}
          {ch === 9 && (
            <>
              <h2>{topics.join(" × ")}</h2>
              {turns.map((i, k) => (
                <p key={i}>
                  <strong>{name(i)}</strong> obhajuje „{sides[k]}“.
                </p>
              ))}
              {player && !seated && turns.length < 2 && (
                <div className="odRow">
                  {topics.map((x, k) =>
                    available == null || available === k ? (
                      <button key={k} onClick={() => run(k)}>
                        Volím {x}
                      </button>
                    ) : null,
                  )}
                </div>
              )}
            </>
          )}
          {seated && !open && <button onClick={() => run("leave")}>Přenechat místo</button>}
        </>
      )}
    </section>
  );
}

export function Signal({ s, task: t, act }) {
  const { other, source, pattern, method } = t;
  const sending = other !== s.me && !s.players[other].solved;
  const receiving = !s.players[s.me].solved;
  if (!sending && !receiving) return null;
  return (
    <div className="odSignals">
      {sending && (
        <>
          <small>Pro hráče {s.players[other].name}</small>
          <p>{method?.send ?? "Přečti postupně znaky nahlas. Telefon si nech u sebe."}</p>
          <strong>{pattern.join("　→　")}</strong>
          {t.requested && <div role="status" className="odClue">
            <p>{s.players[other].name} prosí o zopakování. Předej pokyny ještě jednou.</p>
            <button onClick={() => act("repeated", other)}>Předáno znovu</button>
          </div>}
        </>
      )}
      {receiving && (
        <p>
          {t.fallback ? (
            "Tvůj odečet · " + t.fallback.join("　")
          ) : (
            <>
              Od hráče <strong>{s.players[source].name}</strong>{" "}
              {method?.receive ?? "si nech nadiktovat svoje znaky."}
            </>
          )}
        </p>
      )}
      {receiving && source !== s.me && (
        <div className="odRow">
          {!t.fallback && <button disabled={t.repeat} onClick={() => act("repeat", source)}>
            {t.repeat ? "Žádost odeslána" : "Požádat o zopakování"}
          </button>}
          <button onClick={() => act("transcript", !t.fallback)}>
            {t.fallback ? "Skrýt přepis" : "Potřebuji přepis"}
          </button>
        </div>
      )}
      {receiving && t.tool && <div className="odClue" role="status">
        {t.tool.text} · {(t.tool.allow ?? [t.tool.mark ?? t.tool.exclude]).map(k => t.labels[k]).join(" / ")}
        <button onClick={() => act("hide")}>Skrýt stopu</button>
      </div>}
    </div>
  );
}
