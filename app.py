"""Farm Fresh Egg App — customer pre-order flow (Magic Patterns design)."""

from __future__ import annotations

from datetime import date
from pathlib import Path

import streamlit as st

from egg_app import EGGS_PER_DOZEN, EGGS_PER_TRAY, PRICE_DOZEN, PRICE_TRAY, order_totals
from egg_app import catalog, dates, locations, orders_ui, storage, styles

ROOT = Path(__file__).parent
PACK_IMG = {
    "tray": ROOT / "img" / "tray_eggs_image.png",
    "dozen": ROOT / "img" / "eggs_the_best_720.png",
}

SCREENS = ("shop", "checkout", "confirmed", "history", "detail", "history_lookup")


def _init_state() -> None:
    defaults = {
        "screen": "shop",
        "qty_tray": 0,
        "qty_dozen": 0,
        "checkout_date": None,
        "checkout_location": locations.default_location_id(),
        "customer_phone": "",
        "customer_name": "",
        "detail_order_id": "",
        "cancel_confirm": False,
    }
    for key, val in defaults.items():
        st.session_state.setdefault(key, val)


def _fmt_date(d: date) -> str:
    return d.strftime("%A, %B %-d, %Y")


def _fmt_short(d: date) -> tuple[str, str]:
    return d.strftime("%A"), d.strftime("%b %-d").replace(" 0", " ")


def _qty() -> tuple[int, int]:
    return int(st.session_state["qty_tray"]), int(st.session_state["qty_dozen"])


def _set_qty(tray: int, dozen: int) -> None:
    st.session_state["qty_tray"] = max(0, min(9, tray))
    st.session_state["qty_dozen"] = max(0, min(9, dozen))


def _go(screen: str) -> None:
    st.session_state["screen"] = screen
    st.rerun()


def _header_row() -> None:
    styles.header()
    _, hdr_btn = st.columns([4, 1])
    with hdr_btn:
        with st.container(key="orders_hdr"):
            if st.button("📋 Orders", use_container_width=True):
                phone = st.session_state.get("customer_phone", "")
                if phone:
                    _go("history")
                else:
                    _go("history_lookup")


def _render_shop() -> None:
    trays, dozens = _qty()
    eggs, total = catalog.cart_totals(trays, dozens)

    styles.hero("Pre-order fresh eggs")

    cols = st.columns(2)
    for col, pack in zip(cols, catalog.PACKS):
        qty = trays if pack.id == "tray" else dozens
        with col:
            st.markdown(
                styles.pack_card_html(
                    title=pack.name,
                    note=pack.note,
                    count=pack.count,
                    price=pack.price,
                    per_egg=catalog.per_egg_cents(pack),
                    best=pack.id == "tray",
                    qty=qty,
                ),
                unsafe_allow_html=True,
            )
            img_path = PACK_IMG.get(pack.id)
            if img_path and img_path.exists():
                st.image(str(img_path), use_container_width=True)
            if qty == 0:
                with st.container(key="add_pack"):
                    if st.button(
                        f"Add {pack.name.lower()} · ${pack.price}",
                        key=f"add_{pack.id}",
                        use_container_width=True,
                    ):
                        if pack.id == "tray":
                            _set_qty(trays + 1, dozens)
                        else:
                            _set_qty(trays, dozens + 1)
                        st.rerun()
            else:
                st.markdown("**In your order**")
                s1, s2, s3 = st.columns([1, 1, 1])
                with s1:
                    with st.container(key="stepper"):
                        if st.button("−", key=f"minus_{pack.id}", use_container_width=True):
                            if pack.id == "tray":
                                _set_qty(trays - 1, dozens)
                            else:
                                _set_qty(trays, dozens - 1)
                            st.rerun()
                with s2:
                    st.markdown(
                        f'<p class="egg-display" style="text-align:center;font-size:1.4rem;margin:0.5rem 0">{qty}</p>',
                        unsafe_allow_html=True,
                    )
                with s3:
                    with st.container(key="stepper"):
                        if st.button("+", key=f"plus_{pack.id}", use_container_width=True):
                            if pack.id == "tray":
                                _set_qty(trays + 1, dozens)
                            else:
                                _set_qty(trays, dozens + 1)
                            st.rerun()

    st.markdown('<div class="egg-sticky-bar-anchor"></div>', unsafe_allow_html=True)
    with st.container():
        c_left, c_right = st.columns([3, 2])
        sub = f"{eggs} eggs · choose pickup next" if total else "Nothing added yet"
        with c_left:
            st.markdown(
                f'<p class="egg-sticky-sub">{styles.esc(sub)}</p>'
                f'<p class="egg-sticky-total">${total}</p>',
                unsafe_allow_html=True,
            )
        with c_right:
            with st.container(key="primary_cta"):
                if st.button("🧺 Pre-order", use_container_width=True, disabled=total == 0, key="go_checkout"):
                    if total > 0:
                        pickup_opts = dates.upcoming_pickup_dates()
                        if pickup_opts and st.session_state["checkout_date"] is None:
                            st.session_state["checkout_date"] = pickup_opts[0]
                        _go("checkout")


