import { Request, Response } from "express";
import type { AdminRole } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { hashPassword, toAdminDTO } from "../lib/auth";

/**
 * Contrôleur de gestion de l'équipe (multi-admin). Toutes les actions sont
 * réservées au propriétaire (`OWNER`) via le middleware `requireOwner`.
 *
 * @remarks
 * Des garde-fous empêchent le verrouillage du compte : on ne peut ni supprimer,
 * ni rétrograder, ni désactiver le **dernier propriétaire actif**, ni se
 * rétrograder/désactiver soi-même.
 */

const MIN_PASSWORD_LENGTH = 8;

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Compte les propriétaires actifs (hors un id éventuellement exclu). */
async function countActiveOwners(excludeId?: bigint): Promise<number> {
  return prisma.admin.count({
    where: {
      role: "OWNER",
      isActive: true,
      ...(excludeId !== undefined ? { id: { not: excludeId } } : {}),
    },
  });
}

/**
 * Liste tous les comptes administrateurs.
 *
 * @route GET /api/admins
 * @access OWNER
 */
export const listAdmins = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const admins = await prisma.admin.findMany({ orderBy: { createdAt: "asc" } });
    res.status(200).json(admins.map(toAdminDTO));
  } catch (error) {
    console.error("[AdminController] listAdmins —", error);
    res.status(500).json({ message: "Erreur lors de la récupération de l'équipe." });
  }
};

/**
 * Crée un nouveau compte administrateur (invitation).
 *
 * @route POST /api/admins
 * @access OWNER
 */
export const createAdmin = async (
  req: Request<unknown, unknown, { email?: string; name?: string; password?: string; role?: AdminRole }>,
  res: Response,
): Promise<void> => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const name = req.body.name?.trim();
    const password = req.body.password ?? "";
    const role: AdminRole = req.body.role === "OWNER" ? "OWNER" : "ADMIN";

    if (!email || !isValidEmail(email))
      return void res.status(400).json({ message: "E-mail invalide." });
    if (!name)
      return void res.status(400).json({ message: "Le nom est requis." });
    if (password.length < MIN_PASSWORD_LENGTH)
      return void res.status(400).json({
        message: `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`,
      });

    const existing = await prisma.admin.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ message: "Un compte existe déjà avec cet e-mail." });
      return;
    }

    const admin = await prisma.admin.create({
      data: { email, name, passwordHash: await hashPassword(password), role },
    });
    res.status(201).json(toAdminDTO(admin));
  } catch (error) {
    console.error("[AdminController] createAdmin —", error);
    res.status(500).json({ message: "Erreur lors de la création du compte." });
  }
};

/**
 * Met à jour un compte (nom, rôle, activation).
 *
 * @route PATCH /api/admins/:id
 * @access OWNER
 */
export const updateAdmin = async (
  req: Request<{ id: string }, unknown, { name?: string; role?: AdminRole; isActive?: boolean }>,
  res: Response,
): Promise<void> => {
  try {
    const id = BigInt(req.params.id);
    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) {
      res.status(404).json({ message: "Compte introuvable." });
      return;
    }

    const isSelf = req.admin!.id === id;
    const nextRole = req.body.role;
    const nextActive = req.body.isActive;

    // Garde-fou : ne pas se rétrograder / se désactiver soi-même.
    if (isSelf && ((nextRole && nextRole !== "OWNER") || nextActive === false)) {
      res.status(400).json({
        message: "Vous ne pouvez pas vous rétrograder ni vous désactiver vous-même.",
      });
      return;
    }

    // Garde-fou : préserver au moins un propriétaire actif.
    const demoting = target.role === "OWNER" && nextRole === "ADMIN";
    const deactivating = target.role === "OWNER" && nextActive === false;
    if ((demoting || deactivating) && (await countActiveOwners(id)) === 0) {
      res.status(400).json({
        message: "Impossible : il doit rester au moins un propriétaire actif.",
      });
      return;
    }

    const admin = await prisma.admin.update({
      where: { id },
      data: {
        ...(req.body.name !== undefined ? { name: req.body.name.trim() } : {}),
        ...(nextRole ? { role: nextRole } : {}),
        ...(nextActive !== undefined ? { isActive: nextActive } : {}),
      },
    });
    res.status(200).json(toAdminDTO(admin));
  } catch (error) {
    console.error("[AdminController] updateAdmin —", error);
    res.status(500).json({ message: "Erreur lors de la mise à jour du compte." });
  }
};

/**
 * Réinitialise le mot de passe d'un compte.
 *
 * @route POST /api/admins/:id/password
 * @access OWNER
 */
export const resetAdminPassword = async (
  req: Request<{ id: string }, unknown, { password?: string }>,
  res: Response,
): Promise<void> => {
  try {
    const password = req.body.password ?? "";
    if (password.length < MIN_PASSWORD_LENGTH) {
      res.status(400).json({
        message: `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`,
      });
      return;
    }
    await prisma.admin.update({
      where: { id: BigInt(req.params.id) },
      data: { passwordHash: await hashPassword(password) },
    });
    res.status(204).send();
  } catch (error) {
    console.error("[AdminController] resetAdminPassword —", error);
    res.status(404).json({ message: "Compte introuvable." });
  }
};

/**
 * Supprime (révoque définitivement) un compte administrateur.
 *
 * @route DELETE /api/admins/:id
 * @access OWNER
 */
export const deleteAdmin = async (
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> => {
  try {
    const id = BigInt(req.params.id);
    if (req.admin!.id === id) {
      res.status(400).json({ message: "Vous ne pouvez pas supprimer votre propre compte." });
      return;
    }
    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) {
      res.status(404).json({ message: "Compte introuvable." });
      return;
    }
    if (target.role === "OWNER" && (await countActiveOwners(id)) === 0) {
      res.status(400).json({
        message: "Impossible : il doit rester au moins un propriétaire actif.",
      });
      return;
    }
    await prisma.admin.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error("[AdminController] deleteAdmin —", error);
    res.status(500).json({ message: "Erreur lors de la suppression du compte." });
  }
};
