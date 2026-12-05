"""Data layer: Google Sheets when configured, otherwise local CSV.

Phone number is the dedupe key for customers.

Sheets setup (optional): put spreadsheet_id + credentials_file under
[google_sheets] in .streamlit/secrets.toml (under legacy/streamlit/).
Tab names must be `customers` and `orders` with the same headers as the CSV files.
"""

from __future__ import annotations

import csv
import re
import uuid
from datetime import datetime
from pathlib import Path

import streamlit as st

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"

CUSTOMERS_HEADERS = ["phone", "name", "first_seen"]
ORDERS_HEADERS = [
    "order_id",
    "phone",
    "name",
    "trays",
    "dozens",
    "total_eggs",
    "total_price",
    "pickup_date",
    "pickup_location",
    "created_at",
    "status",
]
_FILES = {
    "customers": CUSTOMERS_HEADERS,
    "orders": ORDERS_HEADERS,
}
_SHEETS_SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]


def normalize_phone(raw: str, default_country: str = "1") -> str | None:
    """Normalize a phone number to a simple E.164-ish form (+<digits>).

    Returns None if it doesn't look like a valid number.
    """
    if not raw:
        return None
    digits = re.sub(r"[^\d+]", "", raw.strip())
    if digits.startswith("+"):
        digits = "+" + re.sub(r"\D", "", digits[1:])
        return digits if len(digits) >= 11 else None
    digits = re.sub(r"\D", "", digits)
    if len(digits) == 10:
        return f"+{default_country}{digits}"
    if len(digits) == 11 and digits.startswith(default_country):
        return f"+{digits}"
    return None


# ---------------------------------------------------------------------------
# Backend selection
# ---------------------------------------------------------------------------


def _sheets_config() -> dict | None:
    """Return google_sheets secrets if usable, else None."""
    try:
        gs = st.secrets.get("google_sheets")
    except Exception:  # noqa: BLE001 — secrets missing outside Streamlit
        return None
    if not gs:
        return None
    sid = str(gs.get("spreadsheet_id") or "").strip()
    if not sid or "PASTE_YOUR" in sid or "/" in sid or "http" in sid.lower():
        return None
    if not (gs.get("credentials_file") or gs.get("credentials")):
        return None
    return gs


def using_sheets() -> bool:
    return _sheets_config() is not None


@st.cache_resource(show_spinner=False)
def _sheets_service():
    from google.oauth2.service_account import Credentials
    from googleapiclient.discovery import build

    gs = _sheets_config()
    if gs is None:
        raise RuntimeError("Google Sheets is not configured in secrets.toml")

    if gs.get("credentials"):
        creds = Credentials.from_service_account_info(
            dict(gs["credentials"]), scopes=_SHEETS_SCOPES
        )
    else:
        path = Path(str(gs["credentials_file"]))
        if not path.is_absolute():
            path = ROOT / path
        creds = Credentials.from_service_account_file(
            str(path), scopes=_SHEETS_SCOPES
        )

    return build("sheets", "v4", credentials=creds, cache_discovery=False)


def _spreadsheet_id() -> str:
    gs = _sheets_config()
    if gs is None:
        raise RuntimeError("Google Sheets is not configured")
    return str(gs["spreadsheet_id"]).strip()


# ---------------------------------------------------------------------------
# CSV helpers (fallback)
# ---------------------------------------------------------------------------


