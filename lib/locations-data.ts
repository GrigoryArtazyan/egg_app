export const PICKUP_LOCATIONS = [
  {
    id: 'metrotown',
    name: 'Metrotown',
    area: 'Burnaby',
    address: '4700 Kingsway, Burnaby, BC',
    time: '6:00 PM',
    spot: 'Parkade level P2, near the Bonsor Ave entrance.',
    lat: 49.2265,
    lng: -123.0003,
  },
  {
    id: 'dude-chilling',
    name: 'Dude Chilling Park',
    area: 'Vancouver',
    address: '2390 Brunswick St, Vancouver, BC',
    time: '7:00 PM',
    spot: 'By the park sign on Brunswick St.',
    lat: 49.2640209,
    lng: -123.09598,
  },
  {
    id: 'valley-drive',
    name: 'Valley Drive',
    area: 'Vancouver',
    address: '4685 Valley Dr, Vancouver, BC',
    time: '6:00 PM',
    spot: 'Look for the egg cooler at the front of the driveway.',
    lat: 49.2437787,
    lng: -123.1523631,
  },
] as const

export type PickupLocation = (typeof PICKUP_LOCATIONS)[number]
