import postgres from "postgres";
import { randomBytes, randomInt } from "node:crypto";
import { room, play } from "../game";
const db = process.env.SUPABASE_DB_URL
  ? postgres(process.env.SUPABASE_DB_URL, {
      prepare: false,
      max: 2,
      ssl: "verify-full",
    })
  : null;
const rooms = (globalThis.rooms ??= new Map());
export async function POST(req) {
  try {
    const b = await req.json();
    const create = b.action === "create";
    const code = create ? String(randomInt(100000, 1000000)) : b.code;
    if (typeof code !== "string" || !/^\d{6}$/.test(code))
      throw Error("Zadej šest číslic.");
    if (create || b.action === "join")
      b.token = randomBytes(24).toString("hex");
    function run(r) {
      if (!r) throw Error("Místnost nenalezena.");
      const view = play(r, b);
      return Response.json(
        { ...view, code, token: b.token },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    if (db)
      return await db.begin(async (sql) => {
        if (create)
          await sql`insert into public.metropolis(code,state) values (${code},${sql.json(room(b.token))})`;
        const [row] =
          await sql`select state from public.metropolis where code=${code} for update`;
        const result = run(row?.state);
        if (!create)
          await sql`update public.metropolis set state=${sql.json(row.state)} where code=${code}`;
        return result;
      });
    if (process.env.VERCEL) throw Error("Chybí připojení k databázi.");
    if (create) {
      if (rooms.has(code)) throw Error("Opakuj vytvoření místnosti.");
      rooms.set(code, room(b.token));
    }
    return run(rooms.get(code));
  } catch (e) {
    return Response.json(
      {
        error:
          e.code || e instanceof SyntaxError
            ? "Chyba požadavku nebo databáze."
            : e.message,
      },
      { status: 400 },
    );
  }
}
