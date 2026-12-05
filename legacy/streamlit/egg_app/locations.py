"""Pickup locations (from Magic Patterns shared PickupMap)."""

from __future__ import annotations

from dataclasses import dataclass
from urllib.parse import quote


@dataclass(frozen=True, slots=True)
class PickupLocation:
    id: str
    name: str
    area: str
    address: str
    time: str
    spot: str
    lat: float
    lng: float


PICKUP_LOCATIONS: tuple[PickupLocation, ...] = (
    PickupLocation(
        id="science-world",
        name="Science World",
        area="Vancouver",
        address="1455 Quebec St, Vancouver, BC",
        time="7:00 PM",
        spot="Look for the egg cooler by the main entrance plaza.",
        lat=49.2734,
        lng=-123.1038,
    ),
    PickupLocation(
        id="metrotown",
        name="Metrotown",
        area="Burnaby",
        address="4700 Kingsway, Burnaby, BC",
        time="6:00 PM",
        spot="Parkade level P2, near the Bonsor Ave entrance.",
        lat=49.2265,
        lng=-123.0003,
    ),
    PickupLocation(
        id="farm-gate",
        name="Farm gate",
        area="Abbotsford",
        address="3480 Ross Rd, Abbotsford, BC",
        time="10:00 AM",
        spot="Self-serve fridge by the red barn. Your name is on the box.",
        lat=49.0712,
        lng=-122.4318,
    ),
)

LOCATION_BY_ID = {loc.id: loc for loc in PICKUP_LOCATIONS}


def default_location_id() -> str:
    return PICKUP_LOCATIONS[0].id


def map_embed_url(loc: PickupLocation) -> str:
    lng, lat = loc.lng, loc.lat
    return (
        f"https://www.openstreetmap.org/export/embed.html?"
        f"bbox={lng - 0.006}%2C{lat - 0.0032}%2C{lng + 0.006}%2C{lat + 0.0032}"
        f"&layer=mapnik&marker={lat}%2C{lng}"
    )


def directions_url(loc: PickupLocation) -> str:
    dest = quote(f"{loc.name}, {loc.address}")
    return f"https://www.google.com/maps/dir/?api=1&destination={dest}"