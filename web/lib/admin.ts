import { PICKUP_LOCATIONS } from './components/PickupMap'

export type AdminLocation = {
  id: string
  name: string
  area: string
  address: string
  time: string
  spot: string
  active: boolean
}

/** A day the farm is open for pickups, and which locations run that day. */
export type OpenDate = { date: string; locations: string[] }

export const ADMIN_LOCATIONS: AdminLocation[] = PICKUP_LOCATIONS.map((l) => ({
  id: l.id,
  name: l.name,
  area: l.area,
  address: l.address,
  time: l.time,
  spot: l.spot,
  active: true,
}))

export const OPEN_DATES: OpenDate[] = [
  { date: '2026-12-23', locations: ['valley-drive', 'dude-chilling', 'metrotown'] },
]
