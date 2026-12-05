import { postgresConnectionString } from "@vercel/postgres";

export type StorageBackend = "postgres" | "filesystem" | "unavailable";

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

export function storageBackend(): StorageBackend {
  if (postgresConfigured()) return "postgres";
  if (!isVercelDeployment()) return "filesystem";
  return "unavailable";
}

export function requireWritableStorage(): void {
  const backend = storageBackend();
  if (backend === "unavailable") {
    throw new StorageUnavailableError(
      "NO_DATABASE",
      "Orders cannot be saved on Vercel without a database. In the Vercel project, open Storage → Postgres (Neon), connect it to this app, and redeploy so POSTGRES_URL is set.",
    );
  }
}

export function wrapStorageError(err: unknown): StorageUnavailableError {
  if (err instanceof StorageUnavailableError) return err;
  const message = err instanceof Error ? err.message : "Database error";
  return new StorageUnavailableError("DB_ERROR", message);
}