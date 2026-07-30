/**
 * Constantes et types partagés de l'authentification administrateur.
 *
 * @remarks
 * L'authentification est désormais assurée par le backend Express (mots de passe
 * hachés + JWT en cookie httpOnly). Ce module ne contient plus de logique mock :
 * seulement le nom du cookie de session (lu par `proxy.ts`) et les types du
 * domaine « compte administrateur ».
 */

/** Nom du cookie de session (posé par le backend, lu par le proxy Next.js). */
export const SESSION_COOKIE = "admin_session";

/** Rôle d'un administrateur. `OWNER` = compte maître (gère l'équipe). */
export type AdminRole = "OWNER" | "ADMIN";

/** Représentation publique d'un administrateur (renvoyée par l'API). */
export interface Admin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

/** Réponse de l'endpoint `/api/auth/status`. */
export interface AuthStatus {
  needsSetup: boolean;
  adminCount: number;
}
