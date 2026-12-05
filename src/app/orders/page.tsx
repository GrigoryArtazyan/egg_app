"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { EggIcon } from "@/components/EggIcon";
import { useCart } from "@/context/cart";
import { orderSummary } from "@/lib/catalog";
import { resolvePickupLocation, useCheckoutConfig } from "@/hooks/use-checkout-config";
import { displayStatus, isUpcoming } from "@/lib/orders-ui";
import { normalizePhone } from "@/lib/phone";
import type { OrderRecord } from "@/lib/storage";

export default function OrdersPage() {
  const router = useRouter();
  const { config } = useCheckoutConfig();
  const { customerName, customerPhone, setCustomer } = useCart();
  const [phone, setPhone] = useState(customerPhone);
  const [orders, setOrders] = useState<OrderRecord[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (customerPhone) load(customerPhone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load(raw: string) {
    setError("");
    const norm = normalizePhone(raw);
    if (!norm) {
      setError("Please enter a valid mobile number.");
      setOrders(null);
      return;
    }
    const res = await fetch(`/api/orders?phone=${encodeURIComponent(norm)}`);
    const data = await res.json();
    if (!res.ok) {
      const hint = typeof data.hint === "string" ? ` ${data.hint}` : "";
      setError(`${data.error ?? "Could not load orders"}${hint}`);
      setOrders(null);
      return;
    }
    setOrders(data.orders as OrderRecord[]);
  }

  async function onLookup(e: React.FormEvent) {
    e.preventDefault();
    const norm = normalizePhone(phone);
    if (!norm) {
      setError("Please enter a valid mobile number.");
      return;
    }
    setCustomer(customerName, norm);
    await load(norm);
  }

  const upcoming = orders?.filter((o) => isUpcoming(o)) ?? [];
  const past = orders?.filter((o) => !isUpcoming(o)) ?? [];

  return (
    <div className="flex h-screen flex-col bg-cream font-sans text-ink">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-xl px-5 pt-5 pb-10 sm:px-8">
          <Link
            href="/"
            className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell"
          >
            <ArrowLeft className="h-4 w-4" /> Shop
          </Link>
          <h1 className="font-display mt-3 text-[34px] leading-[1.05] sm:text-5xl">Your orders</h1>

          {orders === null && (
            <form onSubmit={onLookup} className="mt-6 grid gap-3">
              <p className="text-ink-soft">Enter the mobile number you used before to see your pickups.</p>
              <input
                className="w-full rounded-xl border-2 border-line bg-paper px-4 py-3"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(604) 555-0142"
              />
              {error && <p className="text-sm font-semibold text-clay">{error}</p>}
              <button type="submit" className="rounded-xl bg-orange py-3 font-bold text-white hover:bg-orange-dark">
                Show my orders
              </button>
            </form>
          )}

          {orders && orders.length === 0 && (
            <div className="mt-16 flex flex-col items-center text-center">
              <EggIcon className="h-14 w-auto" />
              <p className="mt-4 text-lg font-bold">No orders yet</p>
              <p className="mt-1 max-w-xs text-ink-soft">
                Reserve a tray or a dozen and it will show up here with its pickup details.
              </p>
              <Link href="/" className="mt-6 rounded-xl bg-orange px-6 py-3 font-bold text-white hover:bg-orange-dark">
                Order eggs
              </Link>
            </div>
          )}

          {upcoming.map((o) => {
            const loc = resolvePickupLocation(o.pickup_location, config);
            return (
              <button
                key={o.order_id}
                type="button"
                onClick={() => router.push(`/orders/${o.order_id}`)}
                className="mt-6 block w-full rounded-2xl border-2 border-ink bg-paper p-5 text-left shadow-[4px_4px_0_var(--color-ink)] transition-colors duration-150 ease-out hover:bg-shell"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-yolk px-2.5 py-0.5 text-xs font-bold">Next pickup</span>
                  <span className="text-sm text-ink-soft">#{o.order_id}</span>
                </div>
                <p className="font-display mt-3 text-3xl leading-none">{o.pickup_date}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold">
                  <MapPin className="h-4 w-4 text-orange" /> {loc.name} · {loc.time}
                </p>
                <div className="mt-4 flex items-end justify-between gap-4 border-t border-line pt-3">
                  <span className="text-ink-soft">
                    {orderSummary(o.trays, o.dozens)} · {o.total_eggs} eggs
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold whitespace-nowrap">
                    ${o.total_price} <ChevronRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}

          {past.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-bold">Past orders</h2>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {past.map((o) => (
                  <li key={o.order_id}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-4 py-4 text-left transition-colors duration-150 ease-out hover:bg-shell"
                      onClick={() => router.push(`/orders/${o.order_id}`)}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{o.pickup_date}</span>
                        <span className="block truncate text-sm text-ink-soft">
                          {orderSummary(o.trays, o.dozens)} · {o.total_eggs} eggs
                        </span>
                      </span>
                      <span className="text-right">
                        <span
                          className={`block font-semibold ${o.status === "cancelled" ? "text-ink-soft line-through" : ""}`}
                        >
                          ${o.total_price}
                        </span>
                        <span className={`block text-sm ${o.status === "cancelled" ? "text-clay" : "text-leaf"}`}>
                          {displayStatus(o)}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-ink-soft" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}