import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';
import { logger } from './logger.js';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.isProd ? ['error'] : ['warn', 'error'],
  });

if (!env.isProd) globalForPrisma.prisma = prisma;

/** True when a real database connection answered. The API degrades to seed data when false. */
export async function databaseHealthy(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

let cachedHealth: { ok: boolean; at: number } | null = null;

export async function databaseHealthyCached(ttlMs = 15_000): Promise<boolean> {
  const now = Date.now();
  if (cachedHealth && now - cachedHealth.at < ttlMs) return cachedHealth.ok;
  const ok = await databaseHealthy();
  cachedHealth = { ok, at: now };
  if (!ok) logger.warn('Database unreachable — serving bundled seed content');
  return ok;
}
