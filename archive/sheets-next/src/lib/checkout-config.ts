import type { AdminLocation, AppConfig } from "@/lib/admin-types";
import { DEFAULT_CONFIG } from "@/lib/config-defaults";
import { formatPickupLong } from "@/lib/dates";

export type CheckoutConfig = {
  dates: { iso: string; long: string; shortDay: string; shortDate: string; locationIds: string[] }[];
  locations: AdminLocation[];
};

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Build checkout payload from stored or default app config (no I/O). */
export function checkoutConfigFromAppConfig(app: AppConfig): CheckoutConfig {
  const active = app.locations.filter((l) => l.active);
  const activeIds = new Set(active.map((l) => l.id));
  const today = todayIso();

  const dates = app.openDates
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

export function getDefaultCheckoutConfig(): CheckoutConfig {
  return checkoutConfigFromAppConfig(DEFAULT_CONFIG);
}