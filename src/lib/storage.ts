import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { sql } from "@vercel/postgres";
import { randomBytes } from "crypto";
import { ensureSchema, hasPostgres } from "@/lib/db";
import {
  requireWritableStorage,
  storageBackend,
  StorageUnavailableError,
  usingSheets,
  wrapStorageError,
} from "@/lib/storage-backend";
import { phonesMatch } from "@/lib/phone";
import * as sheetStore from "@/lib/storage-sheets";

export type OrderRecord = {
  order_id: string;
  phone: string;
  name: string;
  trays: number;
  dozens: number;
  total_eggs: number;
  total_price: number;
  pickup_date: string;
  pickup_location: string;
  created_at: string;
  status: string;
};

const DATA_DIR = path.join(process.cwd(), "data");

async function readJsonFile<T>(file: string, fallback: T): Promise<T> {
  await mkdir(DATA_DIR, { recursive: true });
  const p = path.join(DATA_DIR, file);
  try {
    const raw = await readFile(p, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile(file: string, data: unknown) {
  requireWritableStorage();
  if (storageBackend() === "unavailable") {
    throw new StorageUnavailableError("NO_DATABASE", "No writable storage");
  }
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    throw new StorageUnavailableError(
      "READ_ONLY_FS",
      err instanceof Error ? err.message : "Could not write order data to disk",
    );
  }
}

function rowToOrder(r: Record<string, unknown>): OrderRecord {
  return {
    order_id: String(r.order_id),
    phone: String(r.phone),
    name: String(r.name),
    trays: Number(r.trays) || 0,
    dozens: Number(r.dozens) || 0,
    total_eggs: Number(r.total_eggs) || 0,
    total_price: Number(r.total_price) || 0,
    pickup_date: String(r.pickup_date),
    pickup_location: String(r.pickup_location ?? ""),
    created_at: String(r.created_at),
    status: String(r.status ?? "pending"),
  };
}

async function withDb<T>(fn: () => Promise<T>): Promise<T> {
  try {
    await ensureSchema();
    return await fn();
  } catch (err) {
    throw wrapStorageError(err);
  }
}

async function withSheets<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    throw wrapStorageError(err);
  }
}

export async function upsertCustomer(phone: string, name: string) {
  requireWritableStorage();
  if (usingSheets()) {
    await withSheets(() => sheetStore.sheetsUpsertCustomer(phone, name));
    return;
  }
  if (hasPostgres()) {
    await withDb(async () => {
      await sql`
        INSERT INTO customers (phone, name)
        VALUES (${phone}, ${name})
        ON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name
      `;
    });
    return;
  }
  const customers = await readJsonFile<{ phone: string; name: string; first_seen: string }[]>(
    "customers.json",
    [],
  );
  const idx = customers.findIndex((c) => c.phone === phone);
  if (idx < 0) {
    customers.push({ phone, name, first_seen: new Date().toISOString() });
  } else {
    customers[idx] = { ...customers[idx], name };
  }
  await writeJsonFile("customers.json", customers);
}

export async function addOrder(input: {
  phone: string;
  name: string;
  trays: number;
  dozens: number;
  total_eggs: number;
  total_price: number;
  pickup_date: string;
  pickup_location: string;
}): Promise<string> {
  requireWritableStorage();
  if (usingSheets()) {
    return withSheets(() => sheetStore.sheetsAddOrder(input));
  }

  const orderId = randomBytes(4).toString("hex").toUpperCase();
  const createdAt = new Date().toISOString();

  if (hasPostgres()) {
    await withDb(async () => {
      await sql`
        INSERT INTO orders (
          order_id, phone, name, trays, dozens, total_eggs, total_price,
          pickup_date, pickup_location, created_at, status
        ) VALUES (
          ${orderId}, ${input.phone}, ${input.name}, ${input.trays}, ${input.dozens},
          ${input.total_eggs}, ${input.total_price}, ${input.pickup_date},
          ${input.pickup_location}, ${createdAt}, 'pending'
        )
      `;
    });
    return orderId;
  }

  const orders = await