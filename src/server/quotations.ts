import "server-only";
import { Prisma, QuotationStatus } from "@prisma/client";
import {
  OPEN_STATUSES,
  startOfToday,
} from "@/lib/domain/quotation";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "node:crypto";

export { OPEN_STATUSES, startOfToday } from "@/lib/domain/quotation";

export const QUOTATIONS_PAGE_SIZE = 15;

export const STATUS_LABEL: Record<QuotationStatus, string> = {
  DRAFT: "Rascunho",
  SENT: "Enviado",
  VIEWED: "Visualizado",
  APPROVED: "Aprovado",
  REJECTED: "Rejeitado",
  EXPIRED: "Expirado",
};

/* ------------------------------------------------------------------ */
/* Reads                                                               */
/* ------------------------------------------------------------------ */

export async function listQuotations(
  userId: string,
  options: {
    q?: string;
    status?: QuotationStatus;
    page?: number;
    archived?: boolean;
    sort?: "recent" | "value" | "validity";
  } = {}
) {
  const { q, status, page = 1, archived = false, sort = "recent" } = options;

  const where: Prisma.QuotationWhereInput = {
    userId,
    archivedAt: archived ? { not: null } : null,
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            ...(/^\d+$/.test(q) ? [{ number: Number(q) }] : []),
            { customer: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [total, quotations] = await Promise.all([
    prisma.quotation.count({ where }),
    prisma.quotation.findMany({
      where,
      orderBy:
        sort === "value"
          ? { totalCents: "desc" }
          : sort === "validity"
            ? { validUntil: { sort: "asc", nulls: "last" } }
            : { createdAt: "desc" },
      skip: (page - 1) * QUOTATIONS_PAGE_SIZE,
      take: QUOTATIONS_PAGE_SIZE,
      include: {
        customer: { select: { id: true, name: true, company: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);

  return {
    quotations,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / QUOTATIONS_PAGE_SIZE)),
  };
}

export async function getQuotation(userId: string, id: string) {
  return prisma.quotation.findFirst({
    where: { id, userId },
    include: {
      customer: true,
      items: { orderBy: { position: "asc" } },
      events: { orderBy: { createdAt: "desc" }, take: 30 },
      publicTokens: {
        where: { revokedAt: null },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
}

/** Expires open quotations whose validity has passed. Idempotent. */
export async function expireOverdueQuotations(userId: string) {
  const overdue = await prisma.quotation.findMany({
    where: {
      userId,
      status: { in: OPEN_STATUSES },
      validUntil: { lt: startOfToday() },
      archivedAt: null,
    },
    select: { id: true },
  });
  if (overdue.length === 0) return;
  await prisma.$transaction([
    prisma.quotation.updateMany({
      where: { id: { in: overdue.map((item) => item.id) }, status: { in: OPEN_STATUSES } },
      data: { status: "EXPIRED" },
    }),
    prisma.quotationEvent.createMany({
      data: overdue.map((item) => ({
        quotationId: item.id,
        type: "EXPIRED" as const,
        metadata: { reason: "validity" },
      })),
    }),
  ]);
}

export async function getActiveShareToken(quotationId: string) {
  return prisma.publicQuotationToken.findFirst({
    where: { quotationId, revokedAt: null },
    orderBy: { createdAt: "desc" },
  });
}

/* ------------------------------------------------------------------ */
/* Public quotation access (token is the capability)                   */
/* ------------------------------------------------------------------ */

export async function getPublicQuotation(token: string) {
  const record = await prisma.publicQuotationToken.findUnique({
    where: { token },
    select: {
      id: true,
      revokedAt: true,
      expiresAt: true,
      quotation: {
        select: {
          id: true,
          number: true,
          title: true,
          description: true,
          status: true,
          issueDate: true,
          validUntil: true,
          notes: true,
          terms: true,
          subtotalCents: true,
          discountCents: true,
          additionCents: true,
          totalCents: true,
          viewedAt: true,
          approvedAt: true,
          rejectedAt: true,
          customerSnapshot: true,
          businessSnapshot: true,
          customer: {
            select: { name: true, company: true, email: true, phone: true, document: true },
          },
          user: {
            select: {
              name: true,
              businessProfile: {
                select: {
                  legalName: true,
                  tradeName: true,
                  email: true,
                  phone: true,
                  address: true,
                  document: true,
                  logoUrl: true,
                },
              },
            },
          },
          items: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              name: true,
              description: true,
              unit: true,
              quantity: true,
              unitPriceCents: true,
              totalCents: true,
            },
          },
        },
      },
    },
  });

  if (!record || record.revokedAt) return null;
  if (record.expiresAt && record.expiresAt < new Date()) return null;
  return record.quotation;
}

export async function recordPublicView(token: string) {
  const record = await prisma.publicQuotationToken.findUnique({
    where: { token },
    select: { quotationId: true, quotation: { select: { status: true, viewedAt: true } } },
  });
  if (!record) return;
  if (record.quotation.status !== "SENT" || record.quotation.viewedAt) return;

  const updated = await prisma.quotation.updateMany({
    where: { id: record.quotationId, status: "SENT", viewedAt: null },
    data: { status: "VIEWED", viewedAt: new Date() },
  });
  if (updated.count > 0) {
    await prisma.quotationEvent.create({
      data: {
        quotationId: record.quotationId,
        type: "VIEWED",
        metadata: { source: "public-link" },
      },
    });
  }
}

export async function decideByPublicToken(
  token: string,
  decision: "APPROVED" | "REJECTED"
) {
  return prisma.$transaction(async (tx) => {
    const record = await tx.publicQuotationToken.findUnique({
      where: { token },
      include: {
        quotation: {
          select: { id: true, status: true, validUntil: true },
        },
      },
    });

    if (!record || record.revokedAt) {
      return { error: "Este link não é válido." };
    }
    if (record.expiresAt && record.expiresAt < new Date()) {
      return { error: "Este link expirou." };
    }

    const quotation = record.quotation;
    if (!OPEN_STATUSES.includes(quotation.status)) {
      return { error: "Este orçamento já foi decidido ou não está disponível para resposta." };
    }
    if (quotation.validUntil && quotation.validUntil < startOfToday()) {
      await tx.quotation.updateMany({
        where: { id: quotation.id, status: { in: OPEN_STATUSES } },
        data: { status: "EXPIRED" },
      });
      return { error: "Este orçamento expirou." };
    }

    const now = new Date();
    const updated = await tx.quotation.updateMany({
      where: { id: quotation.id, status: { in: OPEN_STATUSES } },
      data:
        decision === "APPROVED"
          ? { status: "APPROVED", approvedAt: now }
          : { status: "REJECTED", rejectedAt: now },
    });

    if (updated.count === 0) {
      return { error: "Este orçamento já foi decidido." };
    }

    await tx.quotationEvent.create({
      data: {
        quotationId: quotation.id,
        type: decision,
        metadata: { source: "public-link" },
      },
    });

    return { success: true as const };
  });
}

export function generatePublicToken(): string {
  return randomBytes(32).toString("base64url");
}
