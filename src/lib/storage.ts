import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { sql } from "@vercel/postgres";
import { randomBytes } from "crypto";
import { ensureSchema, hasPostgres } from "@/lib/db";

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
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf8");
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

export async function upsertCustomer(phone: string, name: string) {
  if (hasPostgres()) {
    await ensureSchema();
    await sql`
      INSERT INTO customers (phone, name)
      VALUES (${phone}, ${name})
      ON CONFLICT (phone) DO NOTHING
    `;
    return;
  }
  const customers = await readJsonFile<{ phone: string; name: string; first_seen: string }[]>(
    "customers.json",
    [],
  );
  if (!customers.some((c) => c.phone === phone)) {
    customers.push({ phone, name, first_seen: new Date().toISOString() });
    await writeJsonFile("customers.json", customers);
  }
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
  const orderId = randomBytes(4).toString("hex").toUpperCase();
  const createdAt = new Date().toISOString();

  if (hasPostgres()) {
    await ensureSchema();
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
    return orderId;
  }

  const orders = await readJsonFile<OrderRecord[]>("orders.json", []);
  orders.push({
    order_id: orderId,
    phone: input.phone,
    name: input.name,
    trays: input.trays,
    dozens: input.dozens,
    total_eggs: input.total_eggs,
    total_price: input.total_price,
    pickup_date: input.pickup_date,
    pickup_location: input.pickup_location,
    created_at: createdAt,
    status: "pending",
  });
  await writeJsonFile("orders.json", orders);
  return orderId;
}

export async function ordersForPhone(phone: string): Promise<OrderRecord[]> {
  if (hasPostgres()) {
    await ensureSchema();
    const { rows } = await sql`SELECT * FROM orders WHERE phone = ${phone} ORDER BY created_at DESC`;
    return rows.map((r) => rowToOrder(r as Record<string, unknown>));
  }
  const orders = await readJsonFile<OrderRecord[]>("orders.json", []);
  return orders.filter((o) => o.phone === phone).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getOrder(orderId: string): Promise<OrderRecord | null> {
  if (hasPostgres()) {
    await ensureSchema();
    const { rows } = await sql`SELECT * FROM orders WHERE order_id = ${orderId} LIMIT 1`;
    if (!rows[0]) return null;
    return rowToOrder(rows[0] as Record<string, unknown>);
  }
  const orders = await readJsonFile<OrderRecord[]>("orders.json", []);
  return orders.find((o) => o.order_id === orderId) ?? null;
}

export async function updateOrderStatus(orderId: string, status: string): Promise<boolean> {
  if (hasPostgres()) {
    await ensureSchema();
    const { rowCount } = await sql`UPDATE orders SET status = ${status} WHERE order_id = ${orderId}`;
    return (rowCount ?? 0) > 0;
  }
  const orders = await readJsonFile<OrderRecord[]>("orders.json", []);
  const idx = orders.findIndex((o) => o.order_id === orderId);
  if (idx < 0) return false;
  orders[idx] = { ...orders[idx], status };
  await writeJsonFile("orders.json", orders);
  return true;
}

export async function listAllOrders(): Promise<OrderRecord[]> {
  if (hasPostgres()) {
    await ensureSchema();
    const { rows } = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
    return rows.map((r) => rowToOrder(r as Record<string, unknown>));
  }
  const orders = await readJsonFile<OrderRecord[]>("orders.json", []);
  return [...orders].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function saveAllOrders(orders: OrderRecord[]) {
  if (hasPostgres()) {
    await ensureSchema();
    for (const o of orders) {
      await sql`
        UPDATE orders SET
          trays = ${o.trays},
          dozens = ${o.dozens},
          total_eggs = ${o.total_eggs},
          total_price = ${o.total_price},
          pickup_date = ${o.pickup_date},
          pickup_location = ${o.pickup_location},
          status = ${o.status},
          name = ${o.name}
        WHERE order_id = ${o.order_id}
      `;
    }
    return;
  }
  await writeJsonFile("orders.json", orders);
}