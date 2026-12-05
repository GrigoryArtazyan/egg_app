import { postgresConnectionString } from "@vercel/postgres";
import { googleSheetsConfigured } from "@/lib/google-sheets-client";

export type StorageBackend = "sheets" | "postgres" | "filesystem" | "unavailable";

export type StorageErrorCode = "NO_DATABASE" | "READ_ONLY_FS" | "DB_ERROR";

export class StorageUnavailableError extends Error {
  readonly code: StorageErrorCode;

  constructor(code: StorageErrorCode, message: string) {
    super(message);
    this.name = "StorageUnavailableError";
    this.code = code;
  }
}

/** True when the app runs on Vercel (serverless, read-only filesystem). */
export function isVercelDeployment() {
  return process.env.VERCEL === "1";
}

/** Same connection string `@vercel/postgres` uses (pool, then direct). */
export function postgresConfigured() {
  return Boolean(postgresConnectionString("pool") ?? postgresConnectionString("direct"));
}

export function usingSheets() {
  return googleSheetsConfigured();
}

/** Sheets (if configured) beats Postgres beats local JSON. */
export function storageBackend(): StorageBackend {
  if (googleSheetsConfigured()) return "sheets";
  if (postgresConfigured()) return "postgres";
  if (!isVercelDeployment()) return "filesystem";
  return "unavailable";
}

export function requireWritableStorage(): void {
  const backend = storageBackend();
  if (backend === "unavailable") {
    throw new StorageUnavailableError(
      "NO_DATABASE",
      "No storage configured on Vercel. Set GOOGLE_SHEETS_SPREADSHEET_ID and GOOGLE_SERVICE_ACCOUNT_JSON (recommended), or connect Postgres (POSTGRES_URL).",
    );
  }
}

export function wrapStorageError(err: unknown): StorageUnavailableError {
  if (err instanceof StorageUnavailableError) return err;
  const message = err instanceof Error ? err.message : "Storage error";
  return new StorageUnavailableError("DB_ERROR", message);
}