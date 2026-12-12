"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { LoadingEgg } from "@/components/LoadingEgg";
import { PickupMap } from "@/components/PickupMap";
import { useCart } from "@/context/cart";
import { PACKS } from "@/lib/catalog";
import { resolvePickupLocation, useCheckoutConfig } from "@/hooks/use-checkout-config";
import { displayStatus, formatPlaced, isUpcoming } from "@/lib/orders-ui";
import { normalizePhone } from "@/lib/phone";
import type { OrderRecord } from "@/lib/storage";

export default function OrderDetailPage() {
  const { config } = useCheckoutConfig();
  const params = useParams();
  const id = String(params.id);
  const router = useRouter();
  const { setQty, setCustomer } = useCart();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.order) {
          setOrder(d.order);
          const phone = normalizePhone(d.order.phone) ?? d.order.phone;
          setCustomer(d.order.name, phone);
        }
      });
  }, [id, setCustomer]);

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col bg-cream font-sans text-ink">
        <LoadingEgg message="Loading order" className="flex-1" />
      </div>
    );
  }

  const loc = resolvePickupLocation(order.pickup_location, config);
  const upcoming = isUpcoming(order) && order.status !== "cancelled";
  const when = `${order.pickup_date} · ${loc.time}`;
  const status = displayStatus(order);
  const payLabel =
    order.status === "picked_up" ? "Paid at pickup" : order.status === "cancelled" ? "Not charged" : "Pay at pickup";

  async function cancel() {
    await fetch(`/api/orders/${order!.order_id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    });
    setOrder({ ...order!, status: "cancelled" });
    setConfirmCancel(false);
  }

  return (
    <div className="flex h-screen flex-col bg-cream font-sans text-ink">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-xl px-5 pt-5 pb-10 sm:px-8">
          <Link
            href="/orders"
            className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-shell"
          >
            <ArrowLeft className="h-4 w-4" /> Your orders
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors duration-200 ease-out ${
                upcoming ? "bg-yolk text-ink" : order.status === "cancelled" ? "bg-line text-ink" : "bg-leaf text-white"
              }`}
            >
              {status}
            </span>
            <span className="text-sm text-ink-soft">
              #{order.order_id} · placed {formatPlaced(order.created_at)}
            </span>
          </div>
          <h1 className="font-display mt-2 text-[34px] leading-[1.05] sm:text-5xl">{order.pickup_date}</h1>

          <section className="mt-6 rounded-2xl border-2 border-ink bg-paper p-4">
            <h2 className="text-sm font-semibold text-ink-soft">Items</h2>
            <ul className="mt-2 divide-y divide-line">
              {PACKS.filter((p) => (p.id === "tray" ? order.trays : order.dozens) > 0).map((p) => {
                const q = p.id === "tray" ? order.trays : order.dozens;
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
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
              <span className="font-semibold">{payLabel}</span>
              <span
                className={`font-display text-2xl ${order.status === "cancelled" ? "text-ink-soft line-through" : ""}`}
              >
                ${order.total_price}
              </span>
            </div>
            <p className="mt-1 text-sm text-ink-soft">{order.total_eggs} eggs in total</p>
          </section>

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold">Pickup</h2>
            {upcoming ? (
              <PickupMap location={loc} when={when} />
            ) : (
              <div className="flex items-start gap-3 rounded-2xl border-2 border-line bg-paper p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
                <div>
                  <p className="font-bold">{loc.name}</p>
                  <p className="text-sm text-ink-soft">{loc.address}</p>
                  <p className="mt-1 text-sm font-semibold">{when}</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="shrink-0 border-t-2 border-ink bg-shell">
        <div className="mx-auto max-w-xl px-5 py-4 sm:px-8">
          {upcoming && confirmCancel ? (
            <>
              <p className="font-semibold">Cancel this order? Your eggs go to the next person on the list.</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="rounded-xl border-2 border-ink py-3 font-bold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-cream"
                  onClick={() => setConfirmCancel(false)}
                >
                  Keep it
                </button>
                <button
                  type="button"
                  className="rounded-xl bg-ink py-3 font-bold whitespace-nowrap text-cream transition-colors duration-150 ease-out hover:bg-ink/90"
                  onClick={cancel}
                >
                  Yes, cancel
                </button>
              </div>
            </>
          ) : upcoming ? (
            <button
              type="button"
              className="w-full rounded-xl border-2 border-ink py-3 font-bold whitespace-nowrap transition-colors duration-150 ease-out hover:bg-cream"
              onClick={() => setConfirmCancel(true)}
            >
              Cancel order
            </button>
          ) : (
            <button
              type="button"
              className="w-full rounded-xl bg-orange py-3 font-bold whitespace-nowrap text-white transition-colors duration-150 ease-out hover:bg-orange-dark"
              onClick={() => {
                setQty(order.trays, order.dozens);
                router.push("/");
              }}
            >
              Order again · ${order.total_price}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}