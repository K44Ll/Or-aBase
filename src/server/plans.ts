import "server-only";
import { PLAN_DEFINITIONS } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export { PLAN_DEFINITIONS } from "@/lib/plans";

export async function ensurePlans() {
  await Promise.all(
    PLAN_DEFINITIONS.map((plan) =>
      prisma.plan.upsert({
        where: { id: plan.id },
        create: {
          id: plan.id,
          name: plan.name,
          priceCents: plan.priceCents,
          limits: plan.limits,
          features: plan.features,
        },
        update: {
          name: plan.name,
          priceCents: plan.priceCents,
          limits: plan.limits,
          features: plan.features,
        },
      })
    )
  );
}

export async function getUserPlan(userId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
    include: { plan: true },
  });
  if (subscription?.status === "ACTIVE") return subscription.plan;
  return prisma.plan.findUnique({ where: { id: "free" } });
}

export async function listPlans() {
  return prisma.plan.findMany({ orderBy: { priceCents: "asc" } });
}
