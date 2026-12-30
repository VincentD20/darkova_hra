// A heartbeat may already be 2 s old when a 6 s request times out.
// Allow the first retry to arrive before marking a player offline.
export const playTimeoutMs = 6000;
export const playGraceMs = playTimeoutMs + 4000;
export const lobbyGraceMs = 15000;

export function isOnline(now, last, phase = "play") {
  return now - last < (phase === "lobby" ? lobbyGraceMs : playGraceMs);
}

// A change, direct action or active board restores fast polling. Stagger
// requests so six reading phones don't all hit the pool at the same instant.
export function refreshDelay(view, unchanged, jitter = Math.random()) {
  if (view.phase === "lobby") return 1150 + jitter*350;
  if (!view.shore) return 80 + jitter*80;
  if (view.paused || view.shore.step === "credits") return 1800 + jitter*400;
  if (view.field?.active) return 300 + jitter*50;
  if (unchanged >= 3 && view.shore.solved && !view.players.some(p=>p.ready))
    return 1250 + jitter*250;
  return 590 + jitter*160;
}
