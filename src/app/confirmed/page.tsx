"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type LastOrder = {
  order_id: string;
  summary: string;
  total_eggs: number;
  total_price: number;
  pickup_date: string;
  location_name: string;
  location_time: string;
  phone?: string;
};

export default function ConfirmedPage() {
  const [order, setOrder] = useState<LastOrder | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("egg-last-order");
      if (raw) setOrder(JSON.parse(raw) as LastOrder);
    } catch {
      /* ignore */
    }
  }, []);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center">
        <p>No recent order on this device.</p>
        <Link href="/" className="mt-4 inline-block underline">
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-cream font-sans text-ink">
      <div className="mx-auto flex min-h-0 flex-1 max-w-xl flex-col items-center justify-center overflow-y-auto px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf text-3xl text-white">✓</div>
        <h1 className="font-display mt-5 text-[34px] leading-tight">Your eggs are reserved</h1>
        <p className="mt-3 max-w-sm text-lg text-ink-soft">
          {order.summary} ({order.total_eggs} eggs) will be waiting for you on{" "}
          <strong>{order.pickup_date}</strong> at <strong>{order.location_time}</strong>,{" "}
          <strong>{order.location_name}</strong>. Pay ${order.total_price} at pickup.
        </p>
        {order.phone && (
          <p className="mt-4 text-sm text-ink-soft">Confirmation sent to {order.phone}</p>
        )}
        <p className="mt-2 text-sm text-ink-soft">Order #{order.order_id}</p>
      </div>
      <div className="border-t-2 border-ink bg-shell px-5 py-4">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
          <Link
            href="/"
            className="rounded-xl border-2 border-ink py-3 text-center font-bold hover:bg-cream"
          >
            Back to shop
          </Link>
          <Link
            href={`/orders/${order.order_id}`}
            className="rounded-xl bg-ink py-3 text-center font-bold text-cream hover:bg-ink/90"
          >
            View order
          </Link>
        </div>
      </div>
    </div>
  );
}