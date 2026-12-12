import "server-only";
import { prisma } from "@/lib/prisma";

export const ACTIVITY_PAGE_SIZE = 30;

export async function listActivity(userId: string, options: { page?: number } = {}) {
  const { page = 1 } = options;
  const where = { quotation: { userId } };

  const [total, events] = await Promise.all([
    prisma.quotationEvent.count({ where }),
    prisma.quotationEvent.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ACTIVITY_PAGE_SIZE,
      take: ACTIVITY_PAGE_SIZE,
      include: {
        quotation: { select: { id: true, number: true, title: true } },
      },
    }),
  ]);

  return {
    events,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / ACTIVITY_PAGE_SIZE)),
  };
}

export async function getRecentActivity(userId: string, take = 8) {
  return prisma.quotationEvent.findMany({
    where: { quotation: { userId } },
    orderBy: { createdAt: "desc" },
    take,
    include: {
      quotation: { select: { id: true, number: true, title: true } },
    },
  });
}
