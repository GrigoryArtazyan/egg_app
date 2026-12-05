export const EGGS_PER_TRAY = 30;
export const EGGS_PER_DOZEN = 12;
export const PRICE_TRAY = 22;
export const PRICE_DOZEN = 10;

export type PackId = "tray" | "dozen";

export type Pack = {
  id: PackId;
  name: string;
  count: number;
  price: number;
  note: string;
  /** Product hero image on the shop screen */
  imageSrc: string;
};

export const PACKS: Pack[] = [
  {
    id: "tray",
    name: "Tray",
    count: EGGS_PER_TRAY,
    price: PRICE_TRAY,
    note: "Best value for families & bakers",
    imageSrc:
      "https://cdn.magicpatterns.com/patterns/generated-images/b9500b4e-dac7-44cf-9aaf-70af730ba42d.jpg",
  },
  {
    id: "dozen",
    name: "Dozen",
    count: EGGS_PER_DOZEN,
    price: PRICE_DOZEN,
    note: "Classic carton for the week",
    imageSrc:
      "https://cdn.magicpatterns.com/patterns/generated-images/8c8c81b9-12ca-460d-9b79-28bc754ba667.jpg",
  },
];

export function perEggCents(pack: Pack): string {
  return `${Math.round((pack.price / pack.count) * 100)}¢`;
}

export function cartTotals(trays: number, dozens: number) {
  const totalEggs = trays * EGGS_PER_TRAY + dozens * EGGS_PER_DOZEN;
  const totalPrice = trays * PRICE_TRAY + dozens * PRICE_DOZEN;
  return { totalEggs, totalPrice };
}

export function orderSummary(trays: number, dozens: number): string {
  const parts: string[] = [];
  if (trays) parts.push(`${trays} × tray`);
  if (dozens) parts.push(`${dozens} × dozen`);
  return parts.length ? parts.join(" + ") : "—";
}