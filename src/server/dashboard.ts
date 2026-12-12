import "server-only";
import { prisma } from "@/lib/prisma";
import { expireOverdueQuotations, OPEN_STATUSES, startOfToday } from "@/server/quotations";
import { getRecentActivity } from "@/server/events";

export type DashboardRange = "30d" | "90d" | "12m" | "all";

export const RANGE_LABEL: Record<DashboardRange, string> = {
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
  "12m": "Últimos 12 meses",
  all: "Todo o período",
};

function rangeToDate(range: DashboardRange): Date | null {
  const now = new Date();
  if (range === "30d") return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (range === "90d") return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  if (range === "12m") {
    const date = new Date(now);
    date.setFullYear(date.getFullYear() - 1);
    return date;
  }
  return null;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export async function getDashboardData(userId: string, range: DashboardRange = "90d") {
  await expireOverdueQuotations(userId);

  const since = rangeToDate(range);
  const where = {
    userId,
    archivedAt: null,
    ...(since ? { createdAt: { gte: since } } : {}),
  };

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [statusGroups, recentQuotations, recentCustomers, recentEvents, seriesSource, openCount, customersCount] =
    await Promise.all([
      prisma.quotation.groupBy({
        by: ["status"],
        where,
        _count: { _all: true },
        _sum: { totalCents: true },
      }),
      prisma.quotation.findMany({
        where: { userId, archivedAt: null },
        orderBy: { updatedAt: "desc" },
        take: 6,
        include: { customer: { select: { name: true, company: true } } },
      }),
      prisma.customer.findMany({
        where: { userId, deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      getRecentActivity(userId, 8),
      prisma.quotation.findMany({
        where: {
          userId,
          archivedAt: null,
          status: { not: "DRAFT" },
          createdAt: { gte: sixMonthsAgo },
        },
        select: { createdAt: true, totalCents: true, status: true },
      }),
      prisma.quotation.count({ where: { userId, archivedAt: null, status: { in: OPEN_STATUSES } } }),
      prisma.customer.count({ where: { userId, deletedAt: null } }),
    ]);

  const byStatus = new Map(statusGroups.map((group) => [group.status, group]));
  const count = (status: string) => byStatus.get(status as never)?._count._all ?? 0;
  const sum = (status: string) => byStatus.get(status as never)?._sum.totalCents ?? 0;

  const negotiatedCents = statusGroups
    .filter((group) => group.status !== "DRAFT")
    .reduce((total, group) => total + (group._sum.totalCents ?? 0), 0);

  // Monthly series for the last six months.
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(sixMonthsAgo);
    date.setMonth(date.getMonth() + index);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: MONTHS[date.getMonth()],
      created: 0,
      approved: 0,
      valueCents: 0,
    };
  });
  for (const quotation of seriesSource) {
    const key = `${quotation.createdAt.getFullYear()}-${quotation.createdAt.getMonth()}`;
    const month = months.find((entry) => entry.key === key);
    if (!month) continue;
    month.created += 1;
    month.valueCents += quotation.totalCents;
    if (quotation.status === "APPROVED") month.approved += 1;
  }

  const now = startOfToday();
  const expiringSoon = await prisma.quotation.count({
    where: {
      userId,
      archivedAt: null,
      status: { in: OPEN_STATUSES },
      validUntil: { gte: now, lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) },
    },
  });

  return {
    counts: {
      total: statusGroups.reduce((total, group) => total + group._count._all, 0),
      draft: count("DRAFT"),
      open: openCount,
      approved: count("APPROVED"),
      rejected: count("REJECTED"),
      expired: count("EXPIRED"),
    },
    values: {
      negotiatedCents,
      approvedCents: sum("APPROVED"),
      openCents: sum("SENT") + sum("VIEWED"),
    },
    recentQuotations,
    recentCustomers,
    recentEvents,
    months,
    customersCount,
    expiringSoon,
  };
}
