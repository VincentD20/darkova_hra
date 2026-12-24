import { readFileSync } from "node:fs";
import tls from "node:tls";
import postgres from "postgres";

export function connect(url = process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL, { setup = false } = {}) {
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
    // Supabase transaction poolers can stall when multiple queries are
    // pipelined on a single socket. Keep independent requests on separate sockets.
    max_pipeline: 1,
    max: setup ? 1 : 3,
    idle_timeout: 20,
    connect_timeout: setup ? 12 : 4,
    queue_timeout: setup ? 15 : 4,
    query_timeout: setup ? 30 : 5,
    cancel_timeout: 1,
    ssl,
  });
}
