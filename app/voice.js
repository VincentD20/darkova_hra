import { useEffect, useState } from "react";
import { conversation, narration, questions } from "./lines";

export function Narrator({ f }) {
  const text = narration(f);
  return (
    text && (
      <p className="narration">
        <strong>Vypravěč</strong> · {text}
      </p>
    )
  );
}

export function VoiceCaption({ f, fallback, paused }) {
  const [index, setIndex] = useState(0);
  const intro = narration(f);
  const lines = conversation(f);
  if (intro) lines.unshift(["Vypravěč", intro]);
  const [name, text] = lines[index % lines.length] || [];
  useEffect(() => {
    if (paused || lines.length < 2) return;
    const timer = setTimeout(
      () => setIndex((i) => i + 1),
      Math.max(4000, text.length * 70),
    );
    return () => clearTimeout(timer);
  }, [index, paused, text, lines.length]);
  return (
    <p className="caption">
      <strong>{name}</strong> · {text}
      {fallback && (
        <>
          <br />
          {fallback}
        </>
      )}
    </p>
  );
}

export function Questions() {
  const [chosen, set] = useState(null);
  return (
    <div className="askEiren">
      <small>Zeptat se</small>
      {questions.map(([label], i) => (
        <button
          key={i}
          className="outline"
          aria-pressed={i === chosen}
          onClick={() => set(i === chosen ? null : i)}
        >
          {label}
        </button>
      ))}
      {chosen != null &&
        questions[chosen].slice(1).map(([name, text]) => (
          <p key={text}>
            <strong>{name}</strong> · „{text}“
          </p>
        ))}
    </div>
  );
}
