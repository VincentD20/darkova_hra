import { readFileSync } from "node:fs";
import tls from "node:tls";
import postgres from "postgres";

export function connect(url = process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL) {
  if (!url) return null;
  const { hostname } = new URL(url);
  const ssl = { rejectUnauthorized: true };
  if (hostname.endsWith(".supabase.com") || hostname.endsWith(".supabase.co")) {
    // Limit the additional trust anchor to Supabase database connections.
    const root = readFileSync("certs/supabase-root-2021.crt", "utf8");
    ssl.ca = [...(tls.getCACertificates?.("default") ?? tls.rootCertificates), root];
  }
  return postgres(url, {
    prepare: false,
    max: 2,
    connect_timeout: 12,
    ssl,
  });
}