def _render_checkout() -> None:
    trays, dozens = _qty()
    eggs, total = catalog.cart_totals(trays, dozens)
    if total == 0:
        _go("shop")

    pickup_opts = dates.upcoming_pickup_dates()
    if not pickup_opts:
        st.warning("No pickup dates are available right now — please check back soon!")
        if st.button("← Back to shop"):
            _go("shop")
        return

    if st.session_state["checkout_date"] is None:
        st.session_state["checkout_date"] = pickup_opts[0]

    if st.button("← Edit order"):
        _go("shop")

    styles.hero("Almost done")
    st.markdown(
        '<p class="egg-muted">Tell us who\'s picking up. You pay when you collect.</p>',
        unsafe_allow_html=True,
    )

    lines = []
    if trays:
        lines.append(f"**{trays} × Tray** ({trays * EGGS_PER_TRAY} eggs) — ${trays * PRICE_TRAY}")
    if dozens:
        lines.append(f"**{dozens} × Dozen** ({dozens * EGGS_PER_DOZEN} eggs) — ${dozens * PRICE_DOZEN}")
    st.markdown(
        '<div class="egg-card"><p class="egg-muted" style="margin:0 0 0.35rem">Your order</p>'
        + "<br>".join(lines)
        + "</div>",
        unsafe_allow_html=True,
    )

    styles.section("Pickup date")
    sel_date: date = st.session_state["checkout_date"]
    d_cols = st.columns(min(4, len(pickup_opts)))
    for i, d in enumerate(pickup_opts[:4]):
        day, short = _fmt_short(d)
        selected = d == sel_date
        with d_cols[i]:
            key = "date_pick_sel" if selected else "date_pick"
            with st.container(key=key):
                if st.button(f"{day}\n{short}", key=f"date_{d.isoformat()}", use_container_width=True):
                    st.session_state["checkout_date"] = d
                    st.rerun()

    loc_id = st.session_state["checkout_location"]
    loc = locations.LOCATION_BY_ID.get(loc_id, locations.PICKUP_LOCATIONS[0])
    st.caption(f"{loc.name} pickups at {loc.time}")

    styles.section("Pickup location")
    for place in locations.PICKUP_LOCATIONS:
        selected = place.id == loc_id
        key = "loc_pick_sel" if selected else "loc_pick"
        with st.container(key=key):
            if st.button(
                f"**{place.name}** · {place.area}\n{place.time}",
                key=f"loc_{place.id}",
                use_container_width=True,
            ):
                st.session_state["checkout_location"] = place.id
                st.rerun()

    pickup_str = _fmt_date(sel_date)
    when = f"{pickup_str} · {loc.time}"
    styles.map_block(loc.name, loc.address, when, loc.spot, locations.map_embed_url(loc), locations.directions_url(loc))

    styles.section("Your details")
    with st.form("checkout_form"):
        name = st.text_input("Name", value=st.session_state.get("customer_name", ""))
        phone = st.text_input(
            "Mobile",
            value=st.session_state.get("customer_phone", ""),
            placeholder="(604) 555-0142",
            help="We text you when your eggs are ready",
        )
        submitted = st.form_submit_button("Confirm order", type="primary")

    day_short = _fmt_short(sel_date)[1]
    st.markdown('<div class="egg-sticky-bar-anchor"></div>', unsafe_allow_html=True)
    with st.container():
        c_left, c_right = st.columns([3, 2])
        with c_left:
            st.markdown(
                f'<p class="egg-sticky-sub">{eggs} eggs · {styles.esc(day_short)}</p>'
                f'<p class="egg-sticky-total">${total}</p>',
                unsafe_allow_html=True,
            )
        with c_right:
            submitted_bottom = False
            with st.container(key="primary_cta"):
                submitted_bottom = st.button("Confirm order", use_container_width=True, key="confirm_bottom")

    if submitted or submitted_bottom:
        norm_phone = storage.normalize_phone(phone)
        errors = []
        if not name.strip():
            errors.append("Please enter your name.")
        if not norm_phone:
            errors.append("Add a mobile number so we can reach you on pickup day.")
        for e in errors:
            st.error(e)
        if errors:
            return

        total_eggs, total_price = order_totals(trays, dozens)
        try:
            storage.upsert_customer(norm_phone, name.strip())
            order_id = storage.add_order(
                phone=norm_phone,
                name=name.strip(),
                trays=trays,
                dozens=dozens,
                total_eggs=total_eggs,
                total_price=total_price,
                pickup_date=pickup_str,
                pickup_location=loc.id,
            )
        except Exception as exc:  # noqa: BLE001
            st.error("Sorry, we couldn't save your order. Please try again in a moment.")
            st.caption(f"Details: {exc}")
            return

        st.session_state["customer_phone"] = norm_phone
        st.session_state["customer_name"] = name.strip()
        st.session_state["last_order"] = {
            "order_id": order_id,
            "name": name.strip(),
            "phone": norm_phone,
            "summary": catalog.order_summary(trays, dozens),
            "total_eggs": total_eggs,
            "total_price": total_price,
            "pickup_date": pickup_str,
            "pickup_location": loc.id,
            "location_name": loc.name,
            "location_time": loc.time,
        }
        _set_qty(0, 0)
        _go("confirmed")


