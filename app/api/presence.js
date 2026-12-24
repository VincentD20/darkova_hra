// A heartbeat may coincide with another player joining, moving or changing
// their ready state. Update just this timestamp in the current DB row.
export async function saveHeartbeat(db, code, player, index, phase) {
  const updated = await db`
    update public.metropolis
    set state=jsonb_set(state, array['players', ${String(index)}::text, 'last'], to_jsonb(${player.last}::bigint), false)
    where code=${code} and state->>'phase'=${phase}
      and state->'players'->(${index}::int)->>'token'=${player.token}
      and (state->'players'->(${index}::int)->>'last')::bigint < ${player.last}::bigint
    returning code`;
  return updated.length === 1;
}

// Timers and other game changes must still be replayed on the locked row.
export async function snapshot(db, code, token, run) {
  const [row] =
    await db`select state from public.metropolis where code=${code}`;
  if (!row) throw Error("Místnost nenalezena.");
  const r = row.state;
  const index = r.players.findIndex((p) => p.token === token);
  const player = r.players[index];
  const previous = player?.last;
  const before = JSON.stringify(r);
  const response = run(r);
  if (before === JSON.stringify(r)) return response;
  if (!player || r.rehearsal || !(player.last > previous)) return;
  const last = player.last;
  player.last = previous;
  if (before !== JSON.stringify(r)) return;
  if (await saveHeartbeat(db, code, { token, last }, index, r.phase))
    return response;
}
