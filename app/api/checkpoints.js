// Merge under the room lock before any durable game action. Heartbeats may
// have advanced independently of the most recent movement packet.
export function mergeMotion({ state, motion }) {
  const q = state.shore;
  if (motion && q?.odraz && motion.step === q.step && motion.revision === q.revision) {
    q.walkers = motion.walkers;
    state.players.forEach((p, i) => { p.last = Math.max(p.last, motion.last[i]); });
  }
  return state;
}

export function motionFor(r, b) {
  const q = r.shore;
  if (b.action === "sync" && Array.isArray(b.inputs) && b.inputs.length &&
      q?.odraz && q.workplaces && !q.casting && q.walkers) {
    return { step: q.step, revision: q.revision, walkers: q.walkers, last: r.players.map(p => p.last) };
  }
}

const local = (globalThis.odrazSaves ??= new Map());

export async function playStored(r, b, run, sql) {
  const q = r?.shore, before = q?.ch, code = b.code;
  if (q?.odraz && b.action === "shore" && b.op === "restore") {
    const chapter = b.value;
    if (!q.paused || before >= 23 || !Number.isInteger(chapter) || !q.checkpoints?.includes(chapter) ||
        typeof b.token !== "string" || b.token !== (r.solo ? r.players[0].token : r.host) ||
        !/^[a-f0-9]{24}$/.test(b.id) || b.step !== q.step || b.revision !== q.revision)
      throw Error("Obnovu může spustit jen hostitel během přestávky.");
    const saved = sql
      ? (await sql`select snapshot from public.metropolis_checkpoints where code=${code} and chapter=${chapter}`)[0]?.snapshot
      : structuredClone(local.get(code + "/" + chapter));
    if (!saved?.odraz || saved.ch !== chapter) throw Error("Uložená kapitola není dostupná.");
    saved.paused = true;
    saved.recent = q.recent;
    saved.epoch = saved.revision = q.revision + 1;
    saved.step = "odraz-" + chapter + "-" + saved.epoch;
    for (const w of saved.walkers) Object.assign(w, { budget: 0, moved: Date.now() });
    r.shore = saved;
    Object.assign(b, { action: "sync", inputs: [], known: undefined });
  }
  const result = run(r);
  const next = r?.shore;
  if (next?.odraz && next.ch !== before && next.ch >= 1 && next.ch <= 22 && b.op !== "restore") {
    if (sql) await sql`insert into public.metropolis_checkpoints(code,chapter,snapshot)
      values (${code},${next.ch},${sql.json(next)})
      on conflict(code,chapter) do update set snapshot=excluded.snapshot`;
    else local.set(code + "/" + next.ch, structuredClone(next));
  }
  return result;
}
