"""Product catalog (matches Magic Patterns Compare & Order prototype)."""

from __future__ import annotations

from dataclasses import dataclass

from egg_app import EGGS_PER_DOZEN, EGGS_PER_TRAY, PRICE_DOZEN, PRICE_TRAY


@dataclass(frozen=True, slots=True)
class Pack:
    id: str
    name: str
    count: int
    price: int
    note: str


PACKS: tuple[Pack, ...] = (
    Pack("tray", "Tray", EGGS_PER_TRAY, PRICE_TRAY, "Best value for families & bakers"),
    Pack("dozen", "Dozen", EGGS_PER_DOZEN, PRICE_DOZEN, "Classic carton for the week"),
)

PACK_BY_ID = {p.id: p for p in PACKS}


def per_egg_cents(pack: Pack) -> str:
    cents = round(pack.price / pack.count * 100)
    return f"{cents}¢"


def cart_totals(trays: int, dozens: int) -> tuple[int, int]:
    total_eggs = trays * EGGS_PER_TRAY + dozens * EGGS_PER_DOZEN
    total_price = trays * PRICE_TRAY + dozens * PRICE_DOZEN
    return total_eggs, total_price


def order_summary(trays: int, dozens: int) -> str:
    parts: list[str] = []
    if trays:
        parts.append(f"{trays} × tray")
    if dozens:
        parts.append(f"{dozens} × dozen")
    return " + ".join(parts) if parts else "—"