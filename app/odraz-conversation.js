import { useEffect, useState } from "react";
import { Citizen } from "./odraz-map";

export default function Conversation({ speaker, reply, topics, index, job, act, posting, read, close }) {
  const [knocking, knock] = useState(null);
  const [selected, select] = useState(null);
  const topic = topics.find((t) => t.id === selected);
  const line = topic?.answer ?? reply.slice(speaker.length + 3);
  const [voice, setVoice] = useState(false);
  useEffect(() => {
    if (!voice) return;
    read(line);
    return () => window.speechSynthesis?.cancel();
  }, [voice, read, line]);
  return (
    <section className="odReply" aria-label={"Rozhovor · " + speaker}>
      <header>
        <svg viewBox={speaker === "Ada" ? "-20 -39 40 36" : "-21 -51 42 39"} aria-hidden="true">
          <Citizen key={line} i={index} child={speaker === "Ada"} speaking />
        </svg>
        <strong>{speaker}</strong>
        <button onClick={close}>Zavřít</button>
      </header>
      <p aria-live="polite">{line}</p>
      {job?.name === speaker && job.canHelp && (
        <button
          className="odErrand"
          disabled={posting}
          onClick={() => {
            select(null);
            act("bread", job.step);
          }}
        >
          {job.action}
        </button>
      )}
      {topics.map((t) => (
        <button
          key={t.id}
          className="odQuestion"
          aria-pressed={t.id === selected}
          disabled={posting}
          onClick={() => {
            if (t.knocks === 2 && !t.answer && knocking !== t.id) {
              knock(t.id);
              return;
            }
            knock(null);
            if (selected === t.id) {
              select(null);
              return;
            }
            if (!t.answer) act("followUp", [speaker, t.id]);
            select(t.id);
          }}
        >
          {t.answer ? "✓ " : ""}
          {knocking === t.id ? "● ○   Ťuk… ještě jednou" : t.label + (t.knocks && !t.answer ? "  ·  2×" : "")}
        </button>
      ))}
      <footer>
        {selected && <button onClick={() => select(null)}>Zpět</button>}
        {read && typeof window !== "undefined" && window.speechSynthesis && (
          <button aria-pressed={voice} onClick={() => setVoice(!voice)}>
            {voice ? "Vypnout čtení" : "Číst nahlas"}
          </button>
        )}
      </footer>
    </section>
  );
}
