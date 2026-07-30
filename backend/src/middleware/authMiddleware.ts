import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { SESSION_COOKIE, verifySession } from "../lib/auth";

/**
 * Middlewares d'autorisation du back-office.
 */

/**
 * Extrait le jeton de session : d'abord depuis le cookie httpOnly, sinon depuis
 * l'en-tête `Authorization: Bearer <token>` (utile pour les tests/API tierces).
 *
 * @param req - Requête Express.
 * @returns Le jeton brut, ou `null` s'il est absent.
 */
function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[SESSION_COOKIE];
  if (cookieToken) return cookieToken;

  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);

  return null;
}

/**
 * Exige une session valide. Vérifie le JWT, recharge l'administrateur en base
 * (pour refléter une révocation immédiate) et l'attache à `req.admin`.
 *
 * @remarks
 * Recharger l'admin à chaque requête garantit qu'un compte désactivé ou supprimé
 * perd l'accès instantanément, sans attendre l'expiration du jeton.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ message: "Authentification requise." });
    return;
  }

  const payload = verifySession(token);
  if (!payload) {
    res.status(401).json({ message: "Session invalide ou expirée." });
    return;
  }

  const admin = await prisma.admin.findUnique({
    where: { id: BigInt(payload.sub) },
  });
  if (!admin || !admin.isActive) {
    res.status(401).json({ message: "Compte introuvable ou désactivé." });
    return;
  }

  req.admin = admin;
  next();
}

/**
 * Exige que l'administrateur courant soit **OWNER** (compte maître).
 * À chaîner après {@link requireAuth}.
 */
export function requireOwner(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.admin?.role !== "OWNER") {
    res.status(403).json({
      message: "Action réservée au propriétaire du compte.",
    });
    return;
  }
  next();
}
