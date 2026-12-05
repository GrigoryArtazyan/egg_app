import Image from "next/image";
import type { Pack } from "@/lib/catalog";
import { perEggCents } from "@/lib/catalog";

type Props = {
  pack: Pack;
  qty: number;
  imageSrc: string;
  onAdd: () => void;
  onBump: (delta: number) => void;
};

export function PackCard({ pack, qty, imageSrc, onAdd, onBump }: Props) {
  const active = qty > 0;
  const best = pack.id === "tray";

  return (
    <article
      className={`grid grid-rows-[auto_auto_1fr] gap-3 rounded-2xl border-2 bg-paper p-4 sm:p-6 transition-[border-color,box-shadow] ${
        active ? "border-ink shadow-[4px_4px_0_var(--color-ink)]" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl leading-none">
            {pack.name}
            {best && (
              <span className="ml-2 rounded-full bg-yolk px-2.5 py-0.5 align-middle text-xs font-bold">
                Best value
              </span>
            )}
          </h2>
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

      <div className={`overflow-hidden rounded-xl border-2 ${active ? "border-ink" : "border-transparent"}`}>
        <Image src={imageSrc} alt={`${pack.name} of brown eggs`} width={640} height={400} className="aspect-[16/10] w-full object-cover" />
      </div>

      <div className="min-h-[52px]">
        {qty === 0 ? (
          <button
            type="button"
            onClick={onAdd}
            className="h-full w-full rounded-xl bg-ink px-5 py-3 font-semibold text-cream hover:bg-ink/90"
          >
            Add {pack.name.toLowerCase()} · ${pack.price}
          </button>
        ) : (
          <div className="flex h-full items-center justify-between gap-4">
            <span className="font-semibold">In your order</span>
            <div className="flex items-center gap-1 rounded-xl border-2 border-ink">
              <button type="button" className="p-3 hover:bg-cream" onClick={() => onBump(-1)} aria-label="Remove one">
                −
              </button>
              <span className="font-display w-8 text-center text-xl">{qty}</span>
              <button type="button" className="p-3 hover:bg-cream" onClick={() => onBump(1)} aria-label="Add one">
                +
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}