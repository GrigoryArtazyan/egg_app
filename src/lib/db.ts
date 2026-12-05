import { sql } from "@vercel/postgres";

let schemaReady: Promise<void> | null = null;

export function hasPostgres() {
  return Boolean(
    process.env.POSTGRES_URL ||
      process.env.POSTGRES_URL_NON_POOLING ||
      process.env.DATABASE_URL,
  );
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
      } catch (err) {
        schemaReady = null;
        throw err;
      }
    })();
  }
  await schemaReady;
}