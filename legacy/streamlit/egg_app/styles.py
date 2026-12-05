"""Injected CSS — organic palette from Magic Patterns «Compare & Order» prototype."""

from __future__ import annotations

import html

import streamlit as st

_CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Source+Sans+3:wght@400;500;600;700&display=swap');

:root {
    --cream: #efe9dc;
    --shell: #f7f3ea;
    --paper: #fcfaf5;
    --ink: #2f2a22;
    --ink-soft: #6b6355;
    --line: #d9d0bd;
    --yolk: #d8b56f;
    --yolk-soft: #e8dcc0;
    --orange: #56703f;
    --orange-dark: #43582f;
    --leaf: #56703f;
    --clay: #a65d3c;
}

html, body, [class*="css"], .stApp {
    font-family: 'Source Sans 3', system-ui, sans-serif;
    color: var(--ink);
}

.stApp { background-color: var(--cream); }

.block-container {
    padding-top: 1.25rem;
    padding-bottom: 6.5rem;
    max-width: 720px;
}

.egg-display {
    font-family: 'Luckiest Guy', system-ui, sans-serif;
    letter-spacing: 0.02em;
}

.egg-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
}

.egg-logo {
    width: 44px; height: 44px;
    border-radius: 999px;
    background: var(--orange);
    display: flex; align-items: center; justify-content: center;
    font-size: 1.5rem;
    flex-shrink: 0;
}

.egg-brand-title {
    font-family: 'Luckiest Guy', system-ui, sans-serif;
    font-size: 1.15rem;
    line-height: 1.15;
    margin: 0;
    color: var(--ink);
}

.egg-brand-sub {
    font-size: 0.85rem;
    color: var(--ink-soft);
    margin: 0;
}

.egg-hero {
    font-family: 'Luckiest Guy', system-ui, sans-serif;
    font-size: clamp(2rem, 7vw, 3.25rem);
    line-height: 1.05;
    margin: 0.5rem 0 1.25rem;
    color: var(--ink);
}

.egg-section-label {
    font-size: 1rem;
    font-weight: 700;
    margin: 1.25rem 0 0.5rem;
    color: var(--ink);
}

.egg-card {
    background: var(--paper);
    border: 2px solid var(--ink);
    border-radius: 1rem;
    padding: 1rem 1.1rem;
    box-shadow: 4px 4px 0 var(--ink);
    margin: 0.6rem 0;
}

.egg-card-soft {
    background: var(--paper);
    border: 2px solid var(--line);
    border-radius: 1rem;
    padding: 1rem 1.1rem;
    margin: 0.5rem 0;
}

