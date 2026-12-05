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