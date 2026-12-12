"use server";

import { customerInputSchema, type CustomerInput } from "@/lib/validation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { revalidatePath } from "next/cache";

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

export async function createCustomerAction(input: CustomerInput) {
  const user = await requireUser();
  const parsed = customerInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const customer = await prisma.customer.create({
    data: { userId: user.id, ...parsed.data },
    select: { id: true },
  });

  revalidatePath("/clientes");
  revalidatePath("/dashboard");
  return { ok: true as const, data: { id: customer.id } };
}

export async function updateCustomerAction(id: string, input: CustomerInput) {
  const user = await requireUser();
  const parsed = customerInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  const existing = await prisma.customer.findFirst({
    where: { id, userId: user.id, deletedAt: null },
    select: { id: true },
  });
  if (!existing) return { ok: false as const, error: "Cliente não encontrado." };

  await prisma.customer.update({ where: { id }, data: parsed.data });

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  return { ok: true as const };
}

export async function deleteCustomerAction(id: string) {
  const user = await requireUser();
  const customer = await prisma.customer.findFirst({
    where: { id, userId: user.id, deletedAt: null },
    select: { id: true },
  });
  if (!customer) return { ok: false as const, error: "Cliente não encontrado." };

  const quotationCount = await prisma.quotation.count({ where: { customerId: id } });

  // Commercial history is preserved: customers with quotations are soft-deleted.
  if (quotationCount > 0) {
    await prisma.customer.update({ where: { id }, data: { deletedAt: new Date() } });
  } else {
    await prisma.customer.delete({ where: { id } });
  }

  revalidatePath("/clientes");
  revalidatePath("/dashboard");
  return { ok: true as const, data: { softDeleted: quotationCount > 0 } };
}
