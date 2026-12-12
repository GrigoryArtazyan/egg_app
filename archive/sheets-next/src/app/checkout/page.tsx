"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { EASE, RadioDot, Ticker, tap, tapTransition } from "@/lib/motion";
import { LoadingEgg } from "@/components/LoadingEgg";
import { PickupMap } from "@/components/PickupMap";
import { StickyBar } from "@/components/StickyBar";
import { useCart } from "@/context/cart";
import { useCheckoutConfig } from "@/hooks/use-checkout-config";
import { PACKS, cartTotals, orderSummary } from "@/lib/catalog";
import { JAMS, jamLines, jamOrderSummary, jamTotal, jarCount } from "@/lib/jams";
import { normalizePhone } from "@/lib/phone";

export default function CheckoutPage() {
  const router = useRouter();
  const { trays, dozens, jars, setJar, customerName, customerPhone, setCustomer, clear } = useCart();
  const { totalEggs, totalPrice: eggTotal } = cartTotals(trays, dozens);
  const jams = jamLines(jars);
  const grandTotal = eggTotal + jamTotal(jars);
  const jarsN = jarCount(jars);
  const { config, loading, error: configError } = useCheckoutConfig();
  const dates = useMemo(() => config?.dates ?? [], [config]);
  const [pickupIso, setPickupIso] = useState("");
  const [locationId, setLocationId] = useState("");
  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState(customerPhone);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const selectedDate = dates.find((d) => d.iso === pickupIso) ?? dates[0];
  const locationOptions = useMemo(() => {
    if (!config || !selectedDate) return [];
    const ids = new Set(selectedDate.locationIds);
    return config.locations.filter((l) => ids.has(l.id));
  }, [config, selectedDate]);

  useEffect(() => {
    if (!dates.length) return;
    if (!pickupIso || !dates.some((d) => d.iso === pickupIso)) {
      setPickupIso(dates[0].iso);
    }
  }, [dates, pickupIso]);

  useEffect(() => {
    if (!locationOptions.length) return;
    if (!locationId || !locationOptions.some((l) => l.id === locationId)) {
      setLocationId(locationOptions[0].id);
    }
  }, [locationOptions, locationId]);

  if (eggTotal === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-10">
        <p>Your cart is empty.</p>
        <Link href="/" className="underline">
          Back to shop
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-cream font-sans text-ink">
        <LoadingEgg message="Loading pickup options" className="flex-1" />
      </div>
    );
  }

  if (configError) {
    return (
      <div className="mx-auto max-w-xl px-5 py-10">
        <p>{configError}</p>
        <Link href="/">← Back to shop</Link>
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

  const loc = locationOptions.find((l) => l.id === locationId) ?? locationOptions[0];
  const mapLoc = {
    id: loc.id,
    name: loc.name,
    area: loc.area,
    address: loc.address,
    time: loc.time,
    spot: loc.spot,
    lat: loc.lat,
    lng: loc.lng,
  };
  const pickupLong = selectedDate.long;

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
          jars,
          pickup_date: pickupLong,
          pickup_location: loc.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const hint = typeof data.hint === "string" ? ` ${data.hint}` : "";
        throw new Error(`${data.error ?? "Could not save order"}${hint}`);
      }
      setCustomer(name.trim(), norm);
      const eggPart = orderSummary(trays, dozens);
      const jamPart = jamOrderSummary(jars);
      const summary = [eggPart, jamPart].filter(Boolean).join(" + ");
      const payload = {
        order_id: data.order_id,
        summary,
        total_eggs: data.total_eggs,
        total_price: data.total_price,
        pickup_date: pickupLong,
        location_name: loc.name,
        location_time: loc.time,
        phone: norm,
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
  const stickySub = `${totalEggs} eggs${jarsN > 0 ? ` + ${jarsN} ${jarsN === 1 ? "jar" : "jars"}` : ""} · ${selectedDate.shortDate}`;

  return (
    <MotionConfig reducedMotion="user">
    <div className="flex h-screen flex-col bg-cream font-sans text-ink">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-xl px-5 pt-5 pb-8 sm:px-8">
          <motion.div whileTap={tap} transition={tapTransition} className="-ml-2 inline-flex">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell"
            >
              <ArrowLeft className="h-4 w-4" /> Edit order
            </Link>
          </motion.div>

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
              <AnimatePresence initial={false}>
                {jams.map((j) => (
                  <motion.li
                    key={j.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <span className="flex items-baseline justify-between gap-4 py-2">
                      <span className="font-bold">
                        {jars[j.id]} × {j.name}
                      </span>
                      <span className="font-semibold">${j.price * jars[j.id]}</span>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-bold">New at the stand: Beak Pick jams</h2>
            <p className="mt-1 text-sm text-ink-soft">No additives, non-GMO. Add a jar and it&apos;s packed with your eggs.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {JAMS.map((j) => {
                const n = jars[j.id] ?? 0;
                return (
                  <article
                    key={j.id}
                    className={`flex flex-col overflow-hidden rounded-2xl border-2 bg-paper transition-colors duration-150 ease-out ${
                      n > 0 ? "border-ink" : "border-line"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={j.imageSrc} alt={j.alt} className="aspect-square w-full object-cover" />
                    <div className="flex flex-1 flex-col p-3">
                      <h3 className="leading-tight font-bold">{j.name}</h3>
                      <p className="mt-0.5 text-sm text-ink-soft">
                        {j.size} · ${j.price}
                      </p>
                      <div className="mt-auto pt-3">
                        {n === 0 ? (
                          <motion.button
                            type="button"
                            whileTap={tap}
                            transition={tapTransition}
                            onClick={() => setJar(j.id, 1)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-ink py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell"
                          >
                            <Plus className="h-4 w-4" /> Add jar
                          </motion.button>
                        ) : (
                          <div className="flex items-center justify-between rounded-xl bg-ink text-cream">
                            <motion.button
                              type="button"
                              whileTap={tap}
                              transition={tapTransition}
                              aria-label={`Remove one ${j.name}`}
                              onClick={() => setJar(j.id, n - 1)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 ease-out hover:bg-cream/10"
                            >
                              <Minus className="h-4 w-4" />
                            </motion.button>
                            <span aria-live="polite">
                              <Ticker value={n} className="font-bold" />
                            </span>
                            <motion.button
                              type="button"
                              whileTap={tap}
                              transition={tapTransition}
                              aria-label={`Add one ${j.name}`}
                              onClick={() => setJar(j.id, n + 1)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150 ease-out hover:bg-cream/10"
                            >
                              <Plus className="h-4 w-4" />
                            </motion.button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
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
                const on = d.iso === selectedDate.iso;
                return (
                  <motion.button
                    key={d.iso}
                    type="button"
                    whileTap={tap}
                    transition={tapTransition}
                    onClick={() => setPickupIso(d.iso)}
                    aria-pressed={on}
                    className={`relative rounded-xl border-2 px-3 py-3 text-center transition-colors duration-200 ease-out ${
                      on ? "border-ink text-cream" : "border-line bg-paper hover:border-ink-soft"
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="checkout-date"
                        transition={{ duration: 0.24, ease: EASE }}
                        className="absolute -inset-0.5 rounded-xl bg-ink"
                        aria-hidden
                      />
                    )}
                    <span className="relative block text-sm">{d.shortDay}</span>
                    <span className="relative block font-bold">{d.shortDate}</span>
                  </motion.button>
                );
              })}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold">Pickup location</h2>
            <div role="radiogroup" aria-label="Pickup location" className="mb-4 grid gap-2">
              {locationOptions.map((l) => {
                const on = l.id === loc.id;
                return (
                  <motion.button
                    key={l.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    whileTap={{ scale: 0.98 }}
                    transition={tapTransition}
                    onClick={() => setLocationId(l.id)}
                    className={`flex items-center gap-3 rounded-xl border-2 bg-paper px-4 py-3 text-left transition-colors duration-150 ease-out ${
                      on ? "border-ink" : "border-line hover:border-ink-soft"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        on ? "border-orange" : "border-line"
                      }`}
                    >
                      <RadioDot on={on} className="h-2.5 w-2.5 rounded-full bg-orange" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{l.name}</span>
                      <span className="block truncate text-sm text-ink-soft">{l.area}</span>
                    </span>
                    <span className="text-sm font-semibold whitespace-nowrap">{l.time}</span>
                  </motion.button>
                );
              })}
            </div>
            <PickupMap location={mapLoc} when={`${pickupLong} · ${loc.time}`} />
          </section>

          <section className="mt-8 grid gap-4">
            <h2 className="text-lg font-bold">Your details</h2>
            <label className="block">
              <span className="mb-1.5 block font-semibold">Name</span>
              <input
                className="w-full rounded-xl border-2 border-line bg-paper px-4 py-3 text-ink outline-none focus:border-ink"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block font-semibold">Mobile</span>
              <input
                className="w-full rounded-xl border-2 border-line bg-paper px-4 py-3 text-ink outline-none focus:border-ink"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(604) 555-0142"
              />
              <span className="mt-1.5 block text-sm text-ink-soft">We text you when your eggs are ready</span>
            </label>
            <AnimatePresence>
              {error && (
                <motion.p
                  key={error}
                  role="alert"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="rounded-xl bg-yolk-soft px-4 py-3 text-sm font-semibold text-ink"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </section>
        </div>
      </div>

      <StickyBar
        className="relative z-auto"
        subtitle={stickySub}
        total={grandTotal}
        label={sending ? "Reserving" : "Confirm order"}
        disabled={sending}
        showIcon={false}
        innerClassName="max-w-xl"
        onClick={confirm}
      />
    </div>
    </MotionConfig>
  );
}