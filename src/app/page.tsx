"use client";

import { Header } from "@/components/Header";
import { PackCard } from "@/components/PackCard";
import { StickyBar } from "@/components/StickyBar";
import { useCart } from "@/context/cart";
import { PACKS, cartTotals } from "@/lib/catalog";

export default function ShopPage() {
  const { trays, dozens, bump } = useCart();
  const { totalEggs, totalPrice } = cartTotals(trays, dozens);

  return (
    <div className="flex min-h-screen flex-col pb-28">
      <Header />
      <main className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <h1 className="font-display pt-2 text-[34px] leading-[1.05] sm:pt-6 sm:text-6xl">Pre-order fresh eggs</h1>
        <section className="mt-6 grid gap-4 md:grid-cols-2 md:gap-5">
          {PACKS.map((pack) => (
            <PackCard
              key={pack.id}
              pack={pack}
              qty={pack.id === "tray" ? trays : dozens}
              imageSrc={pack.id === "tray" ? "/img/tray_eggs_image.png" : "/img/eggs_the_best_720.png"}
              onAdd={() => bump(pack.id, 1)}
              onBump={(d) => bump(pack.id, d)}
            />
          ))}
        </section>
      </main>
      <StickyBar
        subtitle={totalPrice ? `${totalEggs} eggs · choose pickup next` : "Nothing added yet"}
        total={totalPrice}
        label="🧺 Pre-order"
        href={totalPrice ? "/checkout" : undefined}
        disabled={!totalPrice}
      />
    </div>
  );
}