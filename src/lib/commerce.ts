export const WHATSAPP_NUMBER = "919644525429";
export const EMI_MIN_PRICE = 3000;
export const EMI_MONTHS = 6;
export const COD_ADVANCE_MINIMUM = 100;

export function getMinimumOrderQuantity(value?: number): number {
  return Number.isFinite(value) && value !== undefined && value >= 1
    ? Math.ceil(value)
    : 1;
}

export function normalizeOrderQuantity(quantity: number, minimum?: number): number {
  return Math.max(
    getMinimumOrderQuantity(minimum),
    Number.isFinite(quantity) ? Math.floor(quantity) : 1,
  );
}

export function getCodAdvanceAmount(total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.min(total, Math.max(COD_ADVANCE_MINIMUM, Math.ceil(total / 2)));
}

/** Indicative monthly instalment (price split evenly, final amount shown at checkout). */
export function emiPerMonth(price: number, months = EMI_MONTHS): number | null {
  if (!Number.isFinite(price) || price < EMI_MIN_PRICE || months < 1) return null;
  return Math.ceil(price / months);
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function productWhatsAppMessage(name: string, url: string): string {
  return `Hi Tinkro, I want to order / know more about "${name}".\n${url}`;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Accepts a valid email or a 10-digit Indian mobile number (optionally +91). */
export function normalizeContact(raw: string): string | null {
  const value = raw.trim();
  if (EMAIL_RE.test(value)) return value.toLowerCase();
  const digits = value.replace(/[\s-]/g, "").replace(/^\+?91/, "");
  if (/^[6-9]\d{9}$/.test(digits)) return digits;
  return null;
}
