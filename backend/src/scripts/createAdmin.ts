import { prisma } from "../lib/prisma";
import { hashPassword } from "../lib/auth";

/**
 * Script d'amorçage du **compte administrateur maître** (white-label / CI/CD).
 *
 * @remarks
 * Alternative non-interactive à l'écran de configuration `/admin/setup`, pratique
 * pour les déploiements automatisés. Lit les identifiants depuis les variables
 * d'environnement puis crée un compte `OWNER` s'il n'en existe pas déjà.
 *
 * Variables : `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` (optionnel).
 *
 * @example
 * ```bash
 * ADMIN_EMAIL=owner@site.com ADMIN_PASSWORD=SuperSecret1 npm run create-admin
 * ```
 */
async function main(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const name = process.env.ADMIN_NAME?.trim() || "Administrateur";

  if (!email || password.length < 8) {
    console.error(
      "❌  Renseignez ADMIN_EMAIL et ADMIN_PASSWORD (≥ 8 caractères).\n" +
        "   Exemple : ADMIN_EMAIL=owner@site.com ADMIN_PASSWORD=Secret123 npm run create-admin",
    );
    process.exit(1);
  }

  const existingOwner = await prisma.admin.findFirst({ where: { role: "OWNER" } });
  if (existingOwner) {
    console.log(`ℹ️   Un propriétaire existe déjà (${existingOwner.email}). Rien à faire.`);
    return;
  }

  const existingEmail = await prisma.admin.findUnique({ where: { email } });
  if (existingEmail) {
    console.error(`❌  Un compte utilise déjà l'e-mail ${email}.`);
    process.exit(1);
  }

  const admin = await prisma.admin.create({
    data: {
      email,
      name,
      passwordHash: await hashPassword(password),
      role: "OWNER",
    },
  });
  console.log(`✅  Propriétaire créé : ${admin.email} (${admin.name}).`);
}

main()
  .catch((error) => {
    console.error("❌  Erreur :", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