def _path(name: str) -> Path:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    path = DATA_DIR / f"{name}.csv"
    if not path.exists():
        with path.open("w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerow(_FILES[name])
    return path


def _csv_append_row(name: str, row: list) -> None:
    with _path(name).open("a", newline="", encoding="utf-8") as f:
        csv.writer(f).writerow(row)


def _csv_save_records(name: str, rows: list[dict]) -> None:
    headers = _FILES[name]
    with _path(name).open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=headers, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow({h: row.get(h, "") for h in headers})


def _csv_get_records(name: str) -> list[dict]:
    with _path(name).open("r", newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


# ---------------------------------------------------------------------------
# Sheets helpers
# ---------------------------------------------------------------------------


def _sheets_get_records(name: str) -> list[dict]:
    headers = _FILES[name]
    result = (
        _sheets_service()
        .spreadsheets()
        .values()
        .get(spreadsheetId=_spreadsheet_id(), range=f"{name}!A:Z")
        .execute()
    )
    values = result.get("values") or []
    if not values:
        return []

    # Skip header row if it matches; otherwise treat row 1 as data.
    start = 1 if values and [str(c).strip() for c in values[0][: len(headers)]] == headers else 0
    rows: list[dict] = []
    for raw in values[start:]:
        padded = list(raw) + [""] * (len(headers) - len(raw))
        row = {h: padded[i] for i, h in enumerate(headers)}
        if any(str(v).strip() for v in row.values()):
            rows.append(row)
    return rows


def _sheets_append_row(name: str, row: list) -> None:
    (
        _sheets_service()
        .spreadsheets()
        .values()
        .append(
            spreadsheetId=_spreadsheet_id(),
            range=f"{name}!A:Z",
            valueInputOption="USER_ENTERED",
            insertDataOption="INSERT_ROWS",
            body={"values": [[str(c) if c is not None else "" for c in row]]},
        )
        .execute()
    )


def _sheets_save_records(name: str, rows: list[dict]) -> None:
    headers = _FILES[name]
    values = [headers] + [
        [str(row.get(h, "") if row.get(h) is not None else "") for h in headers]
        for row in rows
    ]
    sid = _spreadsheet_id()
    svc = _sheets_service().spreadsheets().values()
    svc.clear(spreadsheetId=sid, range=f"{name}!A:Z").execute()
    svc.update(
        spreadsheetId=sid,
        range=f"{name}!A1",
        valueInputOption="USER_ENTERED",
        body={"values": values},
    ).execute()


# ---------------------------------------------------------------------------
# Public API (same for Sheets and CSV)
# ---------------------------------------------------------------------------


def save_records(name: str, rows: list[dict]) -> None:
    """Overwrite all rows (header order preserved)."""
    if name not in _FILES:
        raise ValueError(f"Unknown table: {name}")
    if using_sheets():
        _sheets_save_records(name, rows)
    else:
        _csv_save_records(name, rows)
    _clear_cache()


@st.cache_data(ttl=30, show_spinner=False)
def get_records(name: str) -> list[dict]:
    """Return all rows as a list of dicts (header-keyed)."""
    if name not in _FILES:
        raise ValueError(f"Unknown table: {name}")
    if using_sheets():
        return _sheets_get_records(name)
    return _csv_get_records(name)


def _clear_cache() -> None:
    get_records.clear()


def _append_row(name: str, row: list) -> None:
    if using_sheets():
        _sheets_append_row(name, row)
    else:
        _csv_append_row(name, row)


def get_customer(phone: str) -> dict | None:
    for row in get_records("customers"):
        if str(row.get("phone")) == phone:
            return row
    return None


def upsert_customer(phone: str, name: str) -> None:
    """Insert the customer if new (dedupe on phone)."""
    if get_customer(phone):
        return
    _append_row(
        "customers", [phone, name, datetime.now().isoformat(timespec="seconds")]
    )
    _clear_cache()


def order_count(phone: str) -> int:
    return sum(1 for row in get_records("orders") if str(row.get("phone")) == phone)


def add_order(
    *,
    phone: str,
    name: str,
    trays: int,
    dozens: int,
    total_eggs: int,
    total_price: int,
    pickup_date: str,
    pickup_location: str = "",
) -> str:
    """Append an order row and return its order_id."""
    order_id = uuid.uuid4().hex[:8].upper()
    _append_row(
        "orders",
        [
            order_id,
            phone,
            name,
            trays,
            dozens,
            total_eggs,
            total_price,
            pickup_date,
            pickup_location,
            datetime.now().isoformat(timespec="seconds"),
            "pending",
        ],
    )
    _clear_cache()
    return order_id


def orders_for_phone(phone: str) -> list[dict]:
    rows = [r for r in get_records("orders") if str(r.get("phone")) == phone]
    rows.sort(key=lambda r: str(r.get("created_at", "")), reverse=True)
    return rows


def get_order(order_id: str) -> dict | None:
    for row in get_records("orders"):
        if str(row.get("order_id")) == order_id:
            return row
    return None


def update_order_status(order_id: str, status: str) -> bool:
    rows = get_records("orders")
    found = False
    for row in rows:
        if str(row.get("order_id")) == order_id:
            row["status"] = status
            found = True
    if found:
        save_records("orders", rows)
    return found
