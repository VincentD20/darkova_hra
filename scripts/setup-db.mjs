import { readFile } from "node:fs/promises";
import { connect } from "../database.js";

if (process.env.VERCEL_ENV === "production") {
  let db;
  try {
    db = connect(undefined, { setup: true });
    if (!db) {
      throw Object.assign(new Error(), { code: "MISSING_POSTGRES_URL_OR_SUPABASE_DB_URL" });
    }
    const schema = await readFile(new URL("../schema.sql", import.meta.url), "utf8");
    await db.begin(async (sql) => {
      await sql.unsafe(schema).simple();
      await sql`select code, state from public.metropolis limit 0`;
    });
    console.log("Metropolis schema ready.");
  } catch (error) {
    console.error("Metropolis setup failed:", error.code || "DATABASE_ERROR");
    process.exitCode = 1;
  } finally {
    if (db) await db.end({ timeout: 5 });
  }
}
