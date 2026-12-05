"use client";

import { useEffect, useState } from "react";
import { EGGS_PER_DOZEN, EGGS_PER_TRAY, PRICE_DOZEN, PRICE_TRAY } from "@/lib/catalog";
import type { OrderRecord } from "@/lib/storage";

const STATUSES = ["pending", "confirmed", "picked_up", "cancelled"];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All dates");

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((r) => {
        setAuthed(r.ok);
        if (r.ok) return refresh();
      })
      .catch(() => setAuthed(false));
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError("Incorrect password.");
      return;
    }
    setAuthed(true);
    await refresh();
  }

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

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm px-5 py-16">
        <h1 className="font-display text-3xl">Admin</h1>
        <form onSubmit={login} className="mt-6 grid gap-3">
          <input
            type="password"
            placeholder="Admin password"
            className="rounded-xl border-2 border-line px-4 py-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-clay text-sm">{error}</p>}
          <button type="submit" className="rounded-xl bg-ink py-3 font-bold text-cream">
            Sign in
          </button>
        </form>
      </div>
    );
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
    <div className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Admin</h1>
        <div className="flex gap-2">
          <button type="button" className="rounded-lg border px-3 py-2" onClick={refresh}>
            Refresh
          </button>
          <button type="button" className="rounded-lg border px-3 py-2" onClick={logout}>
            Log out
          </button>
        </div>
      </div>

      <h2 className="mt-8 font-bold">Pickup rollups</h2>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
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

      <h2 className="mt-10 font-bold">Orders</h2>
      <label className="mt-2 block text-sm">
        Filter by pickup date
        <select
          className="mt-1 rounded border px-2 py-1"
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
          const merged = filter === "All dates" ? next : [...orders.filter((o) => o.pickup_date !== filter), ...next];
          setOrders(merged);
        }}
      />

      <button type="button" className="mt-4 rounded-xl bg-orange px-6 py-3 font-bold text-white" onClick={save}>
        Save changes
      </button>
    </div>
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
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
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
                  className="w-full min-w-[6rem] border px-1"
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
                  className="w-16 border px-1"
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
                  className="w-16 border px-1"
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
              <td className="p-2 max-w-[10rem] truncate">{o.pickup_date}</td>
              <td>
                <select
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