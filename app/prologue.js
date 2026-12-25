import { useEffect, useRef, useState } from "react";
import "./prologue.css";

const shots = [
  [
    "Velká katastrofa",
    "Roky jsme se přeli o vodu a proud. Pak zhaslo první město. Do rána jich byly stovky.",
  ],
  [
    "Poslední spoj",
    "S mámou jsme na nádraží čekali tři dny. Ten vlak už nepřijel.",
  ],
  [
    "Sedm Vyvolených",
    "Po katastrofě dokázalo sedm lidí sjednotit rozhádané země pod jedinou vládou.",
  ],
  [
    "HARMONY",
    "Elektrárny, nemocnice i dopravu svěřili umělé inteligenci. Dali jí jméno HARMONY.",
  ],
  [
    "Metropolis",
    "V Metropolis zase tekla voda. Když na nádraží přijel první vlak, máma tleskala.",
  ],
  [
    "Rodinné album",
    "Včera jsem jí ukázal naši fotku z nádraží. Zeptala se, proč jsem tam byl sám.",
  ],
  [
    "Festival obnovy",
    "Dnes slavíme výročí obnovy. Máma si na vlak nevzpomíná. Ptáčky z jízdenek skládá pořád.",
  ],
];
const duration = shots.length * 6000;
export default function Prologue({
  elapsed = 0,
  host,
  online = 4,
  finish,
  back,
  error,
}) {
  const dialog = useRef(null),
    video = useRef(null),
    origin = useRef(performance.now() - elapsed);
  const [ms, setMs] = useState(elapsed);
  const done = ms >= duration,
    canStart = online >= 4;
  const attempted = useRef(false);
  useEffect(() => {
    if (Math.abs(performance.now() - origin.current - elapsed) > 1100)
      origin.current = performance.now() - elapsed;
  }, [elapsed]);
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    const tick = () => {
      const time = performance.now() - origin.current;
      setMs(Math.min(duration, time));
      const v = video.current;
      if (
        v?.readyState &&
        !v.seeking &&
        Math.abs(v.currentTime * 1000 - time) > 900
      )
        v.currentTime = Math.min(duration, time) / 1000;
    };
    tick();
    const timer = setInterval(tick, 150);
    return () => {
      clearInterval(timer);
      d.close();
    };
  }, []);
  useEffect(() => {
    if (done && host && canStart && !attempted.current) {
      attempted.current = true;
      finish();
    }
  }, [done, host, canStart, finish]);
  const shot = Math.min(shots.length - 1, Math.floor(ms / 6000));
  const [title, line] = shots[shot];
  const [playing, setPlaying] = useState(false);
  return (
    <dialog
      className="prologue"
      ref={dialog}
      onCancel={(e) => e.preventDefault()}
      aria-label="Kronika Metropolis"
    >
      {!playing && (
        <img className="still" alt="" src={`/kronika/${shot + 1}.webp`} />
      )}
      <video
        style={{ opacity: playing ? 1 : 0 }}
        onPlaying={() => setPlaying(true)}
        onError={() => setPlaying(false)}
        onWaiting={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        ref={video}
        muted
        autoPlay
        playsInline
        src="/metropolis.mp4"
        aria-hidden="true"
      />
      <div className="filmActions">
        {host && back && <button onClick={back}>Zpět</button>}
        {host && (
          <button
            disabled={!canStart}
            onClick={() => {
              attempted.current = true;
              finish();
            }}
          >
            {!canStart
              ? "Čekáme na 4 hráče"
              : done
                ? "Spustit hru"
                : "Přeskočit film"}
          </button>
        )}
      </div>
      <div className="filmText" aria-live="polite">
        <strong>{title}</strong>
        <div>{done ? "Čekáme na zahájení hry…" : line}</div>
        {error && <small>{error}</small>}
      </div>
      <div
        className="filmProgress"
        style={{ transform: "scaleX(" + Math.min(1, ms / duration) + ")" }}
      />
    </dialog>
  );
}
