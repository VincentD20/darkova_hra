import { Dialogue } from "./dialogue";
import Switchboard from "./switchboard";
import { useState } from "react";
import { offers } from "./investigation";

export function Terminal({ task, send, s }) {
  const [picks, set] = useState([]);
  return (
    <div className="storyCard terminal">
      <small>OVĚŘENÍ ZÁZNAMU　 /　 {task.seconds} s</small>
      <p>{task.prompt}</p>
      {task.retry && (
        <blockquote>
          Ochránce · První pokus nevyšel. Zkus to ještě jednou.
        </blockquote>
      )}
      {task.hint && <blockquote>{task.hint}</blockquote>}
      {task.relay && <blockquote>Spojovatel · {task.relay}</blockquote>}
      {s.story.ability && [0, 3, 4].includes(s.me) && (
        <button
          disabled={s.me === 4 && picks.length !== 4}
          className="outline"
          onClick={() => send("ability", { picks })}
        >
          {s.story.ability}
        </button>
      )}
      {s.story.ability && s.me === 5 && (
        <details>
          <summary>Předat nápovědu hráči u terminálu</summary>
          {s.players.map(
            (a, i) =>
              i !== s.me &&
              a.online && (
                <button
                  key={i}
                  onClick={() => send("ability", { recipient: i })}
                >
                  {a.name}
                </button>
              ),
          )}
        </details>
      )}
      {task.ordered && (
        <blockquote>
          {picks.map((i) => task.options[i]).join(" → ") ||
            "Vyber karty ve správném pořadí."}
        </blockquote>
      )}
      {task.kind && <Switchboard task={task} send={send} />}
      {task.options?.map((label, i) => (
        <button
          key={i}
          disabled={picks.includes(i)}
          onClick={() =>
            task.ordered ? set([...picks, i]) : send("submit", { picks: [i] })
          }
        >
          {label}
        </button>
      ))}
      {task.ordered && (
        <div>
          <button
            className="outline"
            disabled={!picks.length}
            onClick={() => set(picks.slice(0, -1))}
          >
            Zpět
          </button>
          <button
            disabled={picks.length !== task.options.length}
            onClick={() => send("submit", { picks })}
          >
            Ověřit pořadí
          </button>
        </div>
      )}
    </div>
  );
}
export function Briefing({ s, send }) {
  const f = s.story;
  const [selected, select] = useState(0);
  const [id, name, text] = offers[selected];
  const ready = s.me >= 0 && !f.complete;
  if (f.scene === 6)
    return (
      <div className="storyCard terminal">
        <small>OVĚŘENÉ DRUHY DŮKAZŮ　 /　 {f.verified}</small>
        <h2>Čtyři nabídky</h2>
        {f.goal && (
          <blockquote>
            {f.role} · {f.goal}
          </blockquote>
        )}
        <Dialogue line={f.dialogue} />
        <p>
          Rowan, muž ze servisního kanálu, posílá tři další nabídky. Můžeš také
          pokračovat samostatně.
        </p>
        {ready ? (
          <>
            {offers.map(([key, label], i) => (
              <button
                className={selected === i ? "" : "outline"}
                aria-pressed={selected === i}
                key={key}
                onClick={() => select(i)}
              >
                {label}
              </button>
            ))}
            <blockquote>{text}</blockquote>
            <p>Soukromá volba tě k ničemu nezavazuje.</p>
            <button onClick={() => send("pledge", { faction: id })}>
              Potvrdit · {name}
            </button>
          </>
        ) : (
          <p>
            Rozhodnuto {f.count} / {s.players.length}
          </p>
        )}
      </div>
    );
  return (
    <div className="storyCard terminal">
      <small>
        VYSÍLÁNÍ　 /　 {f.count} z {s.players.length} hlasů
      </small>
      <h2>Pravda teď, nebo nejprve bezpečí?</h2>
      <p>
        {f.fool
          ? "The Fool zpřístupnil nouzový výpis."
          : "V archivu se podařilo otevřít původní protokol."}{" "}
        HARMONY odeslala změnu ve 12:07. Vale ji schválil až ve 12:08. Zásahy se
        týkají i lidské paměti.
      </p>
      <Dialogue line={f.dialogue} />
      <blockquote>
        Rowan · „Pokud budeme čekat, zítra nebude existovat ani tenhle
        rozhovor.“
      </blockquote>
      <p>
        Vale · „Na společném systému závisí lidé, kteří o vašem sporu nic
        nevědí.“
      </p>
      {f.discussion > 0 ? (
        <p>Diskuse · hlasování začne za {f.discussion} s</p>
      ) : ready ? (
        <>
          <button onClick={() => send("ballot", { choice: 0 })}>
            Zveřejnit okamžitě
          </button>
          <button onClick={() => send("ballot", { choice: 1 })}>
            Nejdřív zajistit služby
          </button>
        </>
      ) : (
        f.complete && <p>Hlas uložen.</p>
      )}
    </div>
  );
}
