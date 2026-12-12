export type JamProduct = {
  id: string;
  name: string;
  size: string;
  price: number;
  imageSrc: string;
  alt: string;
};

const CDN = "https://cdn.magicpatterns.com/patterns/generated-images";

export const JAMS: JamProduct[] = [
  {
    id: "apricot",
    name: "Apricot Jam",
    size: "350 g",
    price: 12,
    imageSrc: `${CDN}/e70ce9c1-4180-4452-b2a0-8ecb1af8d8af.jpg`,
    alt: "A jar of Beak Pick apricot jam",
  },
  {
    id: "rose",
    name: "Rose Petal Preserve",
    size: "350 g",
    price: 12,
    imageSrc: `${CDN}/615a8776-02d0-4dce-99e0-0244cda4db96.jpg`,
    alt: "A jar of Beak Pick rose petal preserve",
  },
];

export function jamLines(jars: Record<string, number>) {
  return JAMS.filter((j) => (jars[j.id] ?? 0) > 0);
}

export function jamTotal(jars: Record<string, number>) {
  return jamLines(jars).reduce((s, j) => s + j.price * (jars[j.id] ?? 0), 0);
}

export function jarCount(jars: Record<string, number>) {
  return jamLines(jars).reduce((s, j) => s + (jars[j.id] ?? 0), 0);
}

export function jamOrderSummary(jars: Record<string, number>) {
  return jamLines(jars)
    .map((j) => `${jars[j.id]} × ${j.name.toLowerCase()}`)
    .join(" + ");
}