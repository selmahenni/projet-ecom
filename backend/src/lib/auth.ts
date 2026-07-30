import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { CookieOptions } from "express";
import type { Admin } from "@prisma/client";

/**
 * Cœur de l'authentification de production : hachage des mots de passe (bcrypt),
 * émission/vérification de jetons de session (JWT) et configuration du cookie.
 *
 * @remarks
 * Toute la configuration sensible provient de variables d'environnement, ce qui
 * rend la plateforme prête pour un déploiement white-label : il suffit de
 * renseigner `AUTH_SECRET` (et éventuellement les options de cookie) pour
 * disposer d'une authentification opérationnelle.
 */

/** Nom du cookie de session (partagé avec le proxy Next.js). */
export const SESSION_COOKIE = "admin_session";

/** Nombre de tours de sel bcrypt (coût de hachage). */
const BCRYPT_ROUNDS = 12;

/**
 * Secret de signature des JWT. **Obligatoire** : l'application refuse de démarrer
 * sans lui, afin d'éviter tout secret par défaut faible en production.
 */
export const AUTH_SECRET: string = (() => {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "[Auth] AUTH_SECRET manquant ou trop court (≥ 16 caractères requis). " +
        "Définissez-le dans votre fichier .env.",
    );
  }
  return secret;
})();

/** Durée de vie de la session, en jours (par défaut 7). */
const SESSION_TTL_DAYS = Number(process.env.SESSION_TTL_DAYS ?? "7");

/** Charge utile encodée dans le JWT de session. */
export interface SessionPayload {
  /** Identifiant de l'administrateur (string, car `BigInt` non sérialisable). */
  sub: string;
  email: string;
  role: Admin["role"];
}

/** Représentation publique d'un administrateur (sans le hash du mot de passe). */
export interface AdminDTO {
  id: string;
  email: string;
  name: string;
  role: Admin["role"];
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

/**
 * Hache un mot de passe en clair avec bcrypt.
 *
 * @param plain - Mot de passe en clair.
 * @returns Le hash à stocker en base.
 */
export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

/**
 * Vérifie un mot de passe en clair face à son hash.
 *
 * @param plain - Mot de passe saisi.
 * @param hash  - Hash stocké en base.
 * @returns `true` si le mot de passe correspond.
 */
export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * Signe un JWT de session pour un administrateur.
 *
 * @param admin - L'administrateur authentifié.
 * @returns Le jeton signé.
 */
export function signSession(admin: Admin): string {
  const payload: SessionPayload = {
    sub: admin.id.toString(),
    email: admin.email,
    role: admin.role,
  };
  return jwt.sign(payload, AUTH_SECRET, {
    // Exprimé en secondes pour éviter les frictions de typage de `expiresIn`.
    expiresIn: SESSION_TTL_DAYS * 24 * 60 * 60,
  });
}

/**
 * Vérifie et décode un JWT de session.
 *
 * @param token - Le jeton à vérifier.
 * @returns La charge utile si valide, sinon `null`.
 */
export function verifySession(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, AUTH_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Options du cookie de session, pilotées par l'environnement pour le white-label.
 *
 * @remarks
 * - `COOKIE_SECURE=true` en HTTPS (production).
 * - `COOKIE_SAMESITE` : `lax` (défaut) en mono-domaine ; `none` si le front et
 *   l'API sont sur des domaines réellement différents (requiert `secure`).
 * - `COOKIE_DOMAIN` : domaine parent partagé (ex. `.maboutique.com`) en production.
 *
 * @returns Les options prêtes pour `res.cookie()`.
 */
export function sessionCookieOptions(): CookieOptions {
  const sameSite = (process.env.COOKIE_SAMESITE ?? "lax") as
    | "lax"
    | "strict"
    | "none";
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite,
    domain: process.env.COOKIE_DOMAIN || undefined,
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

/** Convertit un administrateur Prisma en DTO public (sans hash). */
export function toAdminDTO(admin: Admin): AdminDTO {
  return {
    id: admin.id.toString(),
    email: admin.email,
    name: admin.name,
    role: admin.role,
    isActive: admin.isActive,
    createdAt: admin.createdAt.toISOString(),
    lastLoginAt: admin.lastLoginAt ? admin.lastLoginAt.toISOString() : null,
  };
}
