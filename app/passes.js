import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { Portrait } from "./celebration";

export function Spotlight({ players, me }) {
  const [step, advance] = useState(0);
  const online = players.filter((p) => p.online);
  const count = online.length;
  useEffect(() => {
    if (me >= 0 || count < 2) return;
    const id = setInterval(() => advance((i) => i + 1), 9000);
    return () => clearInterval(id);
  }, [me, count]);
  const who = players[me] ?? online[step % count];
  const p = who?.profile;
  if (!p?.bio) return null;
  return (
    <section className="spotlight" style={{ "--accent": p.color }}>
      <Portrait profile={p} />
      <div>
        <small>
          HARMONY LIVE　 /　 {me >= 0 ? "TVŮJ MEDAILONEK" : "DNES VYSTUPUJE"}
        </small>
        <strong>
          {who.name} · {p.title}
        </strong>
        <p>{p.bio}</p>
        {p.slogan && <em>„{p.slogan}“</em>}
      </div>
    </section>
  );
}

export function TicketPrinter({ tickets, code, url, privateRoom }) {
  const [selected, set] = useState(() => tickets.map((_, i) => i < 6));
  const [printing, show] = useState(false);
  const pending = useRef(false);
  useEffect(() => {
    if (!printing || !pending.current) return;
    pending.current = false;
    const close = () => show(false);
    window.addEventListener("afterprint", close);
    window.print();
    return () => window.removeEventListener("afterprint", close);
  }, [printing]);
  const passes = tickets.filter((_, i) => selected[i]);
  return (
    <details className="returnKey ticketPicker">
      <summary>Vytisknout osobní vstupenky</summary>
      <p>
        QR kód otevře tuto místnost.{" "}
        {privateRoom
          ? "Pozvánku předej zvlášť."
          : "Lístky můžeš vytisknout pro připojené hráče."}
      </p>
      <div>
        {tickets.map((p, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={selected[i]}
              onChange={() => set((a) => a.map((x, j) => (i === j ? !x : x)))}
            />
            {p.name}
          </label>
        ))}
      </div>
      <button
        disabled={!passes.length || passes.length > 6}
        onClick={() => {
          pending.current = true;
          show(true);
        }}
      >
        Tisk / uložit PDF · {passes.length} z 6
      </button>
      {printing &&
        createPortal(
          <section className="paperPasses">
            {passes.map((p) => (
              <article key={p.portrait}>
                <div>
                  <small>HARMONY LIVE　 /　 METROPOLIS</small>
                  <div className="passName">
                    <Portrait profile={p} />
                    <strong>{p.name}</strong>
                  </div>
                  <b>{p.title}</b>
                  <p>{p.bio}</p>
                  <small>THE WORLD BEYOND THE LIE</small>
                </div>
                <section className="stub">
                  <small>VSTUP PRO 1</small>
                  <QRCodeSVG value={url} size={132} marginSize={4} />
                  <b>{code}</b>
                  <span>
                    {privateRoom
                      ? "Naskenuj kód a zadej pozvánku od hostitele."
                      : "Naskenuj kód a zadej svou přezdívku."}
                  </span>
                </section>
              </article>
            ))}
          </section>,
          document.body,
        )}
    </details>
  );
}
