import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import {
  SESSION_COOKIE,
  hashPassword,
  verifyPassword,
  signSession,
  sessionCookieOptions,
  toAdminDTO,
} from "../lib/auth";

/**
 * Contrôleur d'authentification : amorçage (premier admin), connexion,
 * déconnexion, session courante et changement de mot de passe.
 */

/** Longueur minimale d'un mot de passe accepté. */
const MIN_PASSWORD_LENGTH = 8;

/** Validation basique d'une adresse e-mail. */
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Établit la session : signe un JWT et pose le cookie httpOnly.
 *
 * @param res - Réponse Express.
 * @param admin - Administrateur authentifié.
 */
function establishSession(res: Response, admin: Parameters<typeof toAdminDTO>[0]): void {
  const token = signSession(admin);
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
}

/**
 * Indique si la plateforme nécessite une configuration initiale (aucun admin).
 *
 * @route GET /api/auth/status
 * @access Public
 */
export const getAuthStatus = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const count = await prisma.admin.count();
    res.status(200).json({ needsSetup: count === 0, adminCount: count });
  } catch (error) {
    console.error("[AuthController] getAuthStatus —", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

/**
 * Crée le tout premier administrateur (rôle OWNER) — uniquement si aucun n'existe.
 *
 * @route POST /api/auth/bootstrap
 * @access Public, mais auto-verrouillé dès qu'un admin existe.
 */
export const bootstrapFirstAdmin = async (
  req: Request<unknown, unknown, { email?: string; name?: string; password?: string }>,
  res: Response,
): Promise<void> => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const name = req.body.name?.trim();
    const password = req.body.password ?? "";

    const count = await prisma.admin.count();
    if (count > 0) {
      res.status(403).json({
        message: "La configuration initiale est déjà effectuée.",
      });
      return;
    }
    if (!email || !isValidEmail(email))
      return void res.status(400).json({ message: "E-mail invalide." });
    if (!name)
      return void res.status(400).json({ message: "Le nom est requis." });
    if (password.length < MIN_PASSWORD_LENGTH)
      return void res.status(400).json({
        message: `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`,
      });

    const admin = await prisma.admin.create({
      data: {
        email,
        name,
        passwordHash: await hashPassword(password),
        role: "OWNER",
        lastLoginAt: new Date(),
      },
    });

    establishSession(res, admin);
    res.status(201).json(toAdminDTO(admin));
  } catch (error) {
    console.error("[AuthController] bootstrapFirstAdmin —", error);
    res.status(500).json({ message: "Erreur lors de la configuration initiale." });
  }
};

/**
 * Authentifie un administrateur et ouvre une session.
 *
 * @route POST /api/auth/login
 * @access Public
 */
export const login = async (
  req: Request<unknown, unknown, { email?: string; password?: string }>,
  res: Response,
): Promise<void> => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password ?? "";

    if (!email || !password) {
      res.status(400).json({ message: "E-mail et mot de passe requis." });
      return;
    }

    const admin = await prisma.admin.findUnique({ where: { email } });
    // Message générique pour ne pas révéler l'existence du compte.
    const invalid = () =>
      res.status(401).json({ message: "Identifiants incorrects." });

    if (!admin || !admin.isActive) return void invalid();
    const ok = await verifyPassword(password, admin.passwordHash);
    if (!ok) return void invalid();

    const updated = await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    establishSession(res, updated);
    res.status(200).json(toAdminDTO(updated));
  } catch (error) {
    console.error("[AuthController] login —", error);
    res.status(500).json({ message: "Erreur lors de la connexion." });
  }
};

/**
 * Ferme la session (supprime le cookie).
 *
 * @route POST /api/auth/logout
 * @access Public
 */
export const logout = (_req: Request, res: Response): void => {
  const { maxAge: _maxAge, ...clearOptions } = sessionCookieOptions();
  res.clearCookie(SESSION_COOKIE, clearOptions);
  res.status(204).send();
};

/**
 * Retourne l'administrateur actuellement connecté.
 *
 * @route GET /api/auth/me
 * @access Authentifié
 */
export const me = (req: Request, res: Response): void => {
  if (!req.admin) {
    res.status(401).json({ message: "Non authentifié." });
    return;
  }
  res.status(200).json(toAdminDTO(req.admin));
};

/**
 * Change le mot de passe de l'administrateur connecté.
 *
 * @route POST /api/auth/password
 * @access Authentifié
 */
export const changeOwnPassword = async (
  req: Request<unknown, unknown, { currentPassword?: string; newPassword?: string }>,
  res: Response,
): Promise<void> => {
  try {
    const admin = req.admin!;
    const { currentPassword = "", newPassword = "" } = req.body;

    const ok = await verifyPassword(currentPassword, admin.passwordHash);
    if (!ok) {
      res.status(400).json({ message: "Mot de passe actuel incorrect." });
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      res.status(400).json({
        message: `Le nouveau mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`,
      });
      return;
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash: await hashPassword(newPassword) },
    });
    res.status(204).send();
  } catch (error) {
    console.error("[AuthController] changeOwnPassword —", error);
    res.status(500).json({ message: "Erreur lors du changement de mot de passe." });
  }
};
