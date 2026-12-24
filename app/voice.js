import { useEffect, useState } from "react";
import { readScene } from "./recordings";
import { narration, questions } from "./lines";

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
  const intro = narration(f);
  const [done, finish] = useState(false);
  useEffect(() => {
    if (paused || !intro || done) return;
    const id = setTimeout(() => finish(true), readingTime(intro));
    return () => clearTimeout(id);
  }, [paused, intro, done]);
  if (!intro || done)
    return fallback ? <p className="caption">{fallback}</p> : null;
  return (
    <p className="caption">
      <strong>Vypravěč</strong> {intro}
      {fallback && <span className="moveHint">{fallback}</span>}
    </p>
  );
}

export function readingTime(text) {
  return Math.max(3600, 1300 + text.length * 72);
}

// Responses live only on this device. A poll cannot restart their clock.
export function useReply() {
  const [reply, set] = useState(null);
  const text = reply?.[1];
  useEffect(() => {
    if (!reply) return;
    const stop = readScene([reply]);
    const id = setTimeout(() => set(null), readingTime(text));
    return () => {
      clearTimeout(id);
      stop();
    };
  }, [reply, text]);
  return [reply, set];
}
export function TimedLine({ line, inline = false }) {
  const [reply, set] = useReply();
  useEffect(() => {
    set(line);
  }, []);
  return reply ? (
    <p className={inline ? "timedSpeech" : "caption"} role="status">
      <strong>{reply[0]}</strong> {reply[1]}
    </p>
  ) : null;
}

export function Questions({ items = questions }) {
  const [reply, set] = useReply();
  const chosen = reply?.[2];
  return (
    <div className="askEiren">
      <small>Zeptat se</small>
      {items.map(([label], i) => (
        <button
          key={i}
          className="outline"
          aria-pressed={i === chosen}
          onClick={() => {
            const [, first, ...rest] = items[i];
            set(
              i === chosen
                ? null
                : [
                    first[0],
                    [
                      first[1],
                      ...rest.map(([name, t]) => name + " · " + t),
                    ].join("  "),
                    i,
                  ],
            );
          }}
        >
          {label}
        </button>
      ))}
      {reply && (
        <p role="status">
          <strong>{reply[0]}</strong> · „{reply[1]}“
        </p>
      )}
    </div>
  );
}

export function TimedReading({ label, lines }) {
  const [reply, set] = useReply();
  return (
    <div>
      <button
        className="outline"
        aria-expanded={!!reply}
        onClick={() =>
          set(
            reply
              ? null
              : [
                  "Záznam",
                  lines.map(([name, t]) => name + " · " + t).join("  "),
                ],
          )
        }
      >
        {label}
      </button>
      {reply && <p role="status">{reply[1]}</p>}
    </div>
  );
}