def _render_confirmed() -> None:
    o = st.session_state.get("last_order")
    if not o:
        _go("shop")
        return

    styles.hero("Your eggs are reserved")
    st.markdown(
        f"""
<div class="egg-card" style="text-align:center">
<p style="font-size:2.5rem;margin:0">✓</p>
<p class="egg-muted" style="margin:0.75rem 0 0">
{styles.esc(o['summary'])} ({o['total_eggs']} eggs) will be waiting for you on
<strong>{styles.esc(o['pickup_date'])}</strong> at <strong>{styles.esc(o['location_time'])}</strong>,
<strong>{styles.esc(o['location_name'])}</strong>. Pay ${o['total_price']} at pickup.
</p>
<p class="egg-muted" style="margin:0.75rem 0 0">Order #{styles.esc(o['order_id'])} · confirmation saved for this device</p>
</div>
""",
        unsafe_allow_html=True,
    )

    b1, b2 = st.columns(2)
    with b1:
        with st.container(key="ghost_btn"):
            if st.button("Back to shop", use_container_width=True):
                _go("shop")
    with b2:
        with st.container(key="ink_btn"):
            if st.button("View order", use_container_width=True):
                st.session_state["detail_order_id"] = o["order_id"]
                _go("detail")


def _render_history_lookup() -> None:
    if st.button("← Shop"):
        _go("shop")
    styles.hero("Your orders")
    st.markdown(
        '<p class="egg-muted">Enter the mobile number you used before to see your pickups.</p>',
        unsafe_allow_html=True,
    )
    with st.form("lookup"):
        phone = st.text_input("Mobile number", placeholder="(604) 555-0142")
        if st.form_submit_button("Show my orders"):
            norm = storage.normalize_phone(phone)
            if not norm:
                st.error("Please enter a valid mobile number.")
            else:
                st.session_state["customer_phone"] = norm
                cust = storage.get_customer(norm)
                if cust:
                    st.session_state["customer_name"] = str(cust.get("name", ""))
                _go("history")


