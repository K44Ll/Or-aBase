import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
try {
  await prisma.$queryRaw`SELECT 1`;
  console.log("Database reachable.");
  process.exit(0);
} catch (error) {
  console.error("Database unreachable:", error.message);
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
