import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import { randomBytes } from 'crypto'
import {
  CUSTOMERS_HEADERS,
  ORDERS_HEADERS,
  googleSheetsConfigured,
  sheetsAppendRow,
  sheetsGetRecords,
  sheetsSaveRecords,
} from '@/lib/google-sheets-client'
import { phonesMatch } from '@/lib/phone'

export type OrderRecord = {
  order_id: string
  phone: string
  name: string
  trays: number
  dozens: number
  total_eggs: number
  total_price: number
  pickup_date: string
  pickup_location: string
  notes: string
  created_at: string
  status: string
}

const DATA_DIR = path.join(process.cwd(), 'data')
const CUSTOMERS_TAB = 'customers'
const ORDERS_TAB = 'orders'

function usingSheets() {
  return googleSheetsConfigured()
}

async function readJsonFile<T>(file: string, fallback: T): Promise<T> {
  await mkdir(DATA_DIR, { recursive: true })
  try {
    return JSON.parse(await readFile(path.join(DATA_DIR, file), 'utf8')) as T
  } catch {
    return fallback
  }
}

async function writeJsonFile(file: string, data: unknown) {
  await mkdir(DATA_DIR, { recursive: true })
  await writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), 'utf8')
}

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
    pickup_location: r.pickup_location ?? '',
    notes: r.notes ?? '',
    created_at: r.created_at,
    status: r.status || 'pending',
  }
}

function orderToRecord(o: OrderRecord): Record<string, string> {
  return {
    order_id: o.order_id,
    phone: o.phone,
    name: o.name,
    trays: String(o.trays),
    dozens: String(o.dozens),
    // Keep writing 0 so existing Sheets header columns stay aligned.
    salmon: '0',
    total_eggs: String(o.total_eggs),
    total_price: String(o.total_price),
    pickup_date: o.pickup_date,
    pickup_location: o.pickup_location,
    notes: o.notes ?? '',
    created_at: o.created_at,
    status: o.status,
  }
}

export async function upsertCustomer(phone: string, name: string) {
  if (usingSheets()) {
    const rows = await sheetsGetRecords(CUSTOMERS_TAB, CUSTOMERS_HEADERS)
    if (rows.some((r) => phonesMatch(r.phone, phone))) return
    await sheetsAppendRow(CUSTOMERS_TAB, CUSTOMERS_HEADERS, [phone, name, new Date().toISOString()])
    return
  }
  const customers = await readJsonFile<{ phone: string; name: string; first_seen: string }[]>('customers.json', [])
  if (customers.some((c) => phonesMatch(c.phone, phone))) return
  customers.push({ phone, name, first_seen: new Date().toISOString() })
  await writeJsonFile('customers.json', customers)
}

export async function addOrder(input: {
  phone: string
  name: string
  trays: number
  dozens: number
  total_eggs: number
  total_price: number
  pickup_date: string
  pickup_location: string
  notes?: string
}): Promise<string> {
  const notes = (input.notes ?? '').trim().slice(0, 500)
  const order_id = randomBytes(4).toString('hex').toUpperCase()
  const created_at = new Date().toISOString()
  const order: OrderRecord = { order_id, created_at, status: 'pending', ...input, notes }

  if (usingSheets()) {
    await sheetsAppendRow(
      ORDERS_TAB,
      ORDERS_HEADERS,
      ORDERS_HEADERS.map((h) => orderToRecord(order)[h] ?? ''),
    )
    return order_id
  }

  const orders = await readJsonFile<OrderRecord[]>('orders.json', [])
  orders.push(order)
  await writeJsonFile('orders.json', orders)
  return order_id
}

export async function ordersForPhone(phone: string): Promise<OrderRecord[]> {
  if (usingSheets()) {
    const rows = await sheetsGetRecords(ORDERS_TAB, ORDERS_HEADERS)
    return rows
      .filter((r) => phonesMatch(r.phone, phone))
      .map(recordToOrder)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  }
  const orders = await readJsonFile<OrderRecord[]>('orders.json', [])
  return orders
    .filter((o) => phonesMatch(o.phone, phone))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
}

export async function getOrder(orderId: string): Promise<OrderRecord | null> {
  if (usingSheets()) {
    const rows = await sheetsGetRecords(ORDERS_TAB, ORDERS_HEADERS)
    const hit = rows.find((r) => r.order_id === orderId)
    return hit ? recordToOrder(hit) : null
  }
  const orders = await readJsonFile<OrderRecord[]>('orders.json', [])
  return orders.find((o) => o.order_id === orderId) ?? null
}

export async function updateOrderStatus(orderId: string, status: string): Promise<boolean> {
  if (usingSheets()) {
    const rows = await sheetsGetRecords(ORDERS_TAB, ORDERS_HEADERS)
    let found = false
    const next = rows.map((r) => {
      if (r.order_id !== orderId) return r
      found = true
      return { ...r, status }
    })
    if (!found) return false
    await sheetsSaveRecords(ORDERS_TAB, ORDERS_HEADERS, next)
    return true
  }
  const orders = await readJsonFile<OrderRecord[]>('orders.json', [])
  const idx = orders.findIndex((o) => o.order_id === orderId)
  if (idx < 0) return false
  orders[idx] = { ...orders[idx], status }
  await writeJsonFile('orders.json', orders)
  return true
}
