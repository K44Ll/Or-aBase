"use server";

import { isThemeId, THEME_COOKIE } from "@/lib/themes";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function setThemeAction(theme: string) {
  if (!isThemeId(theme)) return { ok: false as const, error: "Tema inválido." };

  const cookieStore = await cookies();
  cookieStore.set(THEME_COOKIE, theme, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  const session = await getSession();
  if (session?.user) {
    await prisma.userPreference.upsert({
      where: { userId: session.user.id },
      create: { userId: session.user.id, theme },
      update: { theme },
    });
    revalidatePath("/configuracoes");
  }

  return { ok: true as const };
}
