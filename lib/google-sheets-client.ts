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
  "salmon",
  "total_eggs",
  "total_price",
  "pickup_date",
  "pickup_location",
  "created_at",
  "status",
  "notes",
] as const;

export const APP_CONFIG_HEADERS = ["key", "value"] as const;

type ServiceAccount = {
  client_email: string;
  private_key: string;
};

let sheetsApi: ReturnType<typeof google.sheets> | null = null;

export function spreadsheetId(): string | null {
  const id = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  if (!id || id.includes("PASTE_YOUR")) return null;
  return id;
}

async function loadServiceAccount(): Promise<ServiceAccount> {
  const inline = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (inline) {
    const parsed = JSON.parse(inline) as ServiceAccount;
    if (parsed.private_key?.includes("\\n")) {
      parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    }
    return parsed;
  }
  const file = process.env.GOOGLE_SERVICE_ACCOUNT_FILE?.trim();
  if (file) {
    const p = path.isAbsolute(file) ? file : path.join(process.cwd(), file);
    const parsed = JSON.parse(await readFile(p, "utf8")) as ServiceAccount;
    return parsed;
  }
  throw new Error("Set GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_FILE");
}

export function googleSheetsConfigured(): boolean {
  if (!spreadsheetId()) return false;
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim() || process.env.GOOGLE_SERVICE_ACCOUNT_FILE?.trim(),
  );
}

async function getSheets() {
  if (!sheetsApi) {
    const creds = await loadServiceAccount();
    const auth = new google.auth.JWT({
      email: creds.client_email,
      key: creds.private_key,
      scopes: SCOPES,
    });
    sheetsApi = google.sheets({ version: "v4", auth });
  }
  return sheetsApi;
}

const ensuredTabs = new Set<string>();

/** Create a missing worksheet and write its header row. */
async function ensureSheetTab(tab: string, headers: readonly string[]) {
  if (ensuredTabs.has(tab)) return;
  const sid = spreadsheetId();
  if (!sid) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not set");

  const sheets = await getSheets();
  const meta = await sheets.spreadsheets.get({
    spreadsheetId: sid,
    fields: "sheets.properties.title",
  });
  const titles = new Set((meta.data.sheets ?? []).map((s) => s.properties?.title).filter(Boolean));
  if (!titles.has(tab)) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: sid,
      requestBody: {
        requests: [{ addSheet: { properties: { title: tab } } }],
      },
    });
    await sheets.spreadsheets.values.update({
      spreadsheetId: sid,
      range: `${tab}!A1`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [[...headers]] },
    });
  }
  ensuredTabs.add(tab);
}

function rowToRecord(
  headers: readonly string[],
  row: string[],
  columnIndex?: Map<string, number>,
): Record<string, string> {
  const out: Record<string, string> = {};
  headers.forEach((h, i) => {
    const idx = columnIndex?.get(h) ?? i;
    out[h] = (row[idx] ?? "").trim();
  });
  return out;
}

/** Make sure row 1 lists every expected header (adds new columns like notes). */
async function ensureHeaderRow(tab: string, headers: readonly string[]) {
  const sid = spreadsheetId();
  if (!sid) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not set");
  const sheets = await getSheets();
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId: sid,
    range: `${tab}!1:1`,
  });
  const head = ((result.data.values?.[0] ?? []) as string[]).map((c) => String(c).trim());
  const missing = headers.filter((h) => !head.includes(h));
  if (!missing.length && headers.every((h, i) => head[i] === h)) return;
  await sheets.spreadsheets.values.update({
    spreadsheetId: sid,
    range: `${tab}!A1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [[...headers]] },
  });
}

/** Read all data rows from a tab (header row required). */
export async function sheetsGetRecords(
  tab: string,
  headers: readonly string[],
): Promise<Record<string, string>[]> {
  const sid = spreadsheetId();
  if (!sid) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not set");

  await ensureSheetTab(tab, headers);
  await ensureHeaderRow(tab, headers);
  const sheets = await getSheets();
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId: sid,
    range: `${tab}!A:Z`,
  });
  const values = (result.data.values ?? []) as string[][];
  if (!values.length) return [];

  const head = values[0].map((c) => String(c).trim());
  const looksLikeHeader = headers.some((h) => head.includes(h));
  const start = looksLikeHeader ? 1 : 0;
  const columnIndex = new Map(head.map((h, i) => [h, i]));
  const rows: Record<string, string>[] = [];
  for (const raw of values.slice(start)) {
    const record = rowToRecord(
      headers,
      raw.map((c) => String(c)),
      looksLikeHeader ? columnIndex : undefined,
    );
    if (headers.some((h) => record[h])) rows.push(record);
  }
  return rows;
}

/** Append one row (values in header order). */
export async function sheetsAppendRow(tab: string, headers: readonly string[], row: string[]) {
  const sid = spreadsheetId();
  if (!sid) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not set");

  await ensureSheetTab(tab, headers);
  await ensureHeaderRow(tab, headers);
  const sheets = await getSheets();
  await sheets.spreadsheets.values.append({
    spreadsheetId: sid,
    range: `${tab}!A:Z`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });
}

/** Replace entire tab (header + rows). */
export async function sheetsSaveRecords(
  tab: string,
  headers: readonly string[],
  records: Record<string, string>[],
) {
  const sid = spreadsheetId();
  if (!sid) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not set");

  await ensureSheetTab(tab, headers);
  const values = [
    [...headers],
    ...records.map((r) => headers.map((h) => r[h] ?? "")),
  ];
  const sheets = await getSheets();
  await sheets.spreadsheets.values.clear({ spreadsheetId: sid, range: `${tab}!A:Z` });
  await sheets.spreadsheets.values.update({
    spreadsheetId: sid,
    range: `${tab}!A1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });
}