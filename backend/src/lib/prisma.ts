import dotenv from "dotenv";
import { Pool } from "pg";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

dotenv.config();

/**
 * Variable globale utilisée pour stocker l'instance PrismaClient en développement.
 * Cela évite la création de multiples connexions lors du hot-reload de tsx.
 */
declare const globalThis: {
  prisma?: PrismaClient;
} & typeof global;

/**
 * Instance unique et réutilisable du client Prisma, configurée avec
 * l'adapteur PostgreSQL (`@prisma/adapter-pg`) requis par Prisma 7+.
 *
 * @description
 * En environnement de **développement**, l'instance est stockée sur `globalThis`
 * afin de survivre aux rechargements à chaud (hot-reload) de `tsx`.
 * En **production**, une nouvelle instance est simplement créée au démarrage du processus.
 *
 * L'adapteur `PrismaPg` remplace le moteur binaire natif et communique
 * directement avec PostgreSQL via le driver `pg`, conformément à
 * l'architecture « Client Engine » de Prisma 7.
 *
 * @example
 * ```ts
 * import { prisma } from "../lib/prisma";
 *
 * const users = await prisma.user.findMany();
 * ```
 */
function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "[Prisma] La variable d'environnement DATABASE_URL est manquante."
    );
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
}

const prisma: PrismaClient = globalThis.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = prisma;
}

export { prisma };
