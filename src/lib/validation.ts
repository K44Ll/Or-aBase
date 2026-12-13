import { z } from "zod";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Máximo de ${max} caracteres.`)
    .optional()
    .transform((value) => (value ? value : null));
}

function optionalEmail() {
  return z
    .string()
    .trim()
    .max(160, "Máximo de 160 caracteres.")
    .refine((value) => !value || EMAIL_RE.test(value), "Informe um e-mail válido.")
    .optional()
    .transform((value) => (value ? value.toLowerCase() : null));
}

function optionalDocument() {
  return z
    .string()
    .trim()
    .max(20)
    .optional()
    .transform((value) => (value ? value : null))
    .refine((value) => value === null || /^[\d./-]+$/.test(value), "Documento inválido.");
}

/* ------------------------------------------------------------------ */
/* Customers                                                           */
/* ------------------------------------------------------------------ */

export const customerInputSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do cliente.").max(120),
  company: optionalText(120),
  email: optionalEmail(),
  phone: optionalText(24),
  document: optionalDocument(),
  address: optionalText(300),
  notes: optionalText(2000),
});

export type CustomerInput = z.infer<typeof customerInputSchema>;

/* ------------------------------------------------------------------ */
/* Business profile                                                    */
/* ------------------------------------------------------------------ */

export const businessProfileInputSchema = z.object({
  legalName: optionalText(160),
  tradeName: optionalText(120),
  email: optionalEmail(),
  phone: optionalText(24),
  address: optionalText(300),
  document: optionalDocument(),
  defaultValidityDays: z.coerce.number().int().min(1).max(365),
  defaultNotes: optionalText(4000),
  defaultTerms: optionalText(4000),
});

export type BusinessProfileInput = z.infer<typeof businessProfileInputSchema>;

/* ------------------------------------------------------------------ */
/* Quotations                                                          */
/* ------------------------------------------------------------------ */

export const MAX_QUANTITY = 1_000_000;
export const MAX_UNIT_PRICE_CENTS = 100_000_000; // R$ 1.000.000,00 per unit

function parseQuantity(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,3})?$/.test(normalized)) return null;
  const quantity = Number(normalized);
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > MAX_QUANTITY) return null;
  return quantity;
}

export const quotationItemInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Informe o nome do item.").max(160),
  description: optionalText(500),
  unit: optionalText(24),
  quantity: z
    .string()
    .transform((value, ctx) => {
      const parsed = parseQuantity(value);
      if (parsed === null) {
        ctx.addIssue({
          code: "custom",
          message: "Quantidade inválida (use até 3 casas decimais).",
        });
        return z.NEVER;
      }
      return parsed.toFixed(3);
    }),
  unitPriceCents: z
    .number()
    .int()
    .min(0, "Valor unitário inválido.")
    .max(MAX_UNIT_PRICE_CENTS, "Valor unitário acima do limite."),
});

export const quotationInputSchema = z
  .object({
    id: z.string().optional(),
    customerId: z.string().min(1, "Selecione um cliente."),
    title: z.string().trim().min(1, "Informe um título.").max(160),
    description: optionalText(2000),
    issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data de emissão inválida."),
    validUntil: z
      .string()
      .trim()
      .refine(
        (value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value),
        "Data de validade inválida."
      )
      .transform((value) => (value ? value : null)),
    notes: optionalText(4000),
    terms: optionalText(4000),
    discountCents: z.number().int().min(0).max(1_000_000_000).default(0),
    additionCents: z.number().int().min(0).max(1_000_000_000).default(0),
    items: z
      .array(quotationItemInputSchema)
      .min(1, "Adicione pelo menos um item.")
      .max(100, "Limite de 100 itens por orçamento."),
  })
  .refine(
    (data) => {
      if (!data.validUntil || !data.issueDate) return true;
      return data.validUntil >= data.issueDate;
    },
    { message: "A validade não pode ser anterior à emissão.", path: ["validUntil"] }
  );

export type QuotationInput = z.infer<typeof quotationInputSchema>;
export type QuotationItemInput = z.infer<typeof quotationItemInputSchema>;

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */

export const profileNameSchema = z.object({
  name: z.string().trim().min(1, "Informe seu nome.").max(120),
});

/* ------------------------------------------------------------------ */
/* AI chat                                                             */
/* ------------------------------------------------------------------ */

export const MAX_CHAT_MESSAGE_LENGTH = 4000;

export const chatSendSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Escreva uma mensagem.")
    .max(MAX_CHAT_MESSAGE_LENGTH, `Máximo de ${MAX_CHAT_MESSAGE_LENGTH} caracteres.`),
  retryUserMessageId: z.string().min(1).max(64).optional(),
});

export type ChatSendInput = z.infer<typeof chatSendSchema>;
