#!/usr/bin/env node
/**
 * One-time import from the Streamlit app's CSV files into Postgres.
 *
 * Usage (from repo root, with POSTGRES_URL set):
 *   node scripts/import-streamlit-csv.mjs [path-to-data-dir]
 *
 * Default data dir: legacy/streamlit/data (same layout as Streamlit egg_app/storage.py)
 */
import { readFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { sql } = require("@vercel/postgres");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const dataDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, "legacy/streamlit/data");

async function exists(p) {
  try {
    await access(p, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (!lines.length) return [];
  const headers = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split(",");
    const row = {};
    headers.forEach((h, i) => {
      row[h] = (cols[i] ?? "").trim();
    });
    return row;
  });
}

async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS customers (
      phone TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
}

async function main() {
  if (!process.env.POSTGRES_URL && !process.env.DATABASE_URL) {
    console.error("Set POSTGRES_URL (or DATABASE_URL) before running this script.");
    process.exit(1);
  }

  const customersPath = path.join(dataDir, "customers.csv");
  const ordersPath = path.join(dataDir, "orders.csv");
  if (!(await exists(ordersPath))) {
    console.error(`No orders.csv at ${ordersPath}`);
    process.exit(1);
  }

  await ensureSchema();

  if (await exists(customersPath)) {
    const customers = parseCsv(await readFile(customersPath, "utf8"));
    for (const c of customers) {
      if (!c.phone) continue;
      await sql`
        INSERT INTO customers (phone, name, first_seen)
        VALUES (${c.phone}, ${c.name || "Customer"}, ${c.first_seen || new Date().toISOString()})
        ON CONFLICT (phone) DO NOTHING
      `;
    }
    console.log(`Imported ${customers.length} customer row(s).`);
  }

  const orders = parseCsv(await readFile(ordersPath, "utf8"));
  let inserted = 0;
  for (const o of orders) {
    if (!o.order_id || !o.phone) continue;
    await sql`
      INSERT INTO orders (
        order_id, phone, name, trays, dozens, total_eggs, total_price,
        pickup_date, pickup_location, created_at, status
      ) VALUES (
        ${o.order_id},
        ${o.phone},
        ${o.name || ""},
        ${Number(o.trays) || 0},
        ${Number(o.dozens) || 0},
        ${Number(o.total_eggs) || 0},
        ${Number(o.total_price) || 0},
        ${o.pickup_date || ""},
        ${o.pickup_location || ""},
        ${o.created_at || new Date().toISOString()},
        ${o.status || "pending"}
      )
      ON CONFLICT (order_id) DO NOTHING
    `;
    inserted += 1;
  }
  console.log(`Processed ${inserted} order row(s) from ${ordersPath}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});