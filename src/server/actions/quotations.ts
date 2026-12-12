"use server";

import { Prisma } from "@prisma/client";
import { computeTotals } from "@/lib/domain/quotation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { quotationInputSchema, type QuotationInput } from "@/lib/validation";
import { getBusinessProfile } from "@/server/profile";
import { generatePublicToken } from "@/server/quotations";
import { revalidatePath } from "next/cache";

function parseDate(value: string): Date {
  // Noon keeps the calendar day stable across time zones.
  return new Date(`${value}T12:00:00`);
}

type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

async function prepareQuotation(userId: string, input: QuotationInput) {
  const customer = await prisma.customer.findFirst({
    where: { id: input.customerId, userId, deletedAt: null },
    select: { id: true },
  });
  if (!customer) {
    return { ok: false as const, error: "Selecione um cliente válido." };
  }

  const { items, subtotalCents, totalCents } = computeTotals(
    input.items,
    input.discountCents,
    input.additionCents
  );
  if (input.discountCents > subtotalCents + input.additionCents) {
    return { ok: false as const, error: "O desconto não pode ser maior que o subtotal." };
  }

  return {
    ok: true as const,
    data: {
      customerId: input.customerId,
      title: input.title,
      description: input.description,
      issueDate: parseDate(input.issueDate),
      validUntil: input.validUntil ? parseDate(input.validUntil) : null,
      notes: input.notes,
      terms: input.terms,
      discountCents: input.discountCents,
      additionCents: input.additionCents,
      subtotalCents,
      totalCents,
    },
    items: items.map((item, index) => ({
      position: index,
      name: item.name,
      description: item.description,
      unit: item.unit,
      quantity: new Prisma.Decimal(item.quantity),
      unitPriceCents: item.unitPriceCents,
      totalCents: item.totalCents,
    })),
  };
}

export async function createQuotationAction(input: QuotationInput): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = quotationInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const prepared = await prepareQuotation(user.id, parsed.data);
  if (!prepared.ok) return { ok: false, error: prepared.error };

  const quotation = await prisma.quotation.create({
    data: {
      userId: user.id,
      ...prepared.data,
      items: { create: prepared.items },
      events: { create: { type: "CREATED", userId: user.id } },
    },
    select: { id: true },
  });

  revalidatePath("/orcamentos");
  revalidatePath("/dashboard");
  return { ok: true, data: { id: quotation.id } };
}

export async function updateQuotationAction(input: QuotationInput): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const parsed = quotationInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  if (!parsed.data.id) return { ok: false, error: "Orçamento não identificado." };

  const existing = await prisma.quotation.findFirst({
    where: { id: parsed.data.id, userId: user.id },
    select: { id: true, status: true },
  });
  if (!existing) return { ok: false, error: "Orçamento não encontrado." };
  if (existing.status !== "DRAFT") {
    return { ok: false, error: "Apenas rascunhos podem ser editados. Duplique o orçamento para alterá-lo." };
  }

  const prepared = await prepareQuotation(user.id, parsed.data);
  if (!prepared.ok) return { ok: false, error: prepared.error };

  await prisma.$transaction([
    prisma.quotation.update({
      where: { id: existing.id },
      data: {
        ...prepared.data,
        items: { deleteMany: {}, create: prepared.items },
      },
    }),
    prisma.quotationEvent.create({
      data: { quotationId: existing.id, userId: user.id, type: "UPDATED" },
    }),
  ]);

  revalidatePath("/orcamentos");
  revalidatePath(`/orcamentos/${existing.id}`);
  revalidatePath("/dashboard");
  return { ok: true, data: { id: existing.id } };
}

export async function duplicateQuotationAction(id: string): Promise<ActionResult<{ id: string }>> {
  const user = await requireUser();
  const original = await prisma.quotation.findFirst({
    where: { id, userId: user.id },
    include: { items: { orderBy: { position: "asc" } } },
  });
  if (!original) return { ok: false, error: "Orçamento não encontrado." };

  const copy = await prisma.quotation.create({
    data: {
      userId: user.id,
      customerId: original.customerId,
      title: `${original.title} (cópia)`.slice(0, 160),
      description: original.description,
      issueDate: new Date(),
      validUntil: original.validUntil,
      notes: original.notes,
      terms: original.terms,
      discountCents: original.discountCents,
      additionCents: original.additionCents,
      subtotalCents: original.subtotalCents,
      totalCents: original.totalCents,
      items: {
        create: original.items.map((item) => ({
          position: item.position,
          name: item.name,
          description: item.description,
          unit: item.unit,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          totalCents: item.totalCents,
        })),
      },
      events: { create: { type: "CREATED", userId: user.id } },
    },
    select: { id: true },
  });

  await prisma.quotationEvent.create({
    data: {
      quotationId: original.id,
      userId: user.id,
      type: "DUPLICATED",
      metadata: { copyId: copy.id },
    },
  });

  revalidatePath("/orcamentos");
  return { ok: true, data: { id: copy.id } };
}

