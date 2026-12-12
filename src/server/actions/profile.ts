"use server";

import { businessProfileInputSchema, type BusinessProfileInput, profileNameSchema } from "@/lib/validation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getOrCreateBusinessProfile } from "@/server/profile";
import { revalidatePath } from "next/cache";

export async function updateBusinessProfileAction(input: BusinessProfileInput) {
  const user = await requireUser();
  const parsed = businessProfileInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await getOrCreateBusinessProfile(user.id);
  await prisma.businessProfile.update({
    where: { userId: user.id },
    data: parsed.data,
  });

  revalidatePath("/configuracoes");
  return { ok: true as const };
}

export async function updateProfileNameAction(name: string) {
  const user = await requireUser();
  const parsed = profileNameSchema.safeParse({ name });
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  revalidatePath("/configuracoes");
  return { ok: true as const };
}
