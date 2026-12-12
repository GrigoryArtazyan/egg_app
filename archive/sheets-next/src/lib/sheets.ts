import { readFile } from "fs/promises";
import path from "path";
import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

export const CUSTOMERS_HEADERS = ["phone", "name", "first_seen"] as const;
export const ORDERS_HEADERS = [
  "order_id",
  "phone",
  "name",
  "trays",
  "dozens",
  "total_eggs",
  "total_price",
  "pickup_date",
  "pickup_location",
  "created_at",
  "status",
] as const;

type SheetName = "customers" | "orders";

const HEADERS: Record<SheetName, readonly string[]> = {
  customers: CUSTOMERS_HEADERS,
  orders: ORDERS_HEADERS,
};

export function hasSheets() {
  const id = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  if (!id || id.includes("/") || id.toLowerCase().includes("http")) return false;
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim() ||
      process.env.GOOGLE_SERVICE_ACCOUNT_FILE?.trim(),
  );
}

function spreadsheetId() {
  const id = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  if (!id) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not set");
  return id;
}

async function serviceAccountInfo(): Promise<Record<string, string>> {
  const rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    const info = JSON.parse(rawJson) as Record<string, string>;
    if (typeof info.private_key === "string") {
      info.private_key = info.private_key.replace(/\\n/g, "\n");
    }
    return info;
  }

  const file = process.env.GOOGLE_SERVICE_ACCOUNT_FILE?.trim();
  if (!file) throw new Error("Google service account credentials are not set");
  const abs = path.isAbsolute(file) ? file : path.join(process.cwd(), file);
  return JSON.parse(await readFile(abs, "utf8")) as Record<string, string>;
}

async function sheetsClient() {
  const info = await serviceAccountInfo();
  const auth = new google.auth.GoogleAuth({
    credentials: info,
    scopes: SCOPES,
  });
  return google.sheets({ version: "v4", auth });
}

function cellsToRecords(name: SheetName, values: string[][]): Record<string, string>[] {
  const headers = HEADERS[name];
  if (!values.length) return [];

  const first = values[0].map((c) => String(c).trim());
  const start = first.slice(0, headers.length).join("|") === headers.join("|") ? 1 : 0;
  const rows: Record<string, string>[] = [];

  for (const raw of values.slice(start)) {
    const padded = [...raw.map((c) => String(c ?? "")), ...Array(headers.length).fill("")].slice(
      0,
      headers.length,
    );
    const row: Record<string, string> = {};
    let any = false;
    headers.forEach((h, i) => {
      row[h] = padded[i] ?? "";
      if (row[h].trim()) any = true;
    });
    if (any) rows.push(row);
  }
  return rows;
}

export async function sheetsGetRecords(name: SheetName): Promise<Record<string, string>[]> {
  const sheets = await sheetsClient();
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId: spreadsheetId(),
    range: `${name}!A:Z`,
  });
  return cellsToRecords(name, (result.data.values as string[][]) ?? []);
}

export async function sheetsAppendRow(name: SheetName, row: (string | number)[]) {
  const sheets = await sheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: spreadsheetId(),
    range: `${name}!A:Z`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [row.map((c) => (c == null ? "" : String(c)))],
    },
  });
}

export async function sheetsSaveRecords(name: SheetName, rows: Record<string, unknown>[]) {
  const headers = HEADERS[name];
  const values = [
    [...headers],
    ...rows.map((row) => headers.map((h) => (row[h] == null ? "" : String(row[h])))),
  ];
  const sheets = await sheetsClient();
  const sid = spreadsheetId();
  await sheets.spreadsheets.values.clear({ spreadsheetId: sid, range: `${name}!A:Z` });
  await sheets.spreadsheets.values.update({
    spreadsheetId: sid,
    range: `${name}!A1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });
}
