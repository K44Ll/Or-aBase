import { describe, expect, it } from "vitest";
import {
  businessProfileInputSchema,
  chatSendSchema,
  customerInputSchema,
  quotationInputSchema,
} from "@/lib/validation";

const baseQuotation = {
  customerId: "cliente-1",
  title: "Projeto",
  description: "",
  issueDate: "2026-06-01",
  validUntil: "2026-06-15",
  notes: "",
  terms: "",
  discountCents: 0,
  additionCents: 0,
  items: [{ name: "Item", quantity: "1", unitPriceCents: 1000 }],
};

describe("quotationInputSchema", () => {
  it("accepts a valid quotation and normalizes values", () => {
    const parsed = quotationInputSchema.parse(baseQuotation);
    expect(parsed.items[0].quantity).toBe("1.000");
    expect(parsed.description).toBeNull();
    expect(parsed.validUntil).toBe("2026-06-15");
  });

  it("accepts comma decimals in quantity", () => {
    const parsed = quotationInputSchema.parse({
      ...baseQuotation,
      items: [{ name: "Item", quantity: "1,5", unitPriceCents: 1000 }],
    });
    expect(parsed.items[0].quantity).toBe("1.500");
  });

  it("rejects an invalid quantity", () => {
    const result = quotationInputSchema.safeParse({
      ...baseQuotation,
      items: [{ name: "Item", quantity: "abc", unitPriceCents: 1000 }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects a quantity with more than 3 decimals", () => {
    const result = quotationInputSchema.safeParse({
      ...baseQuotation,
      items: [{ name: "Item", quantity: "1.2345", unitPriceCents: 1000 }],
    });
    expect(result.success).toBe(false);
  });

  it("requires at least one item", () => {
    const result = quotationInputSchema.safeParse({ ...baseQuotation, items: [] });
    expect(result.success).toBe(false);
  });

  it("rejects validity before issue date", () => {
    const result = quotationInputSchema.safeParse({
      ...baseQuotation,
      validUntil: "2026-05-01",
    });
    expect(result.success).toBe(false);
  });

  it("requires a customer and a title", () => {
    expect(quotationInputSchema.safeParse({ ...baseQuotation, customerId: "" }).success).toBe(false);
    expect(quotationInputSchema.safeParse({ ...baseQuotation, title: "  " }).success).toBe(false);
  });
});

describe("customerInputSchema", () => {
  it("normalizes empty optional fields to null", () => {
    const parsed = customerInputSchema.parse({
      name: "Maria",
      company: "",
      email: "",
      phone: "",
      document: "",
      address: "",
      notes: "",
    });
    expect(parsed.email).toBeNull();
    expect(parsed.company).toBeNull();
  });

  it("rejects invalid e-mail", () => {
    const result = customerInputSchema.safeParse({ name: "Maria", email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it("requires a name", () => {
    const result = customerInputSchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });
});

describe("businessProfileInputSchema", () => {
  it("coerces validity days and validates bounds", () => {
    const parsed = businessProfileInputSchema.parse({ defaultValidityDays: "30" });
    expect(parsed.defaultValidityDays).toBe(30);

    expect(businessProfileInputSchema.safeParse({ defaultValidityDays: 0 }).success).toBe(false);
    expect(businessProfileInputSchema.safeParse({ defaultValidityDays: 500 }).success).toBe(false);
  });
});

describe("chatSendSchema", () => {
  it("accepts a message and trims it", () => {
    const parsed = chatSendSchema.parse({ message: "  Como criar um orçamento?  " });
    expect(parsed.message).toBe("Como criar um orçamento?");
  });

  it("rejects empty and whitespace-only messages", () => {
    expect(chatSendSchema.safeParse({ message: "" }).success).toBe(false);
    expect(chatSendSchema.safeParse({ message: "   " }).success).toBe(false);
  });

  it("rejects messages over 4000 characters", () => {
    expect(chatSendSchema.safeParse({ message: "a".repeat(4001) }).success).toBe(false);
  });

  it("accepts an optional retryUserMessageId", () => {
    expect(chatSendSchema.safeParse({ message: "oi", retryUserMessageId: "msg_1" }).success).toBe(true);
  });
});
