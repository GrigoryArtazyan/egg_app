"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EGGS_PER_DOZEN, EGGS_PER_TRAY, PRICE_DOZEN, PRICE_TRAY } from "@/lib/catalog";
import type { OrderRecord } from "@/lib/storage";

const STATUSES = ["pending", "confirmed", "picked_up", "cancelled"];

export function OrdersAdmin() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [filter, setFilter] = useState("All dates");

  useEffect(() => {
    void refresh();
  }, []);

  async function refresh() {
    const res = await fetch("/api/admin/orders");
    if (!res.ok) return;
    const data = await res.json();
    setOrders(data.orders);
  }

  async function save() {
    const res = await fetch("/api/admin/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orders: visible }),
    });
    if (res.ok) await refresh();
  }

  const dates = ["All dates", ...new Set(orders.map((o) => o.pickup_date))];
  const visible =
    filter === "All dates" ? orders : orders.filter((o) => o.pickup_date === filter);

  const rollup = visible.reduce<
    Record<string, { trays: number; dozens: number; eggs: number; revenue: number; count: number }>
  >((acc, o) => {
    const k = o.pickup_date || "—";
    acc[k] ??= { trays: 0, dozens: 0, eggs: 0, revenue: 0, count: 0 };
    acc[k].trays += o.trays;
    acc[k].dozens += o.dozens;
    acc[k].eggs += o.total_eggs;
    acc[k].revenue += o.total_price;
    acc[k].count += 1;
    return acc;
  }, {});

  return (
    <AdminShell>
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
            <p className="mt-1 text-ink-soft">Edit quantities and status, then save.</p>
          </div>
          <button type="button" className="rounded-xl border border-line px-4 py-2 font-semibold hover:bg-shell" onClick={refresh}>
            Refresh
          </button>
        </div>

        <h2 className="mt-8 font-bold">Pickup rollups</h2>
        <div className="mt-2 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-shell text-left">
                <th className="p-2">Pickup date</th>
                <th>Orders</th>
                <th>Trays</th>
                <th>Dozens</th>
                <th>Eggs</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(rollup).map(([k, v]) => (
                <tr key={k} className="border-b">
                  <td className="p-2">{k}</td>
                  <td>{v.count}</td>
                  <td>{v.trays}</td>
                  <td>{v.dozens}</td>
                  <td>{v.eggs}</td>
                  <td>${v.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-10 font-bold">All orders</h2>
        <label className="mt-2 block text-sm">
          Filter by pickup date
          <select
            className="mt-1 rounded-lg border border-line px-3 py-2"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {dates.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>

        <OrdersEditTable
          orders={visible}
          onChange={(next) => {
            const merged =
              filter === "All dates" ? next : [...orders.filter((o) => o.pickup_date !== filter), ...next];
            setOrders(merged);
          }}
        />

        <button
          type="button"
          className="mt-4 rounded-xl bg-orange px-6 py-3 font-bold text-cream"
          onClick={save}
        >
          Save changes
        </button>
      </div>
    </AdminShell>
  );
}

function OrdersEditTable({
  orders,
  onChange,
}: {
  orders: OrderRecord[];
  onChange: (o: OrderRecord[]) => void;
}) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-shell text-left">
            {["order_id", "name", "phone", "trays", "dozens", "pickup_date", "status", "total_price"].map((h) => (
              <th key={h} className="p-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((o, idx) => (
            <tr key={o.order_id} className="border-b align-top">
              <td className="p-2">{o.order_id}</td>
              <td>
                <input
                  className="w-full min-w-[6rem] rounded border border-line px-2 py-1"
                  value={o.name}
                  onChange={(e) => {
                    const next = [...orders];
                    next[idx] = { ...o, name: e.target.value };
                    onChange(next);
                  }}
                />
              </td>
              <td className="p-2">{o.phone}</td>
              <td>
                <input
                  type="number"
                  className="w-16 rounded border border-line px-2 py-1"
                  value={o.trays}
                  onChange={(e) => {
                    const trays = Number(e.target.value) || 0;
                    const next = [...orders];
                    next[idx] = {
                      ...o,
                      trays,
                      total_eggs: trays * EGGS_PER_TRAY + o.dozens * EGGS_PER_DOZEN,
                      total_price: trays * PRICE_TRAY + o.dozens * PRICE_DOZEN,
                    };
                    onChange(next);
                  }}
                />
              </td>
              <td>
                <input
                  type="number"
                  className="w-16 rounded border border-line px-2 py-1"
                  value={o.dozens}
                  onChange={(e) => {
                    const dozens = Number(e.target.value) || 0;
                    const next = [...orders];
                    next[idx] = {
                      ...o,
                      dozens,
                      total_eggs: o.trays * EGGS_PER_TRAY + dozens * EGGS_PER_DOZEN,
                      total_price: o.trays * PRICE_TRAY + dozens * PRICE_DOZEN,
                    };
                    onChange(next);
                  }}
                />
              </td>
              <td className="max-w-[10rem] truncate p-2">{o.pickup_date}</td>
              <td>
                <select
                  className="rounded border border-line px-1 py-1"
                  value={o.status}
                  onChange={(e) => {
                    const next = [...orders];
                    next[idx] = { ...o, status: e.target.value };
                    onChange(next);
                  }}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td className="p-2">${o.total_price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}