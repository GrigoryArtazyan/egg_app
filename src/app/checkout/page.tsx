"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PickupMap } from "@/components/PickupMap";
import { StickyBar } from "@/components/StickyBar";
import { useCart } from "@/context/cart";
import { PACKS, cartTotals, orderSummary } from "@/lib/catalog";
import { formatPickupLong, formatPickupShort, isoDate, upcomingPickupDates } from "@/lib/dates";
import { LOCATION_BY_ID, PICKUP_LOCATIONS, defaultLocationId } from "@/lib/locations";
import { normalizePhone } from "@/lib/phone";

export default function CheckoutPage() {
  const router = useRouter();
  const { trays, dozens, customerName, customerPhone, setCustomer, clear } = useCart();
  const { totalEggs, totalPrice } = cartTotals(trays, dozens);
  const dates = useMemo(() => upcomingPickupDates(), []);
  const [pickupIso, setPickupIso] = useState(() => (dates[0] ? isoDate(dates[0]) : ""));
  const [locationId, setLocationId] = useState(defaultLocationId());
  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState(customerPhone);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (totalPrice === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-10">
        <p>Your cart is empty.</p>
        <Link href="/" className="underline">
          Back to shop
        </Link>
      </div>
    );
  }

  if (!dates.length) {
    return (
      <div className="mx-auto max-w-xl px-5 py-10">
        <p>No pickup dates are available right now — please check back soon!</p>
        <Link href="/">← Back to shop</Link>
      </div>
    );
  }

  const pickupDate = dates.find((d) => isoDate(d) === pickupIso) ?? dates[0];
  const loc = LOCATION_BY_ID[locationId] ?? PICKUP_LOCATIONS[0];
  const pickupLong = formatPickupLong(pickupDate);
  const short = formatPickupShort(pickupDate);

  async function confirm() {
    setError("");
    const norm = normalizePhone(phone);
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!norm) {
      setError("Add a mobile number so we can reach you on pickup day.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: norm,
          trays,
          dozens,
          pickup_date: pickupLong,
          pickup_location: loc.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save order");
      setCustomer(name.trim(), norm);
      const payload = {
        order_id: data.order_id,
        summary: orderSummary(trays, dozens),
        total_eggs: data.total_eggs,
        total_price: data.total_price,
        pickup_date: pickupLong,
        location_name: loc.name,
        location_time: loc.time,
      };
      sessionStorage.setItem("egg-last-order", JSON.stringify(payload));
      clear();
      router.push("/confirmed");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save order");
    } finally {
      setSending(false);
    }
  }

  const lines = PACKS.filter((p) => (p.id === "tray" ? trays : dozens) > 0);

  return (
    <div className="flex min-h-screen flex-col pb-28">
      <div className="mx-auto w-full max-w-xl px-5 pt-5 pb-8 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold hover:bg-shell">
          ← Edit order
        </Link>
        <h1 className="font-display mt-3 text-[34px] leading-[1.05] sm:text-5xl">Almost done</h1>
        <p className="mt-2 text-ink-soft">Tell us who&apos;s picking up. You pay when you collect.</p>

        <section className="mt-6 rounded-2xl border-2 border-ink bg-paper p-4">
          <h2 className="text-sm font-semibold text-ink-soft">Your order</h2>
          <ul className="mt-2 divide-y divide-line">
            {lines.map((p) => {
              const q = p.id === "tray" ? trays : dozens;
              return (
                <li key={p.id} className="flex items-baseline justify-between gap-4 py-2">
                  <span>
                    <span className="font-bold">
                      {q} × {p.name}
                    </span>{" "}
                    <span className="text-ink-soft">({p.count * q} eggs)</span>
                  </span>
                  <span className="font-semibold">${p.price * q}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-8">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="text-lg font-bold">Pickup date</h2>
            <p className="text-sm text-ink-soft">
              {loc.name} pickups at {loc.time}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {dates.slice(0, 4).map((d) => {
              const id = isoDate(d);
              const { day, date: label } = formatPickupShort(d);
              const on = id === isoDate(pickupDate);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPickupIso(id)}
                  className={`rounded-xl border-2 px-3 py-3 text-center transition-colors ${
                    on ? "border-ink bg-ink text-cream" : "border-line bg-paper hover:border-ink-soft"
                  }`}
                >
                  <span className="block text-sm">{day}</span>
                  <span className="block font-bold">{label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold">Pickup location</h2>
          <div className="mb-4 grid gap-2">
            {PICKUP_LOCATIONS.map((l) => {
              const on = l.id === loc.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLocationId(l.id)}
                  className={`flex items-center gap-3 rounded-xl border-2 bg-paper px-4 py-3 text-left ${
                    on ? "border-ink" : "border-line hover:border-ink-soft"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      on ? "border-orange" : "border-line"
                    }`}
                  >
                    {on && <span className="h-2.5 w-2.5 rounded-full bg-orange" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{l.name}</span>
                    <span className="block truncate text-sm text-ink-soft">{l.area}</span>
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap">{l.time}</span>
                </button>
              );
            })}
          </div>
          <PickupMap location={loc} when={`${pickupLong} · ${loc.time}`} />
        </section>

        <section className="mt-8 grid gap-4">
          <h2 className="text-lg font-bold">Your details</h2>
          <label className="block">
            <span className="mb-1.5 block font-semibold">Name</span>
            <input
              className="w-full rounded-xl border-2 border-line bg-paper px-4 py-3 outline-none focus:border-ink"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-semibold">Mobile</span>
            <input
              className="w-full rounded-xl border-2 border-line bg-paper px-4 py-3 outline-none focus:border-ink"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(604) 555-0142"
            />
            <span className="mt-1.5 block text-sm text-ink-soft">We text you when your eggs are ready</span>
          </label>
          {error && (
            <p role="alert" className="rounded-xl bg-yolk-soft px-4 py-3 text-sm font-semibold">
              {error}
            </p>
          )}
        </section>
      </div>

      <StickyBar
        subtitle={`${totalEggs} eggs · ${short.date}`}
        total={totalPrice}
        label={sending ? "Reserving…" : "Confirm order"}
        disabled={sending}
        onClick={confirm}
      />
    </div>
  );
}