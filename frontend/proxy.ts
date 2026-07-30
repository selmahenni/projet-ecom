import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

import { SESSION_COOKIE } from "@/lib/admin-auth";

/**
 * Proxy Next.js (ex-`middleware`, renommé en v16) — barrière de sécurité de
 * l'espace d'administration.
 *
 * @description
 * S'exécute côté serveur avant le rendu des routes `/admin/*`. Il **vérifie la
 * signature du JWT de session** (cookie httpOnly posé par le backend Express) à
 * l'aide du secret partagé `AUTH_SECRET` :
 * - une session absente ou invalide (jeton forgé/expiré) sur une page protégée
 *   → redirection vers `/admin/login` (avec `from` pour le retour) ;
 * - un utilisateur déjà connecté qui visite `/admin/login` ou `/admin/setup`
 *   → redirection vers le tableau de bord.
 *
 * Les routes `/admin/login` et `/admin/setup` restent accessibles sans session
 * (connexion et configuration initiale). La barrière échoue **fermée** : sans
 * `AUTH_SECRET` ou en cas d'erreur, l'accès protégé est refusé.
 *
 * @param request - La requête entrante (`NextRequest`).
 * @returns La réponse : redirection si nécessaire, sinon poursuite normale.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  /** Routes de l'espace admin accessibles sans session. */
  const isPublicAdminRoute =
    pathname === "/admin/login" || pathname === "/admin/setup";

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const hasValidSession = await verifySession(token);

  // Déjà connecté sur une page publique (login/setup) → vers le dashboard.
  if (isPublicAdminRoute && hasValidSession) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/admin";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  // Page protégée sans session valide → vers la connexion.
  if (!isPublicAdminRoute && !hasValidSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

/**
 * Vérifie la signature et la validité d'un JWT de session.
 *
 * @param token - Le jeton du cookie (peut être absent).
 * @returns `true` si le jeton est présent, bien signé et non expiré.
 */
async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = process.env.AUTH_SECRET;
  if (!secret) return false; // Fail-closed : pas de secret → pas d'accès.
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

/**
 * Restreint l'exécution du proxy aux seules routes de l'espace administrateur.
 */
export const config = {
  matcher: ["/admin/:path*"],
};
