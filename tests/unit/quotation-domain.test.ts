import { describe, expect, it } from "vitest";
import {
  canEditQuotation,
  canRespondToQuotation,
  computeTotals,
  isExpired,
  isFinalStatus,
  isOpenStatus,
  startOfToday,
} from "@/lib/domain/quotation";

describe("computeTotals", () => {
  it("sums item totals into the subtotal", () => {
    const result = computeTotals(
      [
        { name: "A", quantity: "2.000", unitPriceCents: 5000 },
        { name: "B", quantity: "1.000", unitPriceCents: 2500 },
      ],
      0,
      0
    );
    expect(result.items.map((item) => item.totalCents)).toEqual([10000, 2500]);
    expect(result.subtotalCents).toBe(12500);
    expect(result.totalCents).toBe(12500);
  });

  it("applies discount and addition", () => {
    const result = computeTotals([{ quantity: "1", unitPriceCents: 10000 }], 1500, 500);
    expect(result.subtotalCents).toBe(10000);
    expect(result.totalCents).toBe(9000);
  });

  it("never goes below zero", () => {
    const result = computeTotals([{ quantity: "1", unitPriceCents: 1000 }], 5000, 0);
    expect(result.totalCents).toBe(0);
  });

  it("keeps item metadata through the calculation", () => {
    const result = computeTotals(
      [{ name: "Serviço", description: "x", unit: "h", quantity: "1.250", unitPriceCents: 8000 }],
      0,
      0
    );
    expect(result.items[0]).toMatchObject({ name: "Serviço", unit: "h", totalCents: 10000 });
  });
});

describe("status rules", () => {
  it("defines open statuses", () => {
    expect(isOpenStatus("SENT")).toBe(true);
    expect(isOpenStatus("VIEWED")).toBe(true);
    expect(isOpenStatus("DRAFT")).toBe(false);
    expect(isOpenStatus("APPROVED")).toBe(false);
  });

  it("only drafts are editable", () => {
    expect(canEditQuotation("DRAFT")).toBe(true);
    expect(canEditQuotation("SENT")).toBe(false);
    expect(canEditQuotation("APPROVED")).toBe(false);
  });

  it("only open quotations can be answered", () => {
    expect(canRespondToQuotation("SENT")).toBe(true);
    expect(canRespondToQuotation("VIEWED")).toBe(true);
    expect(canRespondToQuotation("REJECTED")).toBe(false);
    expect(canRespondToQuotation("EXPIRED")).toBe(false);
  });

  it("detects final statuses", () => {
    expect(isFinalStatus("APPROVED")).toBe(true);
    expect(isFinalStatus("REJECTED")).toBe(true);
    expect(isFinalStatus("EXPIRED")).toBe(true);
    expect(isFinalStatus("SENT")).toBe(false);
  });
});

describe("isExpired", () => {
  const now = new Date("2026-06-15T15:00:00");

  it("is false without a validity date", () => {
    expect(isExpired(null, now)).toBe(false);
  });

  it("is false while the validity day is today", () => {
    expect(isExpired(new Date("2026-06-15T00:00:00"), now)).toBe(false);
  });

  it("is true after the validity day", () => {
    expect(isExpired(new Date("2026-06-14T23:59:00"), now)).toBe(true);
  });

  it("computes the start of the day", () => {
    expect(startOfToday(now)).toEqual(new Date(2026, 5, 15));
  });
});
