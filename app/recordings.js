const tracks = JSON.parse(process.env.GAME_RECORDINGS || "{}");
export const hasSpeech = Object.keys(tracks).some((key) => key.includes("|"));
export function effect(key, level) {
  const src = tracks["effects/" + key + ".mp3"];
  if (!src) return false;
  const clip = new Audio(src);
  clip.volume = Math.min(1, level / 100);
  clip.play().catch(() => {});
  return true;
}
export function readScene(lines) {
  const queue = lines
    .filter(Boolean)
    .map(([speaker, text]) => tracks[speaker + "|" + text])
    .filter(Boolean);
  let stopped = false,
    clip;
  function next() {
    if (stopped || !queue.length || document.hidden) return;
    clip = new Audio(queue.shift());
    clip.volume = Number(localStorage.voices ?? 75) / 100;
    clip.onended = next;
    clip.onerror = next;
    clip.play().catch(() => {});
  }
  function stop() {
    stopped = true;
    clip?.pause();
  }
  function adjust() {
    if (clip) clip.volume = Number(localStorage.voices ?? 75) / 100;
  }
  document.addEventListener("visibilitychange", stop);
  document.addEventListener("voicelevel", adjust);
  next();
  return () => {
    stop();
    document.removeEventListener("visibilitychange", stop);
    document.removeEventListener("voicelevel", adjust);
  };
}
