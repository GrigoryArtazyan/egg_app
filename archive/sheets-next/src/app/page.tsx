"use client";

import { MotionConfig } from "framer-motion";
import { Header } from "@/components/Header";
import { PackCard } from "@/components/PackCard";
import { StickyBar } from "@/components/StickyBar";
import { useCart } from "@/context/cart";
import { PACKS, cartTotals } from "@/lib/catalog";

export default function ShopPage() {
  const { trays, dozens, bump } = useCart();
  const { totalEggs, totalPrice } = cartTotals(trays, dozens);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-screen flex-col bg-cream font-sans text-ink">
        <div className="min-h-0 flex-1 overflow-y-auto pb-8">
          <Header />
          <main className="mx-auto max-w-5xl px-5 sm:px-8">
            <section className="pt-6 pb-6 sm:pt-14 sm:pb-8">
              <h1 className="font-display text-[34px] leading-[1.05] text-ink sm:text-6xl">Pre-order fresh eggs</h1>
            </section>
            <section className="grid gap-4 md:grid-cols-2 md:gap-5">
              {PACKS.map((pack) => (
                <PackCard
                  key={pack.id}
                  pack={pack}
                  qty={pack.id === "tray" ? trays : dozens}
                  onAdd={() => bump(pack.id, 1)}
                  onBump={(d) => bump(pack.id, d)}
                />
              ))}
            </section>
          </main>
        </div>
        <StickyBar
          className="relative z-auto"
          subtitle={totalPrice ? `${totalEggs} eggs · choose pickup next` : "Nothing added yet"}
          total={totalPrice}
          label="Pre-order"
          href={totalPrice ? "/checkout" : undefined}
          disabled={!totalPrice}
        />
      </div>
    </MotionConfig>
  );
}