// prisma.config.ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
    // @ts-ignore : Attente de mise à jour des types Prisma pour directUrl
    directUrl: process.env["DIRECT_DATABASE_URL"], // <-- Ajout indispensable pour Supabase
  },
});
