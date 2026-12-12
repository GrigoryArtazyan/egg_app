import type { AppConfig } from "@/lib/admin-types";
import { PICKUP_LOCATIONS } from "@/lib/locations";
import { PICKUP_DATES } from "@/lib/dates";

/** Default open dates: each configured day uses all three locations. */
export const DEFAULT_CONFIG: AppConfig = {
  locations: PICKUP_LOCATIONS.map((l) => ({
    id: l.id,
    name: l.name,
    area: l.area,
    address: l.address,
    time: l.time,
    spot: l.spot,
    active: true,
    lat: l.lat,
    lng: l.lng,
  })),
  openDates: PICKUP_DATES.map((date) => ({
    date,
    locations: PICKUP_LOCATIONS.map((l) => l.id),
  })),
};