import { test } from "node:test";
import assert from "node:assert/strict";
import { X509Certificate } from "node:crypto";
import { connect } from "./database.js";

test("Supabase pooler uses the verified CA and checks TLS even with sslmode=require", async () => {
  const db = connect("postgresql://test.pooler.supabase.com:6543/postgres?sslmode=require");
  try {
    const { ssl } = db.options;
    assert.equal(ssl.rejectUnauthorized, true);
    const root = new X509Certificate(ssl.ca.at(-1));
    assert.equal(root.fingerprint256, "80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA");
    assert.ok(root.ca && root.verify(root.publicKey));
  } finally {
    await db.end();
  }
});

test("Other databases retain the default trust store", async () => {
  const db = connect("postgresql://supabase.com.example.org/postgres");
  assert.deepEqual(db.options.ssl, { rejectUnauthorized: true });
  await db.end();
});

test("Room DB bounds waits and disables pipelining through a transaction pooler", async () => {
  const db = connect("postgresql://test.pooler.supabase.com:6543/postgres");
  try {
    assert.equal(db.options.max_pipeline, 1);
    assert.ok(db.options.queue_timeout > 0 && db.options.queue_timeout < 6);
    assert.ok(db.options.query_timeout > 0 && db.options.query_timeout < 6);
    assert.ok(db.options.idle_timeout > 0);
  } finally {
    await db.end();
  }
});
