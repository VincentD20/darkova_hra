import postgres from "postgres";

export function connect() {
  const url = process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL;
  if (!url) return null;
  return postgres(url, {
    prepare: false,
    max: 2,
    connect_timeout: 12,
    ssl: "verify-full",
  });
}
