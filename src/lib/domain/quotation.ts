import { itemTotalCents } from "@/lib/utils";

export type QuotationStatusValue =
  | "DRAFT"
  | "SENT"
  | "VIEWED"
  | "APPROVED"
  | "REJECTED"
  | "EXPIRED";

/** Statuses where the client can still respond. */
export const OPEN_STATUSES: QuotationStatusValue[] = ["SENT", "VIEWED"];

export function isOpenStatus(status: string): boolean {
  return OPEN_STATUSES.includes(status as QuotationStatusValue);
}

export function canEditQuotation(status: string): boolean {
  return status === "DRAFT";
}

export function canRespondToQuotation(status: string): boolean {
  return isOpenStatus(status);
}

export function isFinalStatus(status: string): boolean {
  return status === "APPROVED" || status === "REJECTED" || status === "EXPIRED";
}

export function startOfToday(now: Date = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** A quotation is expired when its validity day is before today. */
export function isExpired(validUntil: Date | null, now: Date = new Date()): boolean {
  if (!validUntil) return false;
  return validUntil < startOfToday(now);
}

/**
 * Totals are always computed on the server; never trust client numbers.
 * Money is integer cents; item quantity has at most 3 decimals and each
 * item total is rounded half-up to the nearest cent.
 */
export function computeTotals<T extends { quantity: string; unitPriceCents: number }>(
  items: T[],
  discountCents: number,
  additionCents: number
) {
  const priced = items.map((item) => ({
    ...item,
    totalCents: itemTotalCents(item.quantity, item.unitPriceCents),
  }));
  const subtotalCents = priced.reduce((sum, item) => sum + item.totalCents, 0);
  const totalCents = Math.max(0, subtotalCents - discountCents + additionCents);
  return { items: priced, subtotalCents, totalCents };
}