.egg-pack {
    background: var(--paper);
    border: 2px solid var(--line);
    border-radius: 1rem;
    padding: 1rem;
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.egg-pack-active {
    border-color: var(--ink);
    box-shadow: 4px 4px 0 var(--ink);
}

.egg-pack-head {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    align-items: flex-start;
}

.egg-pack-title {
    font-family: 'Luckiest Guy', system-ui, sans-serif;
    font-size: 1.75rem;
    line-height: 1;
    margin: 0;
}

.egg-badge-pill {
    display: inline-block;
    background: var(--yolk);
    color: var(--ink);
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    vertical-align: middle;
    margin-left: 0.35rem;
}

.egg-pack-note {
    font-size: 0.85rem;
    color: var(--ink-soft);
    margin: 0.2rem 0 0;
}

.egg-pack-price {
    font-family: 'Luckiest Guy', system-ui, sans-serif;
    font-size: 1.75rem;
    line-height: 1;
    text-align: right;
    margin: 0;
}

.egg-pack-per {
    font-size: 0.8rem;
    font-weight: 600;
    text-align: right;
    margin: 0.15rem 0 0;
}

.egg-pack-per-best { color: var(--leaf); }
.egg-pack-per-muted { color: var(--ink-soft); }

.egg-pack-photo {
    width: 100%;
    aspect-ratio: 16/10;
    object-fit: cover;
    border-radius: 0.75rem;
    border: 2px solid transparent;
    display: block;
}

.egg-pack-photo-active { border-color: var(--ink); }

.egg-sticky-bar {
    position: fixed;
    left: 0; right: 0; bottom: 0;
    z-index: 999;
    background: var(--shell);
    border-top: 2px solid var(--ink);
    padding: 0.85rem 1rem 1rem;
}

.egg-sticky-inner {
    max-width: 720px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
}

.egg-sticky-sub {
    font-size: 0.85rem;
    color: var(--ink-soft);
    margin: 0;
}

.egg-sticky-total {
    font-family: 'Luckiest Guy', system-ui, sans-serif;
    font-size: 1.6rem;
    line-height: 1.1;
    margin: 0;
}

.egg-map-wrap {
    overflow: hidden;
    border-radius: 1rem;
    border: 2px solid var(--ink);
    background: var(--paper);
    margin: 0.5rem 0 1rem;
}

.egg-map-frame {
    width: 100%;
    height: 200px;
    border: 0;
    display: block;
}

.egg-map-body {
    border-top: 2px solid var(--ink);
    padding: 1rem;
}

.egg-status-pill {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
}

.egg-status-upcoming { background: var(--yolk); color: var(--ink); }
.egg-status-done { background: var(--leaf); color: #fff; }
.egg-status-cancelled { background: var(--line); color: var(--ink); }

.egg-muted { color: var(--ink-soft); font-size: 0.9rem; }
.egg-linkish { color: var(--ink-soft); font-size: 0.85rem; }

/* Streamlit controls */
.stButton > button, .stFormSubmitButton > button {
    font-family: 'Source Sans 3', system-ui, sans-serif !important;
    font-weight: 700 !important;
    border-radius: 0.75rem !important;
    border-width: 2px !important;
    transition: background 0.15s ease, transform 0.08s ease;
}

.st-key-primary_cta button {
    background: var(--orange) !important;
    color: #fff !important;
    border-color: var(--orange) !important;
}
.st-key-primary_cta button:hover {
    background: var(--orange-dark) !important;
    border-color: var(--orange-dark) !important;
}
.st-key-primary_cta button:disabled {
    background: var(--line) !important;
    border-color: var(--line) !important;
    color: var(--ink-soft) !important;
}

.st-key-ink_btn button {
    background: var(--ink) !important;
    color: var(--cream) !important;
    border-color: var(--ink) !important;
}
.st-key-ink_btn button:hover { filter: brightness(1.05); }

.st-key-ghost_btn button {
    background: var(--paper) !important;
    color: var(--ink) !important;
    border-color: var(--ink) !important;
}

.st-key-add_pack button {
    background: var(--ink) !important;
    color: var(--cream) !important;
    border-color: var(--ink) !important;
    min-height: 3.25rem !important;
}

.st-key-stepper button {
    background: var(--paper) !important;
    border-color: var(--ink) !important;
    padding: 0.35rem 0.75rem !important;
    min-height: 2.75rem !important;
}

.st-key-date_pick button, .st-key-loc_pick button {
    background: var(--paper) !important;
    border-color: var(--line) !important;
    min-height: 3.5rem !important;
    line-height: 1.2 !important;
}

.st-key-date_pick_sel button, .st-key-loc_pick_sel button {
    background: var(--ink) !important;
    color: var(--cream) !important;
    border-color: var(--ink) !important;
}

.st-key-orders_hdr button {
    background: var(--paper) !important;
    border-color: var(--ink) !important;
    font-size: 0.85rem !important;
    padding: 0.4rem 0.65rem !important;
}

.st-key-history_card button {
    background: var(--paper) !important;
    border: 2px solid var(--ink) !important;
    border-radius: 1rem !important;
    box-shadow: 4px 4px 0 var(--ink) !important;
    text-align: left !important;
    height: auto !important;
    min-height: 7rem !important;
    padding: 1rem !important;
    white-space: normal !important;
}

input, .stTextInput input, .stNumberInput input {
    font-size: 16px !important;
    border-radius: 0.75rem !important;
}

.egg-sticky-bar-anchor + [data-testid="stVerticalBlock"] {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: min(720px, calc(100% - 2rem));
    background: var(--shell);
    border-top: 2px solid var(--ink);
    padding: 0.85rem 1rem 1rem;
    z-index: 999;
    box-shadow: 0 -4px 24px rgba(47, 42, 34, 0.08);
}

.egg-sticky-bar-anchor + [data-testid="stVerticalBlock"] [data-testid="column"] {
    display: flex;
    align-items: center;
}

.egg-sticky-bar-anchor + [data-testid="stVerticalBlock"] p {
    margin: 0;
}

@media (max-width: 640px) {
    .block-container { padding-left: 1rem; padding-right: 1rem; }
}
</style>
"""


def inject() -> None:
    st.markdown(_CSS, unsafe_allow_html=True)


def esc(text: str) -> str:
    return html.escape(text, quote=True)


def hero(text: str) -> None:
    st.markdown(f'<h1 class="egg-hero">{esc(text)}</h1>', unsafe_allow_html=True)


def section(text: str) -> None:
    st.markdown(f'<p class="egg-section-label">{esc(text)}</p>', unsafe_allow_html=True)


def header(on_orders_label: str = "Your orders") -> None:
    st.markdown(
        f"""
<div class="egg-header">
  <div class="egg-logo">🥚</div>
  <div style="flex:1;min-width:0">
    <p class="egg-brand-title">Abbotsford Farm Fresh Eggs</p>
    <p class="egg-brand-sub">Free-range · Veggie fed · Pre-order now</p>
  </div>
</div>
""",
        unsafe_allow_html=True,
    )


def sticky_bar(*, subtitle: str, total: int, cta_label: str, cta_disabled: bool) -> None:
    disabled_attr = "disabled" if cta_disabled else ""
    st.markdown(
        f"""
<div class="egg-sticky-bar">
  <div class="egg-sticky-inner">
    <div>
      <p class="egg-sticky-sub">{esc(subtitle)}</p>
      <p class="egg-sticky-total">${total}</p>
    </div>
    <form action="#" onsubmit="return false" style="margin:0">
      <!-- Streamlit primary CTA rendered below via st.button in same row -->
    </form>
  </div>
</div>
<div class="egg-sticky-spacer" style="height:1px"></div>
""",
        unsafe_allow_html=True,
    )
    # Actual button must be in columns — caller handles layout next to sticky visual
    _ = disabled_attr


def pack_card_html(
    *,
    title: str,
    note: str,
    count: int,
    price: int,
    per_egg: str,
    best: bool,
    qty: int,
) -> str:
    active = "egg-pack-active" if qty > 0 else ""
    per_cls = "egg-pack-per egg-pack-per-best" if best else "egg-pack-per egg-pack-per-muted"
    badge = '<span class="egg-badge-pill">Best value</span>' if best else ""
    return f"""
<article class="egg-pack {active}">
  <div class="egg-pack-head">
    <div>
      <h2 class="egg-pack-title">{esc(title)}{badge}</h2>
      <p class="egg-pack-note">{count} eggs · {esc(note)}</p>
    </div>
    <div>
      <p class="egg-pack-price">${price}</p>
      <p class="{per_cls}">{esc(per_egg)} / egg</p>
    </div>
  </div>
</article>
"""


def map_block(loc_name: str, address: str, when: str, spot: str, embed_url: str, directions: str) -> None:
    st.markdown(
        f"""
<div class="egg-map-wrap">
  <iframe class="egg-map-frame" title="Map of {esc(loc_name)}"
    src="{esc(embed_url)}" loading="lazy"></iframe>
  <div class="egg-map-body">
    <p style="font-weight:700;margin:0">{esc(loc_name)}</p>
    <p class="egg-muted" style="margin:0.15rem 0">{esc(address)}</p>
    <p style="font-weight:600;font-size:0.9rem;margin:0.35rem 0">{esc(when)}</p>
    <p class="egg-muted" style="margin:0">{esc(spot)}</p>
    <p style="margin:0.75rem 0 0">
      <a href="{esc(directions)}" target="_blank" rel="noreferrer">Open directions in Google Maps</a>
    </p>
  </div>
</div>
""",
        unsafe_allow_html=True,
    )