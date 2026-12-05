import { Minus, Plus } from "lucide-react";
import type { Pack } from "@/lib/catalog";
import { perEggCents } from "@/lib/catalog";
import { PackPhoto } from "@/components/PackPhoto";

type Props = {
  pack: Pack;
  qty: number;
  onAdd: () => void;
  onBump: (delta: number) => void;
};

export function PackCard({ pack, qty, onAdd, onBump }: Props) {
  const active = qty > 0;
  const best = pack.id === "tray";

  return (
    <article
      className={`relative grid grid-rows-[auto_1fr_auto] rounded-2xl border-2 bg-paper p-4 transition-[border-color,box-shadow] duration-150 ease-out sm:p-6 ${
        active ? "border-ink shadow-[4px_4px_0_var(--color-ink)]" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-3xl leading-none">{pack.name}</h2>
            {best && (
              <span className="rounded-full bg-yolk px-2.5 py-0.5 text-xs font-bold text-ink">Best value</span>
            )}
          </div>
          <p className="mt-1 text-sm text-ink-soft sm:text-base">
            {pack.count} eggs · {pack.note}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl leading-none">${pack.price}</p>
          <p className={`mt-1 text-sm font-semibold ${best ? "text-leaf" : "text-ink-soft"}`}>
            {perEggCents(pack)} / egg
          </p>
        </div>
      </div>

      <PackPhoto src={pack.imageSrc} alt={pack.alt} qty={qty} />

      <div className="h-[52px]">
        {qty === 0 ? (
          <button
            type="button"
            onClick={onAdd}
            className="h-full w-full rounded-xl bg-ink px-5 font-semibold whitespace-nowrap text-cream transition-colors duration-150 ease-out hover:bg-ink/90"
          >
            Add {pack.name.toLowerCase()} · ${pack.price}
          </button>
        ) : (
          <div className="flex h-full items-center justify-between gap-4">
            <span className="font-semibold">In your order</span>
            <div className="flex items-center gap-1 rounded-xl border-2 border-ink">
              <button
                type="button"
                className="p-3 transition-colors duration-150 hover:bg-cream"
                onClick={() => onBump(-1)}
                aria-label="Remove one"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-display w-8 text-center text-xl">{qty}</span>
              <button
                type="button"
                className="p-3 transition-colors duration-150 hover:bg-cream"
                onClick={() => onBump(1)}
                aria-label="Add one"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}