def _render_history() -> None:
    phone = st.session_state.get("customer_phone", "")
    if not phone:
        _go("history_lookup")

    if st.button("← Shop"):
        _go("shop")

    styles.hero("Your orders")
    orders = storage.orders_for_phone(phone)
    if not orders:
        st.markdown(
            '<p class="egg-display" style="font-size:3rem;text-align:center;margin:2rem 0 0">🥚</p>'
            '<p style="text-align:center;font-weight:700">No orders yet</p>'
            '<p class="egg-muted" style="text-align:center">Reserve a tray or a dozen and it will show up here.</p>',
            unsafe_allow_html=True,
        )
        with st.container(key="primary_cta"):
            if st.button("Order eggs"):
                _go("shop")
        return

    upcoming = [o for o in orders if orders_ui.is_upcoming(o)]
    past = [o for o in orders if not orders_ui.is_upcoming(o)]

    for o in upcoming:
        loc_id = str(o.get("pickup_location") or locations.default_location_id())
        loc = locations.LOCATION_BY_ID.get(loc_id, locations.PICKUP_LOCATIONS[0])
        trays, dozens = int(o.get("trays") or 0), int(o.get("dozens") or 0)
        summary = catalog.order_summary(trays, dozens)
        eggs = int(o.get("total_eggs") or 0)
        price = int(o.get("total_price") or 0)
        oid = str(o.get("order_id"))
        body = (
            f"**Next pickup** · #{oid}\n\n"
            f"{o.get('pickup_date', '')}\n\n"
            f"📍 {loc.name} · {loc.time}\n\n"
            f"{summary} · {eggs} eggs — **${price}** →"
        )
        with st.container(key="history_card"):
            if st.button(body, key=f"open_{oid}", use_container_width=True):
                st.session_state["detail_order_id"] = oid
                _go("detail")

    if past:
        styles.section("Past orders")
        for o in past:
            oid = str(o.get("order_id"))
            trays, dozens = int(o.get("trays") or 0), int(o.get("dozens") or 0)
            summary = catalog.order_summary(trays, dozens)
            eggs = int(o.get("total_eggs") or 0)
            price = int(o.get("total_price") or 0)
            status = orders_ui.display_status(o)
            line = f"{o.get('pickup_date')} · {summary} · {eggs} eggs — ${price} ({status})"
            if st.button(line, key=f"past_{oid}", use_container_width=True):
                st.session_state["detail_order_id"] = oid
                _go("detail")


