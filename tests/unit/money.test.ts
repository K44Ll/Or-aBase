import { describe, expect, it } from "vitest";
import {
  formatBRL,
  formatDocument,
  formatPhone,
  formatQuantity,
  itemTotalCents,
  parseBRLToCents,
} from "@/lib/utils";

describe("formatBRL", () => {
  it("formats integer cents as Brazilian currency", () => {
    // Intl uses a non-breaking space between the symbol and the value.
    expect(formatBRL(0)).toBe("R$\u00A00,00");
    expect(formatBRL(123456)).toBe("R$\u00A01.234,56");
    expect(formatBRL(150000)).toMatch(/R\$\s1\.500,00/);
  });

  it("handles negative values", () => {
    expect(formatBRL(-2500)).toContain("25,00");
  });
});

describe("parseBRLToCents", () => {
  it("parses pt-BR formatted values", () => {
    expect(parseBRLToCents("1.234,56")).toBe(123456);
    expect(parseBRLToCents("1234,56")).toBe(123456);
    expect(parseBRLToCents("R$ 10")).toBe(1000);
    expect(parseBRLToCents("0,05")).toBe(5);
  });

  it("parses plain decimals and dot-thousands", () => {
    expect(parseBRLToCents("1234.56")).toBe(123456);
    expect(parseBRLToCents("1.234")).toBe(123400);
  });

  it("returns null for invalid input", () => {
    expect(parseBRLToCents("")).toBeNull();
    expect(parseBRLToCents("abc")).toBeNull();
  });
});

describe("itemTotalCents", () => {
  it("multiplies quantity by unit price", () => {
    expect(itemTotalCents("2", 5000)).toBe(10000);
    expect(itemTotalCents("1,5", 10000)).toBe(15000);
  });

  it("rounds half-up to the nearest cent", () => {
    // 1.5 * 3333 = 4999.5 -> 5000
    expect(itemTotalCents("1.5", 3333)).toBe(5000);
    // 0.333 * 1000 = 333
    expect(itemTotalCents("0.333", 1000)).toBe(333);
  });

  it("returns 0 for invalid quantities", () => {
    expect(itemTotalCents("abc", 1000)).toBe(0);
    expect(itemTotalCents("0", 1000)).toBe(0);
  });
});

describe("formatQuantity", () => {
  it("formats with pt-BR decimal comma and at most 3 decimals", () => {
    expect(formatQuantity("1.500")).toBe("1,5");
    expect(formatQuantity("2")).toBe("2");
    expect(formatQuantity("0.333")).toBe("0,333");
  });
});

describe("formatDocument / formatPhone", () => {
  it("masks CPF", () => {
    expect(formatDocument("12345678901")).toBe("123.456.789-01");
  });
  it("masks CNPJ", () => {
    expect(formatDocument("12345678000199")).toBe("12.345.678/0001-99");
  });
  it("masks phone numbers", () => {
    expect(formatPhone("11999990000")).toBe("(11) 99999-0000");
  });
});
