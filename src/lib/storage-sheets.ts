import { randomBytes } from "crypto";
import {
  CUSTOMERS_HEADERS,
  ORDERS_HEADERS,
  sheetsAppendRow,
  sheetsGetRecords,
  sheetsSaveRecords,
} from "@/lib/google-sheets-client";
import { phonesMatch } from "@/lib/phone";
import type { OrderRecord } from "@/lib/storage";

const CUSTOMERS_TAB = "customers";
const ORDERS_TAB = "orders";

function recordToOrder(r: Record<string, string>): OrderRecord {
  return {
    order_id: r.order_id,
    phone: r.phone,
    name: r.name,
    trays: Number(r.trays) || 0,
    dozens: Number(r.dozens) || 0,
    total_eggs: Number(r.total_eggs) || 0,
    total_price: Number(r.total_price) || 0,
    pickup_date: r.pickup_date,
    pickup_location: r.pickup_location ?? "",
    created_at: r.created_at,
    status: r.status || "pending",
  };
}

function orderToRecord(o: OrderRecord): Record<string, string> {
  return {
    order_id: o.order_id,
    phone: o.phone,
    name: o.name,
    trays: String(o.trays),
    dozens: String(o.dozens),
    total_eggs: String(o.total_eggs),
    total_price: String(o.total_price),
    pickup_date: o.pickup_date,
    pickup_location: o.pickup_location,
    created_at: o.created_at,
    status: o.status,
  };
}

export async function sheetsUpsertCustomer(phone: string, name: string) {
  const rows = await sheetsGetRecords(CUSTOMERS_TAB, CUSTOMERS_HEADERS);
  if (rows.some((r) => phonesMatch(r.phone, phone))) return;
  await sheetsAppendRow(CUSTOMERS_TAB, CUSTOMERS_HEADERS, [
    phone,
    name,
    new Date().toISOString(),
  ]);
}

export async function sheetsAddOrder(input: {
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
  await sheetsAppendRow(ORDERS_TAB, ORDERS_HEADERS, [
    orderId,
    input.phone,
    input.name,
    String(input.trays),
    String(input.dozens),
    String(input.total_eggs),
    String(input.total_price),
    input.pickup_date,
    input.pickup_location,
    createdAt,
    "pending",
  ]);
  return orderId;
}

export async function sheetsOrdersForPhone(phone: string): Promise<OrderRecord[]> {
  const rows = await sheetsGetRecords(ORDERS_TAB, ORDERS_HEADERS);
  return rows
    .filter((r) => phonesMatch(r.phone, phone))
    .map(recordToOrder)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function sheetsGetOrder(orderId: string): Promise<OrderRecord | null> {
  const rows = await sheetsGetRecords(ORDERS_TAB, ORDERS_HEADERS);
  const hit = rows.find((r) => r.order_id === orderId);
  return hit ? recordToOrder(hit) : null;
}

export async function sheetsUpdateOrderStatus(orderId: string, status: string): Promise<boolean> {
  const rows = await sheetsGetRecords(ORDERS_TAB, ORDERS_HEADERS);
  let found = false;
  const next = rows.map((r) => {
    if (r.order_id === orderId) {
      found = true;
      return { ...r, status };
    }
    return r;
  });
  if (!found) return false;
  await sheetsSaveRecords(ORDERS_TAB, ORDERS_HEADERS, next);
  return true;
}

export async function sheetsListAllOrders(): Promise<OrderRecord[]> {
  const rows = await sheetsGetRecords(ORDERS_TAB, ORDERS_HEADERS);
  return rows.map(recordToOrder).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function sheetsSaveAllOrders(orders: OrderRecord[]) {
  await sheetsSaveRecords(
    ORDERS_TAB,
    ORDERS_HEADERS,
    orders.map(orderToRecord),
  );
}