def _render_detail() -> None:
    oid = st.session_state.get("detail_order_id", "")
    order = storage.get_order(oid) if oid else None
    if not order:
        _go("history")
        return

    phone = str(order.get("phone", ""))
    if phone:
        st.session_state["customer_phone"] = phone

    if st.button("← Your orders"):
        _go("history")

    upcoming = orders_ui.is_upcoming(order)
    status = orders_ui.display_status(order)
    pill = "egg-status-upcoming" if upcoming else (
        "egg-status-cancelled" if str(order.get("status")) == "cancelled" else "egg-status-done"
    )

    placed = orders_ui.format_placed(str(order.get("created_at", "")))
    st.markdown(
        f'<span class="egg-status-pill {pill}">{styles.esc(status)}</span> '
        f'<span class="egg-linkish">#{styles.esc(oid)} · placed {styles.esc(placed)}</span>',
        unsafe_allow_html=True,
    )
    st.markdown(
        f'<h1 class="egg-hero" style="margin-top:0.35rem">{styles.esc(str(order.get("pickup_date","")))}</h1>',
        unsafe_allow_html=True,
    )

    trays, dozens = int(order.get("trays") or 0), int(order.get("dozens") or 0)
    lines = []
    for pack in catalog.PACKS:
        q = trays if pack.id == "tray" else dozens
        if q:
            lines.append(f"**{q} × {pack.name}** ({q * pack.count} eggs) — ${q * pack.price}")
    pay_line = (
        "Paid at pickup"
        if str(order.get("status")) == "picked_up"
        else "Not charged"
        if str(order.get("status")) == "cancelled"
        else "Pay at pickup"
    )
    st.markdown(
        '<div class="egg-card"><p class="egg-muted">Items</p>'
        + "<br>".join(lines)
        + f"<p style='margin-top:0.75rem'><strong>{pay_line}</strong> — "
        f"<span class='egg-display' style='font-size:1.5rem'>${int(order.get('total_price') or 0)}</span></p>"
        f"<p class='egg-muted'>{int(order.get('total_eggs') or 0)} eggs in total</p></div>",
        unsafe_allow_html=True,
    )

    loc_id = str(order.get("pickup_location") or locations.default_location_id())
    loc = locations.LOCATION_BY_ID.get(loc_id, locations.PICKUP_LOCATIONS[0])
    when = f"{order.get('pickup_date')} · {loc.time}"
    styles.section("Pickup")
    if upcoming:
        styles.map_block(loc.name, loc.address, when, loc.spot, locations.map_embed_url(loc), locations.directions_url(loc))
    else:
        st.markdown(
            f'<div class="egg-card-soft">📍 <strong>{styles.esc(loc.name)}</strong><br>'
            f'<span class="egg-muted">{styles.esc(loc.address)}</span><br>'
            f"<strong>{styles.esc(when)}</strong></div>",
            unsafe_allow_html=True,
        )

    cancelled = str(order.get("status")) == "cancelled"
    if upcoming and not cancelled:
        if st.session_state.get("cancel_confirm"):
            st.warning("Cancel this order? Your eggs go to the next person on the list.")
            c1, c2 = st.columns(2)
            with c1:
                with st.container(key="ghost_btn"):
                    if st.button("Keep it", use_container_width=True):
                        st.session_state["cancel_confirm"] = False
                        st.rerun()
            with c2:
                with st.container(key="ink_btn"):
                    if st.button("Yes, cancel", use_container_width=True):
                        storage.update_order_status(oid, "cancelled")
                        st.session_state["cancel_confirm"] = False
                        st.rerun()
        else:
            with st.container(key="ghost_btn"):
                if st.button("Cancel order", use_container_width=True):
                    st.session_state["cancel_confirm"] = True
                    st.rerun()
    elif not upcoming and not cancelled:
        with st.container(key="primary_cta"):
            if st.button(f"Order again · ${int(order.get('total_price') or 0)}", use_container_width=True):
                _set_qty(trays, dozens)
                pickup_opts = dates.upcoming_pickup_dates()
                if pickup_opts:
                    st.session_state["checkout_date"] = pickup_opts[0]
                _go("shop")


st.set_page_config(page_title="Farm Fresh Eggs", page_icon="🥚", layout="centered")
styles.inject()
_init_state()

_header_row()

screen = st.session_state.get("screen", "shop")
if screen == "shop":
    _render_shop()
elif screen == "checkout":
    _render_checkout()
elif screen == "confirmed":
    _render_confirmed()
elif screen == "history_lookup":
    _render_history_lookup()
elif screen == "history":
    _render_history()
elif screen == "detail":
    _render_detail()
else:
    _go("shop")