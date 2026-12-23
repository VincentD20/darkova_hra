import { useState } from "react";
import { jobs, endings } from "./campaign";

const scenes = {
  10: [
    "Město poprvé nesouhlasí",
    "V přístavu se zastavily vlaky. Nemocnice přepíná na záložní zdroj. Vale vyhlašuje nouzový stav.",
    ["Vyrazit na pomoc"],
  ],
  11: [
    "Svoboda má cenu",
    "Každý může pomoci jinde. Chraňte základní služby nebo otevřete nezávislé spojení.",
    jobs[11],
  ],
  12: [
    "Lina Sen",
    "„Omlouvám se. Znám vás?“ Poznáváš Miru, ale ona si na festival nevzpomíná. O zveřejnění svého příběhu rozhodne sama.",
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
    "HARMONY · „Využila jsem vás k auditu pravidel, která sama nesmím změnit.“ Nucené zásahy se zastavily. The Fool přináší klíč k archivu.",
    ["Stabilizovat lokální síť", "Udržet nezávislé spojení"],
  ],
  15: [
    "Nejste původní Vyvolení. Jste jejich kopie.",
    "Archiv · Sedm zakladatelů. Šest nových životních linií. Autor záznamu Eiren. Vaše zkušenosti i rozhodnutí jsou vaše vlastní.",
    ["Přijmout původ", "Odmítnout nálepku", "Žádat vysvětlení"],
  ],
  16: [
    "Experiment",
    "Eiren · „Chtěl jsem vědět, zda by mí druhové v ideálním světě rozhodli stejně. Vytvořil jsem vás. Ne vaše rozhodnutí.“",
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
      <h2>
        {r.winner == null
          ? "Rozstřel · " + (r.round + 1)
          : "Dárek získává " + s.players[r.winner].name}
      </h2>
      {r.lot && <p>Po dvou shodných kolech rozhodl los.</p>}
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
      <p>
        {
          [
            "Regiony rozhodují samy. Některé nacházejí společnou řeč, jiné teprve hledají důvěru.",
            "AI doporučuje, lidé rozhodují. Veřejný audit zůstává otevřený.",
            "Města se rozsvítila. O tom, jak dlouho si centrum ponechá moc, se bude ještě jednat.",
          ][r.ending]
        }
      </p>
      <p>
        {r.publicStory
          ? "Mira sama zveřejnila svůj příběh."
          : "Mira skládá svou minulost mimo kamery."}{" "}
        {r.stability < 3
          ? "Nemocnice stále běží na záložní zdroje."
          : "Základní služby zůstaly v provozu."}{" "}
        {r.autonomy >= 3 ? "Nezávislé vysílání pokračuje." : ""}{" "}
        {r.truth >= 3 ? "Archiv byl zpřístupněn veřejnosti." : ""}
      </p>
      {r.rows.map((x) => (
        <div className="ranking" key={x.i}>
          <span>{x.name}</span>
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
    </>
  );
}
export function Campaign({ s, send, restart }) {
  const [witness, set] = useState(false);
  const f = s.story,
    n = f.scene;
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
      <h2>{title}</h2>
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
      {n === 10 && (
        <blockquote>
          {f.publish
            ? "Důkazy jsou venku. Město nemělo čas se připravit."
            : "Služby jsme zajistili před zveřejněním záznamů."}
        </blockquote>
      )}
      {n === 15 && (
        <blockquote>
          {f.network ? "Nezávislý kanál drží." : "Lokální síť je stabilní."}
        </blockquote>
      )}
      <p>{copy}</p>
      {n === 16 && (
        <>
          <details>
            <summary>Kdo byl první?</summary>The Fool · „Říkal jsi mi chyba.“
            Eiren sklopí oči. „Tehdy jsem si spletl odlišnost se selháním.“
          </details>
          <details>
            <summary>Kdo stojí nad AI?</summary>Eiren · „Ne všechno, co jsme
            kdysi řídili, řídíme dnes.“ Identita vyšší autority zůstává
            neověřená.
          </details>
        </>
      )}
      {n === 18 && f.runoff && <blockquote>Remíza · druhé kolo</blockquote>}
      {f.discussion > 0 ? (
        <p>Diskuse · hlasování začne za {f.discussion} s</p>
      ) : s.me < 0 || f.complete ? (
        <p>
          Hotovo {f.count} / {s.players.length}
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
