import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

/** Neon endort la base après cinq minutes sans visite : on lui laisse le temps de se réveiller. */
function databaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url || /[?&]connect_timeout=/.test(url)) return url;
  return `${url}${url.includes('?') ? '&' : '?'}connect_timeout=15&pool_timeout=20`;
}

function connect(): PrismaClient {
  const url = databaseUrl();
  return new PrismaClient({
    ...(url && { datasourceUrl: url }),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

export const prisma = globalForPrisma.prisma ?? connect();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
