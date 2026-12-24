import { useState } from "react";
const icons = ["☀", "☾", "▲", "◆", "✚"];
const names = ["Slunce", "Měsíc", "Trojúhelník", "Kosočtverec", "Kříž"];
function Strip({ link, i, send }) {
  const [order, set] = useState([0, 1, 2, 3, 4]);
  const [selected, pick] = useState(null);

  const id = "AB"[i];
  function swap(k) {
    if (selected === null) {
      pick(k);
      return;
    }
    const next = order.slice();
    [next[selected], next[k]] = [next[k], next[selected]];
    set(next);
    pick(null);
  }
  if (link.locked[i]) return <p>✓ Pás {id} přenesen</p>;
  return (
    <div>
      <strong>Pás {id}</strong>
      <div className="symbols">
        {order.map((v, k) => (
          <button
            key={k}
            className="outline"
            aria-pressed={selected === k}
            aria-label={names[v]}
            onClick={() => swap(k)}
          >
            {icons[v]}
          </button>
        ))}
      </div>
      <button
        onClick={() => {
          send("transmit", { lane: i, order });
        }}
      >
        Odeslat pás {id}
      </button>
      {link.rejected === i + ":" + order.join("") && (
        <small role="status">
          Pás {id} nesouhlasí. Zkontroluj pořadí zleva doprava.
        </small>
      )}
    </div>
  );
}
export default function Transmission({ link, send, compact = false }) {
  if (!link) return null;
  if (link.status !== "live")
    return (
      <div className="radioSlip" role="status">
        {link.status === "saved"
          ? "✓ Přístav má kopii · +1 autonomie (max. 5)"
          : "Přenos skončil. Původní kopie zůstala u Rowana."}
      </div>
    );
  const content = (
    <section className="transmissionBox">
      <strong>Přístav · zbývá {link.seconds} s</strong>
      <p>
        {link.wait
          ? (link.lane
              ? "Řekni hráči " + link.owner + " pořadí A. Od něj zjisti B."
              : "Řekni ostatním pořadí B. Od nich zjisti A.") +
            " Záloha za " +
            link.wait +
            " s."
          : "Oba pásy můžeš obnovit sám."}{" "}
        Vyber vždy dva znaky a prohoď je.
      </p>
      {link.targets.map(
        (row, i) =>
          row && (
            <div key={i} className="pattern">
              Vzor {"AB"[i]}　{row.map((v) => icons[v]).join(" ")}
            </div>
          ),
      )}
      {[0, 1].map((i) =>
        link.wait && link.lane !== i ? (
          <small key={i}>
            Pás {"AB"[i]} · {link.locked[i] ? "přenesen" : "čeká na spoluhráče"}
          </small>
        ) : (
          <Strip key={i} i={i} link={link} send={send} />
        ),
      )}
    </section>
  );
  return compact ? (
    <details>
      <summary>Pomoci s přenosem · {link.seconds} s</summary>
      {content}
    </details>
  ) : (
    content
  );
}
