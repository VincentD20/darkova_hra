// A heartbeat may already be 2 s old when a 6 s request times out.
// Allow the first retry to arrive before marking a player offline.
export const playTimeoutMs = 6000;
export const playGraceMs = playTimeoutMs + 4000;
export const lobbyGraceMs = 15000;

export function isOnline(now, last, phase = "play") {
  return now - last < (phase === "lobby" ? lobbyGraceMs : playGraceMs);
}
