export function normalizePhone(raw: string, defaultCountry = "1"): string | null {
  if (!raw?.trim()) return null;
  let digits = raw.trim().replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) {
    digits = "+" + digits.slice(1).replace(/\D/g, "");
    return digits.length >= 11 ? digits : null;
  }
  digits = digits.replace(/\D/g, "");
  if (digits.length === 10) return `+${defaultCountry}${digits}`;
  if (digits.length === 11 && digits.startsWith(defaultCountry)) return `+${digits}`;
  return null;
}

/** Match phones after E.164 normalization, with a last-10-digits fallback for legacy rows. */
export function phonesMatch(a: string, b: string): boolean {
  const na = normalizePhone(a);
  const nb = normalizePhone(b);
  if (na && nb) return na === nb;
  const da = a.replace(/\D/g, "");
  const db = b.replace(/\D/g, "");
  if (da.length >= 10 && db.length >= 10) return da.slice(-10) === db.slice(-10);
  return a.trim() === b.trim();
}