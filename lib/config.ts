import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import type { AdminLocation, OpenDate } from '@/lib/admin'
import { ADMIN_LOCATIONS, OPEN_DATES } from '@/lib/admin'
import { PICKUP_LOCATIONS } from '@/lib/locations-data'
import { APP_CONFIG_HEADERS, googleSheetsConfigured, sheetsGetRecords, sheetsSaveRecords } from '@/lib/google-sheets-client'

export type AppConfig = {
  locations: (AdminLocation & { lat?: number; lng?: number })[]
  openDates: OpenDate[]
}

const CONFIG_KEY = 'farm_config'
const CONFIG_SHEET_TAB = 'app_config'
const DATA_PATH = path.join(process.cwd(), 'data', 'config.json')

const locMeta = new Map<string, (typeof PICKUP_LOCATIONS)[number]>(
  PICKUP_LOCATIONS.map((l) => [l.id, l]),
)

export const DEFAULT_CONFIG: AppConfig = {
  locations: ADMIN_LOCATIONS.map((l) => ({
    ...l,
    lat: locMeta.get(l.id)?.lat,
    lng: locMeta.get(l.id)?.lng,
  })),
  openDates: OPEN_DATES,
}

/** Old demo spots that should never appear once the Dec 23 pickup set is live. */
const OBSOLETE_LOCATION_IDS = new Set(['farm-gate', 'science-world'])

function hasObsoleteLocations(locations: { id: string }[]) {
  return locations.some((l) => OBSOLETE_LOCATION_IDS.has(l.id))
}

function needsPickupTimeRefresh(locations: { id: string; time?: string }[]) {
  return locations.some((l) => {
    const fallback = locMeta.get(l.id)
    return Boolean(fallback && l.time !== fallback.time)
  })
}

function normalizeConfig(raw: Partial<AppConfig> | null): AppConfig {
  if (!raw?.locations?.length || hasObsoleteLocations(raw.locations)) {
    return structuredClone(DEFAULT_CONFIG)
  }
  const locations = raw.locations.map((l) => {
    const fallback = locMeta.get(l.id)
    return {
      id: l.id,
      name: l.name ?? fallback?.name ?? '',
      area: l.area ?? fallback?.area ?? '',
      address: l.address ?? fallback?.address ?? '',
      // Known stops take their window from code so traffic ranges stay in sync.
      time: fallback?.time ?? l.time ?? '~6–7 PM',
      spot: l.spot ?? fallback?.spot ?? '',
      active: l.active ?? true,
      lat: l.lat ?? fallback?.lat,
      lng: l.lng ?? fallback?.lng,
    }
  })
  const openDates = (raw.openDates ?? DEFAULT_CONFIG.openDates)
    .map((d) => ({ date: d.date, locations: [...d.locations] }))
    .sort((a, b) => a.date.localeCompare(b.date))
  return { locations, openDates }
}

function parseStored(value: unknown): Partial<AppConfig> | null {
  if (value == null) return null
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as Partial<AppConfig>
    } catch {
      return null
    }
  }
  if (typeof value === 'object') return value as Partial<AppConfig>
  return null
}

async function saveSheets(config: AppConfig) {
  const rows = await sheetsGetRecords(CONFIG_SHEET_TAB, APP_CONFIG_HEADERS)
  const others = rows.filter((r) => r.key !== CONFIG_KEY)
  await sheetsSaveRecords(CONFIG_SHEET_TAB, APP_CONFIG_HEADERS, [
    ...others,
    { key: CONFIG_KEY, value: JSON.stringify(config) },
  ])
}

export async function getAppConfig(): Promise<AppConfig> {
  const fallback = normalizeConfig(null)
  if (googleSheetsConfigured()) {
    try {
      const rows = await sheetsGetRecords(CONFIG_SHEET_TAB, APP_CONFIG_HEADERS)
      const row = rows.find((r) => r.key === CONFIG_KEY)
      const parsed = row?.value ? parseStored(row.value) : null
      const existing = normalizeConfig(parsed)
      // Persist when missing, migrating old spots, or refreshing pickup windows.
      if (
        !parsed?.locations?.length ||
        hasObsoleteLocations(parsed.locations) ||
        needsPickupTimeRefresh(parsed.locations)
      ) {
        await saveSheets(existing)
      }
      return existing
    } catch (err) {
      console.error('[config] Sheets read failed, using defaults:', err)
      return fallback
    }
  }
  try {
    await mkdir(path.dirname(DATA_PATH), { recursive: true })
    const raw = await readFile(DATA_PATH, 'utf8')
    const parsed = JSON.parse(raw) as AppConfig
    const normalized = normalizeConfig(parsed)
    if (
      hasObsoleteLocations(parsed.locations ?? []) ||
      needsPickupTimeRefresh(parsed.locations ?? [])
    ) {
      await writeFile(DATA_PATH, JSON.stringify(normalized, null, 2), 'utf8')
    }
    return normalized
  } catch {
    try {
      await mkdir(path.dirname(DATA_PATH), { recursive: true })
      await writeFile(DATA_PATH, JSON.stringify(fallback, null, 2), 'utf8')
    } catch {
      /* read-only FS */
    }
    return fallback
  }
}

export async function saveAppConfig(config: AppConfig): Promise<AppConfig> {
  const normalized = normalizeConfig(config)
  if (googleSheetsConfigured()) {
    await saveSheets(normalized)
    return normalized
  }
  await mkdir(path.dirname(DATA_PATH), { recursive: true })
  await writeFile(DATA_PATH, JSON.stringify(normalized, null, 2), 'utf8')
  return normalized
}

/** Customer-facing pickup options derived from admin config. */
export function checkoutFromConfig(config: AppConfig) {
  const today = new Date().toISOString().slice(0, 10)
  const active = new Set(config.locations.filter((l) => l.active).map((l) => l.id))
  const locations = config.locations.filter((l) => l.active)
  const dates = config.openDates
    .filter((d) => d.date >= today && d.locations.some((id) => active.has(id)))
    .map((d) => {
      const dt = new Date(`${d.date}T12:00:00`)
      return {
        id: d.date,
        iso: d.date,
        day: dt.toLocaleDateString('en-US', { weekday: 'long' }),
        date: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        locationIds: d.locations.filter((id) => active.has(id)),
      }
    })
  return { locations, dates }
}
