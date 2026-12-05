import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { sql } from "@vercel/postgres";
import type { AdminLocation, AppConfig, OpenDate } from "@/lib/admin-types";
import { DEFAULT_CONFIG } from "@/lib/config-defaults";
import { ensureSchema, hasPostgres } from "@/lib/db";
import { formatPickupLong } from "@/lib/dates";

const CONFIG_KEY = "farm_config";
const DATA_PATH = path.join(process.cwd(), "data", "config.json");

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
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

export async function getAppConfig(): Promise<AppConfig> {
  if (hasPostgres()) {
    await ensureSchema();
    const { rows } = await sql`SELECT value FROM app_config WHERE key = ${CONFIG_KEY} LIMIT 1`;
    if (rows[0]?.value) {
      return normalizeConfig(rows[0].value as Partial<AppConfig>);
    }
    const initial = normalizeConfig(null);
    await sql`
      INSERT INTO app_config (key, value) VALUES (${CONFIG_KEY}, ${JSON.stringify(initial)}::jsonb)
      ON CONFLICT (key) DO NOTHING
    `;
    return initial;
  }
  try {
    await mkdir(path.dirname(DATA_PATH), { recursive: true });
    const raw = await readFile(DATA_PATH, "utf8");
    return normalizeConfig(JSON.parse(raw) as AppConfig);
  } catch {
    const initial = normalizeConfig(null);
    await writeFile(DATA_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

export async function saveAppConfig(config: AppConfig): Promise<AppConfig> {
  const normalized = normalizeConfig(config);
  if (hasPostgres()) {
    await ensureSchema();
    await sql`
      INSERT INTO app_config (key, value, updated_at)
      VALUES (${CONFIG_KEY}, ${JSON.stringify(normalized)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
    return normalized;
  }
  await mkdir(path.dirname(DATA_PATH), { recursive: true });
  await writeFile(DATA_PATH, JSON.stringify(normalized, null, 2), "utf8");
  return normalized;
}

export type CheckoutConfig = {
  /** ISO dates available at checkout */
  dates: { iso: string; long: string; shortDay: string; shortDate: string; locationIds: string[] }[];
  locations: AdminLocation[];
};

export async function getCheckoutConfig(): Promise<CheckoutConfig> {
  const { openDates, locations } = await getAppConfig();
  const active = locations.filter((l) => l.active);
  const activeIds = new Set(active.map((l) => l.id));
  const today = todayIso();

  const dates = openDates
    .filter((d) => d.date >= today && d.locations.some((id) => activeIds.has(id)))
    .map((d) => {
      const parsed = new Date(`${d.date}T12:00:00`);
      const shortDay = parsed.toLocaleDateString("en-CA", {
        weekday: "long",
        timeZone: "America/Vancouver",
      });
      const shortDate = parsed.toLocaleDateString("en-CA", {
        month: "short",
        day: "numeric",
        timeZone: "America/Vancouver",
      });
      return {
        iso: d.date,
        long: formatPickupLong(parsed),
        shortDay,
        shortDate,
        locationIds: d.locations.filter((id) => activeIds.has(id)),
      };
    });

  return { dates, locations: active };
}