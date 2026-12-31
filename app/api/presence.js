import { mergeMotion } from "./checkpoints.js";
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
  // Only for read-only shore requests. The classic script is needed solely
  // for the fallback dedication at credits. Never write a projection back:
  // saveHeartbeat updates one field, all other changes reload the locked row.
  const [row] = await db`
    select case
      when state->>'phase'='shore' then
        (state - 'family' - 'party' #- '{shore,recent}') ||
        case when state ? 'family' then jsonb_build_object('family',jsonb_build_object(
          'profiles',state#>'{family,profiles}',
          'dedication',state#>'{family,dedication}',
          'script',case when state#>>'{shore,step}'='credits' then state#>'{family,script}' end
        )) when state ? 'party' then '{"party":{}}'::jsonb else '{}'::jsonb end
      else state
    end as state, motion from public.metropolis where code=${code}`;
  if (!row) throw Error("Místnost nenalezena.");
  const r = mergeMotion(row);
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
