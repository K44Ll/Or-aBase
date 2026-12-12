import "server-only";
import { prisma } from "@/lib/prisma";

export const CUSTOMERS_PAGE_SIZE = 20;

export async function listCustomers(
  userId: string,
  options: { q?: string; page?: number } = {}
) {
  const { q, page = 1 } = options;
  const where = {
    userId,
    deletedAt: null,
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { company: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, customers] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * CUSTOMERS_PAGE_SIZE,
      take: CUSTOMERS_PAGE_SIZE,
      include: {
        _count: { select: { quotations: true } },
      },
    }),
  ]);

  return {
    customers,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / CUSTOMERS_PAGE_SIZE)),
  };
}

/** All non-deleted customers, for select inputs. */
export async function listCustomerOptions(userId: string) {
  return prisma.customer.findMany({
    where: { userId, deletedAt: null },
    orderBy: { name: "asc" },
    select: { id: true, name: true, company: true },
  });
}

export async function getCustomer(userId: string, id: string) {
  return prisma.customer.findFirst({
    where: { id, userId, deletedAt: null },
  });
}

export async function getCustomerWithQuotations(userId: string, id: string) {
  const customer = await prisma.customer.findFirst({
    where: { id, userId, deletedAt: null },
    include: {
      quotations: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          number: true,
          title: true,
          status: true,
          totalCents: true,
          issueDate: true,
          validUntil: true,
        },
      },
    },
  });
  if (!customer) return null;

  const [all, approved] = await Promise.all([
    prisma.quotation.aggregate({
      where: { customerId: id, userId, archivedAt: null },
      _count: { _all: true },
      _sum: { totalCents: true },
    }),
    prisma.quotation.aggregate({
      where: { customerId: id, userId, status: "APPROVED" },
      _count: { _all: true },
      _sum: { totalCents: true },
    }),
  ]);

  return {
    ...customer,
    stats: {
      count: all._count._all,
      totalCents: all._sum.totalCents ?? 0,
      approvedCount: approved._count._all,
      approvedCents: approved._sum.totalCents ?? 0,
    },
  };
}
