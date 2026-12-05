/** Parse long pickup date strings saved on orders. */
export function parsePickupLong(value: string): Date | null {
  const d = new Date(value);
  if (!Number.isNaN(d.getTime())) return d;
  return null;
}