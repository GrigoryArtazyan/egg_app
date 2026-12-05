import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { sql } from "@vercel/postgres";
import type { AdminLocation, AppConfig, OpenDate } from "@/lib/admin-types";
import { checkoutConfigFromAppConfig, type CheckoutConfig } from "@/lib/checkout-config";
import { DEFAULT_CONFIG } from "@/lib/config-defaults";
import { ensureSchema, hasPostgres } from "@/lib/db";
import { requireWritableStorage, storageBackend, StorageUnavailableError } from "@/lib/storage-backend";

const CONFIG_KEY = "farm_config";
const DATA_PATH = path.join(process.cwd(), "data", "config.json");

function parseStoredValue(value: unknown): Partial<AppConfig> | null {
  if (value == null) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as Partial<AppConfig>;
    } catch {
      return null;
    }
  }
  if (typeof value === "object") return value as Partial<AppConfig>;
  return null;
}

function normalizeConfig(raw: Partial<AppConfig> | null): AppConfig {
  if (!raw?.locations?.length) return structuredClone(DEFAULT_CONFIG);
  const locById = new Map(DEFAULT_CONFIG.locations.map((l) => [l.id, l]));
  const locations: AdminLocation[] = raw.locations.map((l) => {
    const fallback = locById.get(l.id);
    return {
      id: l.id,
      name: l.name ?? fallback?.name ?? "",
      area: l.area ?? fallback?.area ?? "",
      address: l.address ?? fallback?.address ?? "",
      time: l.time ?? fallback?.time ?? "7:00 PM",
      spot: l.spot ?? fallback?.spot ?? "",
      active: l.active ?? true,
      lat: l.lat ?? fallback?.lat ?? 49.25,
      lng: l.lng ?? fallback?.lng ?? -123.1,
    };
  });
  const openDates: OpenDate[] = (raw.openDates ?? DEFAULT_CONFIG.openDates)
    .map((d) => ({ date: d.date, locations: [...d.locations] }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return { locations, openDates };
}

async function upsertAppConfigRow(config: AppConfig) {
  const json = JSON.stringify(config);
  await sql.query(
    `INSERT INTO app_config (key, value, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [CONFIG_KEY, json],
  );
}

async function seedAppConfigRow(initial: AppConfig) {
  const json = JSON.stringify(initial);
  await sql.query(
    `INSERT INTO app_config (key, value) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING`,
    [CONFIG_KEY, json],
  );
}

async function readAppConfigFromPostgres(): Promise<AppConfig | null> {
  await ensureSchema();
  const { rows } = await sql`SELECT value FROM app_config WHERE key = ${CONFIG_KEY} LIMIT 1`;
  const parsed = parseStoredValue(rows[0]?.value);
  if (parsed) return normalizeConfig(parsed);
  return null;
}

export async function getAppConfig(): Promise<AppConfig> {
  const fallback = normalizeConfig(null);

  if (hasPostgres()) {
    try {
      const existing = await readAppConfigFromPostgres();
      if (existing) return existing;
      await seedAppConfigRow(fallback);
      return fallback;
    } catch (err) {
      console.error("[config] Postgres read failed, using defaults:", err);
      return fallback;
    }
  }

  try {
    await mkdir(path.dirname(DATA_PATH), { recursive: true });
    const raw = await readFile(DATA_PATH, "utf8");
    return normalizeConfig(JSON.parse(raw) as AppConfig);
  } catch {
    const initial = fallback;
    try {
      await writeFile(DATA_PATH, JSON.stringify(initial, null, 2), "utf8");
    } catch (writeErr) {
      console.warn("[config] Could not write local config (read-only FS?):", writeErr);
    }
    return initial;
  }
}

export async function saveAppConfig(config: AppConfig): Promise<AppConfig> {
  const normalized = normalizeConfig(config);
  if (hasPostgres()) {
    await ensureSchema();
    await upsertAppConfigRow(normalized);
    return normalized;
  }
  requireWritableStorage();
  if (storageBackend() === "unavailable") {
    throw new StorageUnavailableError(
      "NO_DATABASE",
      "Admin pickup settings cannot be saved on Vercel without Postgres.",
    );
  }
  await mkdir(path.dirname(DATA_PATH), { recursive: true });
  try {
    await writeFile(DATA_PATH, JSON.stringify(normalized, null, 2), "utf8");
  } catch (err) {
    throw new StorageUnavailableError(
      "READ_ONLY_FS",
      err instanceof Error ? err.message : "Could not write config",
    );
  }
  return normalized;
}

export type { CheckoutConfig };

export async function getCheckoutConfig(): Promise<CheckoutConfig> {
  const app = await getAppConfig();
  return checkoutConfigFromAppConfig(app);
}