export async function setQuotationArchivedAction(id: string, archived: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const quotation = await prisma.quotation.findFirst({
    where: { id, userId: user.id },
    select: { id: true, archivedAt: true },
  });
  if (!quotation) return { ok: false, error: "Orçamento não encontrado." };
  if (archived && quotation.archivedAt) return { ok: true };
  if (!archived && !quotation.archivedAt) return { ok: true };

  await prisma.$transaction([
    prisma.quotation.update({
      where: { id },
      data: { archivedAt: archived ? new Date() : null },
    }),
    prisma.quotationEvent.create({
      data: {
        quotationId: id,
        userId: user.id,
        type: archived ? "ARCHIVED" : "UNARCHIVED",
      },
    }),
  ]);

  revalidatePath("/orcamentos");
  revalidatePath(`/orcamentos/${id}`);
  return { ok: true };
}

export async function deleteQuotationAction(id: string): Promise<ActionResult> {
  const user = await requireUser();
  const quotation = await prisma.quotation.findFirst({
    where: { id, userId: user.id },
    select: { id: true, status: true },
  });
  if (!quotation) return { ok: false, error: "Orçamento não encontrado." };
  if (quotation.status !== "DRAFT") {
    return { ok: false, error: "Apenas rascunhos podem ser excluídos. Arquive os demais para preservar o histórico." };
  }

  await prisma.quotation.delete({ where: { id } });
  revalidatePath("/orcamentos");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function shareQuotationAction(
  id: string
): Promise<ActionResult<{ token: string }>> {
  const user = await requireUser();
  const quotation = await prisma.quotation.findFirst({
    where: { id, userId: user.id },
    include: {
      customer: true,
      publicTokens: { where: { revokedAt: null }, orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!quotation) return { ok: false, error: "Orçamento não encontrado." };
  if (quotation.archivedAt) {
    return { ok: false, error: "Restaure o orçamento antes de compartilhar." };
  }

  const now = new Date();
  let token = quotation.publicTokens[0];

  if (!token) {
    token = await prisma.publicQuotationToken.create({
      data: {
        quotationId: quotation.id,
        token: generatePublicToken(),
        expiresAt: quotation.validUntil,
      },
    });
  }

  if (quotation.status === "DRAFT") {
    const profile = await getBusinessProfile(user.id);
    const validityDays = profile?.defaultValidityDays ?? 15;
    const validUntil =
      quotation.validUntil ??
      new Date(now.getTime() + validityDays * 24 * 60 * 60 * 1000);

    await prisma.$transaction([
      prisma.quotation.update({
        where: { id },
        data: {
          status: "SENT",
          sentAt: now,
          validUntil,
          customerSnapshot: quotation.customer
            ? {
                name: quotation.customer.name,
                company: quotation.customer.company,
                email: quotation.customer.email,
                phone: quotation.customer.phone,
                document: quotation.customer.document,
                address: quotation.customer.address,
              }
            : undefined,
          businessSnapshot: {
            legalName: profile?.legalName ?? null,
            tradeName: profile?.tradeName ?? user.name,
            email: profile?.email ?? user.email,
            phone: profile?.phone ?? null,
            address: profile?.address ?? null,
            document: profile?.document ?? null,
            logoUrl: profile?.logoUrl ?? null,
          },
        },
      }),
      prisma.quotationEvent.create({
        data: { quotationId: id, userId: user.id, type: "SHARED" },
      }),
      prisma.publicQuotationToken.update({
        where: { id: token.id },
        data: { expiresAt: validUntil },
      }),
    ]);
  }

  revalidatePath("/orcamentos");
  revalidatePath(`/orcamentos/${id}`);
  return { ok: true, data: { token: token.token } };
}

export async function revokeShareTokenAction(id: string, tokenId: string): Promise<ActionResult> {
  const user = await requireUser();
  const token = await prisma.publicQuotationToken.findFirst({
    where: { id: tokenId, revokedAt: null, quotation: { id, userId: user.id } },
    select: { id: true },
  });
  if (!token) return { ok: false, error: "Link não encontrado." };

  await prisma.publicQuotationToken.update({
    where: { id: token.id },
    data: { revokedAt: new Date() },
  });

  revalidatePath(`/orcamentos/${id}`);
  return { ok: true };
}
