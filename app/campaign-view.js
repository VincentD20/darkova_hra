import { Prize } from "./celebration";
import Reserve from "./reserve-view";
import { Vote, Waiting } from "./meeting";
import { screening } from "./harbor";
import { Narrator, Questions } from "./voice";
import { Dialogue, Aftermath } from "./dialogue";
import { useState } from "react";
import { jobs, endings } from "./campaign";

const scenes = {
  10: [
    "Město poprvé nesouhlasí",
    "I přes přípravy dochází proud. Dvě oblasti si nárokují stejnou rozvodnu. Vale vyhlašuje nouzový stav.",
    ["Vyrazit na pomoc"],
  ],
  11: [
    "Svoboda má cenu",
    "Každý může pomoci jinde. Chraňte základní služby nebo otevřete nezávislé spojení.",
    jobs[11],
  ],
  12: [
    "Lina Sen",
    "Lina si festival nepamatuje. Zastaví záznam a ukáže na levé křídlo papírového ptáka. „Takhle ho skládám taky.“",
    [
      "Předat záznam soukromě",
      "Nabídnout podporu",
      "Nechat rozhodnutí na Miře",
    ],
  ],
  13: [
    "Přerušit řetězec",
    "Vale · „Změňte pravidla. Nezničte lidi, kterým mají sloužit.“ Zkuste pokrýt všechny tři stanice.",
    jobs[13],
  ],
  14: [
    "Byli jste součástí plánu",
    "Místní přepisy jsou pozastavené. „A kdo ti dal ta pravidla?“ ptá se Vale. HARMONY mlčí. The Fool přiloží starou kartu ke čtečce. Za archivem se otevřou druhé dveře.",
    ["Stabilizovat lokální síť", "Udržet nezávislé spojení"],
  ],
  15: [
    "Nejste původní Vyvolení. Jste jejich kopie.",
    "Archiv · Sedm zakladatelů, šest nových linií. Autor záznamu Eiren. Záznam je uložený mimo síť HARMONY. Teď ho čtete ve stejnou chvíli jako ona.",
    ["Přijmout původ", "Odmítnout nálepku", "Žádat vysvětlení"],
  ],
  16: [
    "Experiment",
    "Eiren přiznává, že vytvořil šest nových životů podle svých druhů. Pak zhasne projektor a čeká, kdo se ozve první.",
    ["Přejít k modulům"],
  ],
  18: [
    "Vyberte budoucnost",
    "Regionům předložíte návrh nové správy. Zrušíte centrální řízení, podřídíte AI veřejnému auditu, nebo dočasně zachováte centrální obnovu?",
    endings,
  ],
};
function Results({ s, send, restart }) {
  const r = s.story.results;
  const me = r.rows.find((x) => x.i === s.me);
  return (
    <>
      <small>
        EPILOG　 /　 {r.temporary ? "Dočasná dohoda" : endings[r.ending]}
      </small>
      <h2 className={s.story.gift ? "giftName" : undefined}>
        {r.winner == null ? (
          "Rozstřel · " + (r.round + 1)
        ) : (
          <>
            {"Dárek získává "}
            <span>{s.players[r.winner].name}</span>
          </>
        )}
      </h2>
      {s.story.gift && <Prize s={s} send={send} />}
      {r.lot && <p>Po dvou shodných kolech rozhodl los.</p>}
      {r.winner == null && r.contenders && (
        <>
          <p>
            V rozstřelu hrají{" "}
            {r.contenders.map((i) => s.players[i].name).join(", ")} · Zbývá{" "}
            {s.story.remaining} s
          </p>
          <p role="status">
            {r.answered
              ? "Odpověď je uložená. Čekáme na ostatní."
              : r.question
                ? "Vyber jednu odpověď. Po odeslání ji už nezměníš."
                : "Sleduj výsledky. Odpovídají jen účastníci rozstřelu."}
          </p>
        </>
      )}
      {r.question && (
        <div>
          <p>{r.question[0]}</p>
          {r.question[1].map((answer) => (
            <button
              key={answer}
              onClick={() => send("duel", { answer, round: r.round })}
            >
              {answer}
            </button>
          ))}
        </div>
      )}
      <details>
        <summary>Jak se počítá výhra?</summary>
        <p>
          Šest úkolů po 10 bodech, dva osobní cíle po 10 a až 20 bodů za tým.
          Při shodě rozhodují postupně úkoly, osobní cíle, dvě kola rozstřelu a
          nakonec los. Profily mimo soutěž nemohou získat dárek.
        </p>
      </details>
      {r.rows.map((x) => (
        <div className="ranking" data-won={r.winner === x.i} key={x.i}>
          <span>
            {x.name}
            {s.players[x.i].profile?.eligible === false ? " · mimo soutěž" : ""}
          </span>
          <strong>{(x.units / 18).toFixed(2)} b.</strong>
        </div>
      ))}
      {me && (
        <p>
          Úkoly {me.personal} · tým {me.team.toFixed(2)} · osobní cíle{" "}
          {me.secret}
        </p>
      )}
      {restart && <button onClick={restart}>Hrát znovu</button>}
      {!restart && s.admin && r.winner != null && (
        <button
          onClick={() => {
            if (
              confirm(
                "Vrátit celou skupinu do čekárny? Profily zůstanou, výsledky se smažou.",
              )
            )
              send("rematch");
          }}
        >
          Hrát znovu se stejnou skupinou
        </button>
      )}
      {!restart && s.admin && r.winner != null && (
        <button
          className="outline"
          onClick={() => {
            if (
              confirm(
                s.family
                  ? "Odpojit hráče i TV, zrušit osobní kódy hráčů a vymazat výsledky? Vznikne nová pozvánka. Rodinné profily zůstanou v místnosti."
                  : "Odpojit všechny hráče, zrušit jejich osobní kódy a vymazat výsledky?",
              )
            )
              send("reset");
          }}
        >
          Odpojit hráče a začít s novou skupinou
        </button>
      )}
      {!restart && !s.admin && r.winner != null && (
        <p>Hostitel může spustit další hru. Zůstaň připojený.</p>
      )}
    </>
  );
}
export function Campaign({ s, send, restart }) {
  const [witness, set] = useState(false);
  const f = s.story,
    n = f.scene;
  if (f.epilogue) return <Aftermath s={s} send={send} />;
  if (n === 19)
    return (
      <div className="storyCard terminal">
        <Results {...{ s, send, restart }} />
      </div>
    );
  const [title, copy, choices] = scenes[n];
  return (
    <div className="storyCard terminal">
      <small>
        {n < 15 ? "THE GREAT COLLAPSE" : "THE TRUTH BEYOND"}　 /　 S{n}
      </small>
      <h2>{f.editionTitle ?? title}</h2>
      {f.previousSuccess != null && (
        <p
          role="status"
          className={f.previousSuccess ? "outcome" : "outcome failed"}
        >
          {f.previousSuccess
            ? "Terminál přijal tvé řešení."
            : "Kontrola neprošla. Ostatní stanice pokračují."}
        </p>
      )}
      {f.goal && (
        <blockquote>
          {f.role} · {f.goal}
        </blockquote>
      )}
      {n === 10 && f.reason !== "majority" && (
        <small>
          {f.reason === "tie"
            ? "Hlasy se rozdělily rovnoměrně."
            : "Nikdo nehlasoval."}{" "}
          Platí bezpečnější postup.
        </small>
      )}
      {n === 12 && f.servicesHeld != null && (
        <p>
          {f.servicesHeld
            ? "Na příjmu se rozsvítí světla. Z tiskárny vyjede stará fotografie."
            : "Sestra podává fotografii přes pult ve světle baterky."}{" "}
          Stejná tvář jako na festivalu. Jiné jméno.
        </p>
      )}
      {f.hasReel && (
        <details className="screening">
          <summary>Nabídnout Lině film z ostrova</summary>
          {screening.map(([name, text]) => (
            <p key={text}>
              <strong>{name}</strong> · „{text}“
            </p>
          ))}
        </details>
      )}
      {n === 12 && f.memory && (
        <details>
          <summary>Připomenout si její slova z festivalu</summary>
          <blockquote>„{f.memory}“</blockquote>
        </details>
      )}
      {n === 15 && (
        <p>
          {f.network
            ? "Nezávislým kanálem přijde zpráva od Rowana."
            : "Po obnovení místní sítě se na čtečce objeví zpráva od Rowana."}{" "}
          „Hledejte svůj podpis.“ Čtečka pozná každého z vás dřív, než se jí
          dotknete.
        </p>
      )}
      <Narrator f={f} />
      <Dialogue f={f} line={f.dialogue} />
      <p>
        {n === 10 && f.publish
          ? "V přístavu stojí vlaky. Vale vyhlašuje nouzový stav a žádá o pomoc s napájením nemocnice."
          : copy}
      </p>
      {f.modules && (
        <div className="moduleReport">
          {f.modules.map((ok, i) => (
            <span key={i} data-online={ok}>
              {jobs[n === 14 ? 13 : 17][i]} ·{" "}
              {ok
                ? "ověřeno"
                : n === 18 && f.backup === i
                  ? "záloha"
                  : "ruční režim"}
            </span>
          ))}
        </div>
      )}
      {n === 14 && f.modules && !f.modules[2] && (
        <p>
          Technici odpojili přepis ručně. U vypínače se teď musí po dvojicích
          střídat na hlídce.
        </p>
      )}
      {n === 18 && <Reserve s={s} send={send} />}
      {n === 18 &&
        f.backup == null &&
        f.modules &&
        !f.modules.every(Boolean) && (
          <p>
            U neověřených modulů zůstaly ruční přepínače. Obyvatelé budou muset
            dohlédnout na jejich obsluhu.
          </p>
        )}
      {n === 16 && <Questions items={f.interview} />}
      {n === 18 && f.runoff && <blockquote>Remíza · druhé kolo</blockquote>}
      {n === 14 || n === 18 ? (
        <Vote s={s} send={send} labels={choices} />
      ) : s.me < 0 || f.complete ? (
        <p>
          Hotovo {f.count} / {s.players.length}
          {s.me >= 0 && (
            <>
              {" "}
              · <Waiting s={s} />
            </>
          )}
        </p>
      ) : (
        <>
          {n === 12 && (
            <button
              aria-pressed={witness}
              className={witness ? "" : "outline"}
              onClick={() => set(!witness)}
            >
              {witness ? "✓ " : ""}Anonymně potvrdit svědectví
            </button>
          )}
          {choices.map((label, choice) =>
            n === 18 && f.runoff && !f.runoff.includes(choice) ? null : (
              <button
                key={choice}
                onClick={() =>
                  send(jobs[n] ? "job" : "decide", {
                    choice,
                    witness,
                    round: Number(!!f.runoff),
                  })
                }
              >
                {label}
              </button>
            ),
          )}
        </>
      )}
    </div>
  );
}
