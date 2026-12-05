"""Customer order list helpers."""

from __future__ import annotations

from datetime import date, datetime


STATUS_LABEL = {
    "pending": "Ready for pickup",
    "confirmed": "Ready for pickup",
    "picked_up": "Picked up",
    "cancelled": "Cancelled",
}


def parse_pickup_date(raw: str) -> date | None:
    if not raw:
        return None
    for fmt in ("%A, %B %-d, %Y", "%A, %B %d, %Y"):
        try:
            return datetime.strptime(str(raw).strip(), fmt).date()
        except ValueError:
            continue
    return None


def is_upcoming(order: dict, today: date | None = None) -> bool:
    today = today or date.today()
    status = str(order.get("status", "pending"))
    if status in ("cancelled", "picked_up"):
        return False
    pickup = parse_pickup_date(str(order.get("pickup_date", "")))
    if pickup is None:
        return status in ("pending", "confirmed")
    return pickup >= today


def display_status(order: dict) -> str:
    status = str(order.get("status", "pending"))
    if is_upcoming(order):
        return STATUS_LABEL.get(status, STATUS_LABEL["pending"])
    if status == "cancelled":
        return STATUS_LABEL["cancelled"]
    return STATUS_LABEL.get("picked_up", "Picked up")


def format_placed(created_at: str) -> str:
    if not created_at:
        return ""
    try:
        dt = datetime.fromisoformat(created_at)
        return dt.strftime("%b %-d").replace(" 0", " ")
    except ValueError:
        return created_at[:10]