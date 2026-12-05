import { NextResponse } from "next/server";
import { StorageUnavailableError } from "@/lib/storage-backend";

export function jsonStorageError(err: unknown) {
  if (err instanceof StorageUnavailableError) {
    const status = err.code === "NO_DATABASE" ? 503 : 500;
    return NextResponse.json(
      {
        error: err.message,
        code: err.code,
        hint:
          err.code === "NO_DATABASE"
            ? "Set GOOGLE_SHEETS_SPREADSHEET_ID + GOOGLE_SERVICE_ACCOUNT_JSON in Vercel env, or connect Postgres."
            : undefined,
      },
      { status },
    );
  }
  console.error("[storage]", err);
  return NextResponse.json({ error: "Storage operation failed" }, { status: 500 });
}