import "server-only";

import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import { getDatabaseEnvironment } from "./env";

let prismaInstance: PrismaClient | null = null;

function createPrismaClient(): PrismaClient {
  const { databaseUrl } = getDatabaseEnvironment();
  const parsed = new URL(databaseUrl);

  const adapter = new PrismaMariaDb({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: parsed.pathname.replace(/^\/+/, ""),
  });

  return new PrismaClient({ adapter });
}

/**
 * Singleton Prisma client for server-side use.
 * Reuses a single instance across requests in development.
 */
export function getPrismaClient(): PrismaClient {
  if (prismaInstance) {
    return prismaInstance;
  }
  prismaInstance = createPrismaClient();
  return prismaInstance;
}

export const prisma = getPrismaClient();

/**
 * Disconnect the singleton. Intended for tests and graceful shutdown.
 */
export async function disconnectPrisma(): Promise<void> {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
  }
}
