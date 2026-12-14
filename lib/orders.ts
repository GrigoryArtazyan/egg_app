export type OrderStatus = 'upcoming' | 'picked-up' | 'cancelled'

export type PastOrder = {
  id: string
  placed: string
  trays: number
  dozens: number
  pickupDay: string
  pickupDate: string
  locationId: string
  status: OrderStatus
  notes?: string
}

/** Priya's orders, newest first. */
export const ORDERS: PastOrder[] = [
  { id: 'A-1042', placed: 'Dec 2', trays: 1, dozens: 1, pickupDay: 'Wednesday', pickupDate: 'Dec 23', locationId: 'metrotown', status: 'upcoming' },
  { id: 'A-0987', placed: 'May 12', trays: 1, dozens: 0, pickupDay: 'Saturday', pickupDate: 'May 30', locationId: 'dude-chilling', status: 'picked-up' },
  { id: 'A-0931', placed: 'Apr 14', trays: 0, dozens: 2, pickupDay: 'Saturday', pickupDate: 'Apr 25', locationId: 'valley-drive', status: 'cancelled' },
  { id: 'A-0874', placed: 'Mar 10', trays: 2, dozens: 0, pickupDay: 'Saturday', pickupDate: 'Mar 28', locationId: 'metrotown', status: 'picked-up' },
]

export const orderTotal = (o: PastOrder) => (o.trays >= 2 ? 20 : 22) * o.trays + o.dozens * 10
export const orderEggs = (o: PastOrder) => o.trays * 30 + o.dozens * 12
export const orderSummary = (o: PastOrder) =>
  [o.trays && `${o.trays} × tray`, o.dozens && `${o.dozens} × dozen`].filter(Boolean).join(' + ')

export const STATUS_LABEL: Record<OrderStatus, string> = {
  upcoming: 'Ready for pickup',
  'picked-up': 'Picked up',
  cancelled: 'Cancelled',
}
