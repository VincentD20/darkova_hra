import { mergeMotion, motionFor, playStored } from "./checkpoints";
import { odraz, practice } from "./odraz";
import { roomResponse } from "./room-response";
import { soloRoom, soloView } from "./solo";
import { shore } from "./shore";
import { partyPack, decorateParty } from "./party";
import { shuffle } from "./edition";
import { importEdition, decorateRoom, familyActions, remix } from "./edition";
import { preview, rehearsal } from "./rehearsal";
import { snapshot } from "./presence";
import { connect } from "../../database";
import { randomBytes, randomInt } from "node:crypto";
import { room, play } from "../game";
const db = connect();
const rooms = (globalThis.rooms ??= new Map());
export async function POST(req) {
  try {
    const b = await req.json();
    const create = b.action === "create" || b.action === "demo";
    const code = create ? String(randomInt(100000, 1000000)) : b.code;
    if (typeof code !== "string" || !/^\d{6}$/.test(code))
      throw Error("Zadej šest číslic.");
    if (create || b.action === "join")
      b.token = randomBytes(24).toString("hex");
    const initial = create
      ? b.action==="create" && b.solo===true ? b.trip==="odraz" ? practice(b.token) : soloRoom(b.token) : b.action === "demo"
        ? rehearsal(b.token, b.story === true)
        : room(b.token)
      : null;
    if (initial && !initial.solo) initial.story = b.action === "create" || b.story === true;
    if (b.action === "create") initial.offerShore = true;
    if (initial?.story && b.action === "create" && b.edition != null)
      initial.family = importEdition(b.edition, b.eligible, b.categories);
    if (b.action === "create" && !initial.family && !initial.solo)
      initial.party = partyPack(shuffle);
    if (initial?.family && typeof b.dedication === "string")
      initial.family.dedication = b.dedication.trim().slice(0, 400);
    if (initial && !initial.rehearsal)
      initial.tvKey = randomBytes(24).toString("hex");
    function run(r) {
      if (!r) throw Error("Místnost nenalezena.");
      if (r.solo) return roomResponse(b,r.shore?.odraz ? odraz(r,b) : soloView(r,b),code);
      if (b.action === "profiles") {
        if (!r.family || r.phase !== "lobby" || r.family.invite !== b.invite)
          throw Error("Zkontroluj pozvánku a stav místnosti.");
        return Response.json(
          {
            profiles: r.family.profiles.map((a) => ({
              id: a.id,
              name: a.name,
              title: a.title,
              portrait: a.portrait,
              color: a.color,
              badge: a.badge,
              eligible: a.eligible,
              taken: r.players.some((p) => p.familyProfileId === a.id),
            })),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      }
      // A retry can arrive after the first join committed but its HTTP
      // response was lost. Keep this secret out of all room snapshots.
      const joining =
        b.action === "join" &&
        !r.rehearsal &&
        typeof b.joinKey === "string" &&
        /^[a-f0-9]{48}$/.test(b.joinKey);
      const prior = joining && r.players.find((p) => p.joinKey === b.joinKey);
      if (prior) {
        const sameProfile = r.family
          ? r.family.invite === b.invite &&
            prior.familyProfileId === b.familyProfileId
          : typeof b.name === "string" && prior.name === b.name.trim();
        if (!sameProfile || prior.joinUntil < Date.now())
          throw Error("Připoj se znovu.");
        b.token = prior.token;
      }
      // Recovery keys are independent of room invitations and TV access.
      if (b.action === "recover") {
        if (
          r.rehearsal ||
          typeof b.key !== "string" ||
          !/^[a-f0-9]{24}$/.test(b.key)
        )
          throw Error("Neplatný osobní kód.");
        const player = r.players.find((a) => a.recovery === b.key);
        if (!player && r.recovery !== b.key)
          throw Error("Neplatný osobní kód.");
        b.token = randomBytes(24).toString("hex");
        if (player) {
          player.token = b.token;
          delete player.joinKey;
          delete player.joinUntil;
        } else r.host = b.token;
      }
      const engine = r.shore?.odraz || (!r.shore && b.action==="sail" && b.trip==="odraz") ? odraz : r.shore || b.action === "sail" ? shore : play;
      const view = r.rehearsal
        ? preview(r, b)
        : engine(
            r,
            b.action === "recover" || prior
              ? { action: "sync", token: b.token }
              : b,
          );
      if (r.offerShore && view.phase === "lobby" && view.admin) view.offerShore = true;
      if (joining && !prior) {
        const joined = r.players[view.me];
        joined.joinKey = b.joinKey;
        joined.joinUntil = Date.now() + 60000;
      }
      if (b.action === "reset" && view.admin && !r.rehearsal && r.family) {
        r.family.invite = randomBytes(6).toString("hex");
        view.tvKey = r.tvKey = randomBytes(24).toString("hex");
      }
      if (!r.rehearsal && view.phase === "lobby") {
        const owner = view.admin ? r : r.players[view.me];
        if (owner)
          view.recovery = owner.recovery ??= randomBytes(12).toString("hex");
      }
      if (r.family || r.party) {
        if (view.admin && ["rematch", "reset"].includes(b.action))
          remix(r.family ?? r.party);
        if (r.family) decorateRoom(r, view);
        else decorateParty(r, view);
        familyActions(r, view, b);
      }
      return roomResponse(b,view,code);
    }
    if (db && create) {
      // Include the first recovery key in the insert, before replying to the host.
      const result = run(initial);
      await db`insert into public.metropolis(code,state) values (${code},${db.json(initial)})`;
      return result;
    }
    if (
      db &&
      (b.action === "profiles" || (b.action === "sync" && !b.inputs?.length))
    ) {
      const result = await snapshot(db, code, b.token, run);
      if (result) return result;
    }
    if (db)
      return await db.begin(async (sql) => {
        const [row] =
          await sql`select state,motion from public.metropolis where code=${code} for update`;
        if (!row) throw Error("Místnost nenalezena.");
        const state = mergeMotion(row);
        const result = await playStored(state, b, run, sql);
        const motion = motionFor(state, b);
        if (motion) await sql`update public.metropolis set motion=${sql.json(motion)} where code=${code}`;
        else
        await sql`update public.metropolis set state=${sql.json(state)},motion=null where code=${code}`;
        return result;
      });
    if (process.env.VERCEL) throw Error("Chybí připojení k databázi.");
    if (create) {
      if (rooms.has(code)) throw Error("Opakuj vytvoření místnosti.");
      rooms.set(code, initial);
    }
    return await playStored(rooms.get(code), b, run);
  } catch (e) {
    if (e.code) {
      // Never log the body, DB URL, family text or credentials.
      console.error("Room database request failed", e.code);
      return Response.json(
        { error: "Databáze je dočasně nedostupná." },
        { status: 503 },
      );
    }
    return Response.json(
      {
        error:
          e instanceof SyntaxError
            ? "Chyba požadavku nebo databáze."
            : e.message,
      },
      { status: 400 },
    );
  }
}
