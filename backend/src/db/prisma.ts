import { PrismaClient } from "@prisma/client";
import { env } from "../config/env.js";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: env.DATABASE_URL,
      },
    },
    log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

let pragmaInitPromise: Promise<void> | null = null;

/**
 * Conecta Prisma y aplica PRAGMAs obligatorios para integridad referencial y concurrencia en SQLite.
 */
export function ensureDatabaseReady(): Promise<void> {
  if (!pragmaInitPromise) {
    pragmaInitPromise = (async () => {
      await prisma.$connect();
      await prisma.$queryRawUnsafe("PRAGMA foreign_keys = ON;");
      await prisma.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
      await prisma.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");
      await prisma.$queryRawUnsafe("PRAGMA synchronous = NORMAL;");
    })().catch((err: unknown) => {
      pragmaInitPromise = null;
      throw err;
    });
  }
  return pragmaInitPromise;
}
