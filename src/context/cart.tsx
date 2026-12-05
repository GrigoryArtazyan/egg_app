"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Cart = { trays: number; dozens: number; jars: Record<string, number> };

type CartCtx = Cart & {
  setQty: (trays: number, dozens: number) => void;
  bump: (id: "tray" | "dozen", delta: number) => void;
  setJar: (id: string, count: number) => void;
  clear: () => void;
  customerName: string;
  customerPhone: string;
  setCustomer: (name: string, phone: string) => void;
};

const CartContext = createContext<CartCtx | null>(null);
const STORAGE_KEY = "egg-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [trays, setTrays] = useState(0);
  const [dozens, setDozens] = useState(0);
  const [jars, setJars] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as Partial<Cart & { customerName: string; customerPhone: string }>;
        setTrays(p.trays ?? 0);
        setDozens(p.dozens ?? 0);
        setJars(p.jars ?? {});
        setCustomerName(p.customerName ?? "");
        setCustomerPhone(p.customerPhone ?? "");
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ trays, dozens, jars, customerName, customerPhone }),
    );
  }, [hydrated, trays, dozens, jars, customerName, customerPhone]);

  const value = useMemo<CartCtx>(
    () => ({
      trays,
      dozens,
      jars,
      setQty: (t, d) => {
        setTrays(Math.max(0, Math.min(9, t)));
        setDozens(Math.max(0, Math.min(9, d)));
      },
      bump: (id, delta) => {
        if (id === "tray") setTrays((n) => Math.max(0, Math.min(9, n + delta)));
        else setDozens((n) => Math.max(0, Math.min(9, n + delta)));
      },
      setJar: (id, count) => {
        setJars((j) => {
          const next = { ...j };
          const n = Math.max(0, Math.min(9, count));
          if (n === 0) delete next[id];
          else next[id] = n;
          return next;
        });
      },
      clear: () => {
        setTrays(0);
        setDozens(0);
        setJars({});
      },
      customerName,
      customerPhone,
      setCustomer: (name, phone) => {
        setCustomerName(name);
        setCustomerPhone(phone);
      },
    }),
    [trays, dozens, jars, customerName, customerPhone],
  );

  if (!hydrated) return null;
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside provider");
  return ctx;
}