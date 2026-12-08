import { PrismaClient } from "@prisma/client";

// Reuse one connection while developing, because Next.js reloads files often
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;