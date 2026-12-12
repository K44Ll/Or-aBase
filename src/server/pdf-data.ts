import "server-only";
import type { QuotationPdfData } from "@/lib/pdf/types";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

type Snapshot = Record<string, string | null | undefined>;

function asSnapshot(value: unknown): Snapshot | null {
  return value && typeof value === "object" ? (value as Snapshot) : null;
}

const include = {
  items: { orderBy: { position: "asc" } },
  customer: true,
  user: { include: { businessProfile: true } },
} satisfies Prisma.QuotationInclude;

type QuotationWithRelations = Prisma.QuotationGetPayload<{ include: typeof include }>;

function toPdfData(quotation: QuotationWithRelations): QuotationPdfData {
  const customerSnap = asSnapshot(quotation.customerSnapshot);
  const businessSnap = asSnapshot(quotation.businessSnapshot);
  const liveBusiness = quotation.user.businessProfile;
  const liveCustomer = quotation.customer;

  const customer =
    customerSnap || liveCustomer
      ? {
          name: customerSnap?.name ?? liveCustomer?.name ?? "Cliente",
          company: customerSnap?.company ?? liveCustomer?.company ?? null,
          email: customerSnap?.email ?? liveCustomer?.email ?? null,
          phone: customerSnap?.phone ?? liveCustomer?.phone ?? null,
          document: customerSnap?.document ?? liveCustomer?.document ?? null,
          address: customerSnap?.address ?? liveCustomer?.address ?? null,
        }
      : null;

  return {
    number: quotation.number,
    title: quotation.title,
    description: quotation.description,
    issueDate: quotation.issueDate,
    validUntil: quotation.validUntil,
    notes: quotation.notes,
    terms: quotation.terms,
    subtotalCents: quotation.subtotalCents,
    discountCents: quotation.discountCents,
    additionCents: quotation.additionCents,
    totalCents: quotation.totalCents,
    items: quotation.items.map((item) => ({
      name: item.name,
      description: item.description,
      unit: item.unit,
      quantity: item.quantity.toString(),
      unitPriceCents: item.unitPriceCents,
      totalCents: item.totalCents,
    })),
    customer,
    business: {
      tradeName: businessSnap?.tradeName ?? liveBusiness?.tradeName ?? quotation.user.name,
      legalName: businessSnap?.legalName ?? liveBusiness?.legalName ?? null,
      email: businessSnap?.email ?? liveBusiness?.email ?? null,
      phone: businessSnap?.phone ?? liveBusiness?.phone ?? null,
      address: businessSnap?.address ?? liveBusiness?.address ?? null,
      document: businessSnap?.document ?? liveBusiness?.document ?? null,
    },
  };
}

export async function getQuotationPdfData(
  userId: string,
  id: string
): Promise<QuotationPdfData | null> {
  const quotation = await prisma.quotation.findFirst({
    where: { id, userId },
    include,
  });
  return quotation ? toPdfData(quotation) : null;
}

export async function getPublicQuotationPdfData(
  token: string
): Promise<QuotationPdfData | null> {
  const record = await prisma.publicQuotationToken.findUnique({
    where: { token },
    select: { revokedAt: true, expiresAt: true, quotationId: true },
  });
  if (!record || record.revokedAt) return null;
  if (record.expiresAt && record.expiresAt < new Date()) return null;

  const quotation = await prisma.quotation.findFirst({
    where: { id: record.quotationId, status: { not: "DRAFT" } },
    include,
  });
  return quotation ? toPdfData(quotation) : null;
}
