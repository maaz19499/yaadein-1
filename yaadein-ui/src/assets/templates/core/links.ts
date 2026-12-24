/**
 * Returns a safe https link for a venue.
 * Only https:// URLs are passed through. Anything else (including http://,
 * javascript: and data: strings) is treated as plain search text.
 */
export function buildMapsLink(queryOrUrl: string): string {
  const value = queryOrUrl.trim();
  if (/^https:\/\//i.test(value)) {
    return value;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`;
}


/**
 * Builds a wa.me link from a user-typed phone number.
 * Returns null when the number is missing or not plausible.
 * A bare 10-digit number is assumed to be Indian and gets the 91 prefix.
 */
export function buildWhatsAppLink(number: string | undefined, message: string): string | null {
  const digits = (number ?? "").replace(/\D/g, "").replace(/^0+/, "");
  const full = digits.length === 10 ? `91${digits}` : digits;
  if (full.length < 11 || full.length > 15) return null;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}