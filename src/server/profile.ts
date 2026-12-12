import "server-only";
import { prisma } from "@/lib/prisma";

export async function getOrCreateBusinessProfile(userId: string) {
  const existing = await prisma.businessProfile.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.businessProfile.create({ data: { userId } });
}

export async function getBusinessProfile(userId: string) {
  return prisma.businessProfile.findUnique({ where: { userId } });
}

export async function getUserPreference(userId: string) {
  return prisma.userPreference.findUnique({ where: { userId } });
}
