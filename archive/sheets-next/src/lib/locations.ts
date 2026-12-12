export type PickupLocation = {
  id: string;
  name: string;
  area: string;
  address: string;
  time: string;
  spot: string;
  lat: number;
  lng: number;
};

export const PICKUP_LOCATIONS: PickupLocation[] = [
  {
    id: "science-world",
    name: "Science World",
    area: "Vancouver",
    address: "1455 Quebec St, Vancouver, BC",
    time: "7:00 PM",
    spot: "Look for the egg cooler by the main entrance plaza.",
    lat: 49.2734,
    lng: -123.1038,
  },
  {
    id: "metrotown",
    name: "Metrotown",
    area: "Burnaby",
    address: "4700 Kingsway, Burnaby, BC",
    time: "6:00 PM",
    spot: "Parkade level P2, near the Bonsor Ave entrance.",
    lat: 49.2265,
    lng: -123.0003,
  },
  {
    id: "farm-gate",
    name: "Farm gate",
    area: "Abbotsford",
    address: "3480 Ross Rd, Abbotsford, BC",
    time: "10:00 AM",
    spot: "Self-serve fridge by the red barn. Your name is on the box.",
    lat: 49.0712,
    lng: -122.4318,
  },
];

export const LOCATION_BY_ID = Object.fromEntries(
  PICKUP_LOCATIONS.map((l) => [l.id, l]),
) as Record<string, PickupLocation>;

export function defaultLocationId() {
  return PICKUP_LOCATIONS[0].id;
}

export function mapEmbedUrl(loc: PickupLocation) {
  const { lng, lat } = loc;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.006}%2C${lat - 0.0032}%2C${lng + 0.006}%2C${lat + 0.0032}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export function directionsUrl(loc: PickupLocation) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${loc.name}, ${loc.address}`)}`;
}