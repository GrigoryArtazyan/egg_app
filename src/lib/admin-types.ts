export type AdminLocation = {
  id: string;
  name: string;
  area: string;
  address: string;
  time: string;
  spot: string;
  active: boolean;
  lat: number;
  lng: number;
};

/** A day open for pickups and which location ids run that day. */
export type OpenDate = { date: string; locations: string[] };

export type AppConfig = {
  openDates: OpenDate[];
  locations: AdminLocation[];
};