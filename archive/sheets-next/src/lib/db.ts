import { sql } from "@vercel/postgres";
import { postgresConfigured } from "@/lib/storage-backend";

let schemaReady: Promise<void> | null = null;

/** @deprecated Use postgresConfigured() from storage-backend (matches @vercel/postgres). */
export function hasPostgres() {
  return postgresConfigured();
}

export async function ensureSchema() {
  if (!hasPostgres()) return;
  if (!schemaReady) {
    schemaReady = (async () => {
      try {
        await sql`
          CREATE TABLE IF NOT EXISTS customers (
            phone TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
        `;
        await sql`
          CREATE TABLE IF NOT EXISTS app_config (
            key TEXT PRIMARY KEY,
            value JSONB NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
          );
        `;
        await sql`
          CREATE TABLE IF NOT EXISTS orders (
            order_id TEXT PRIMARY KEY,
            phone TEXT NOT NULL,
            name TEXT NOT NULL,
            trays INTEGER NOT NULL DEFAULT 0,
            dozens INTEGER NOT NULL DEFAULT 0,
            total_eggs INTEGER NOT NULL,
            total_price INTEGER NOT NULL,
            pickup_date TEXT NOT NULL,
            pickup_location TEXT NOT NULL DEFAULT '',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            status TEXT NOT NULL DEFAULT 'pending'
          );
        `;
        await sql`CREATE INDEX IF NOT EXISTS orders_phone_idx ON orders (phone);`;
        await sql`CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders (created_at DESC);`;
      } catch (err) {
        schemaReady = null;
        throw err;
      }
    })();
  }
  await schemaReady;
}