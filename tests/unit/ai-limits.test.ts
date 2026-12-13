import { describe, expect, it } from "vitest";
import { AI_DAILY_REQUEST_LIMIT, hasQuota, startOfDaySaoPaulo } from "@/lib/ai/limits";

describe("hasQuota", () => {
  it("allows requests below the limit and blocks at it", () => {
    expect(hasQuota(0)).toBe(true);
    expect(hasQuota(AI_DAILY_REQUEST_LIMIT - 1)).toBe(true);
    expect(hasQuota(AI_DAILY_REQUEST_LIMIT)).toBe(false);
    expect(hasQuota(AI_DAILY_REQUEST_LIMIT + 1)).toBe(false);
    expect(hasQuota(5, 5)).toBe(false);
  });
});

describe("startOfDaySaoPaulo", () => {
  it("returns midnight in São Paulo as UTC", () => {
    // 02:00 UTC = 23:00 do dia anterior em São Paulo.
    expect(startOfDaySaoPaulo(new Date("2026-12-13T02:00:00Z")).toISOString()).toBe("2026-12-12T03:00:00.000Z");
    expect(startOfDaySaoPaulo(new Date("2026-12-13T03:00:00Z")).toISOString()).toBe("2026-12-13T03:00:00.000Z");
    expect(startOfDaySaoPaulo(new Date("2026-12-13T23:59:59Z")).toISOString()).toBe("2026-12-13T03:00:00.000Z");
  });
});
