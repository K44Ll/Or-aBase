"use server";

import { decideByPublicToken } from "@/server/quotations";
import { revalidatePath } from "next/cache";

const attempts = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 10;

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) attempts.clear();
  return recent.length > MAX_ATTEMPTS;
}

export async function respondPublicQuotationAction(
  token: string,
  decision: "APPROVED" | "REJECTED"
) {
  if (!/^[A-Za-z0-9_-]{20,}$/.test(token)) {
    return { ok: false as const, error: "Link inválido." };
  }
  if (decision !== "APPROVED" && decision !== "REJECTED") {
    return { ok: false as const, error: "Resposta inválida." };
  }
  if (isRateLimited(token)) {
    return { ok: false as const, error: "Muitas tentativas. Aguarde um instante e tente novamente." };
  }

  const result = await decideByPublicToken(token, decision);
  if ("error" in result && result.error) {
    return { ok: false as const, error: result.error };
  }

  revalidatePath(`/p`);
  return { ok: true as const };
}
