/**
 * Client HTTP minimal vers l'API Express.
 *
 * @remarks
 * L'URL de base est lue depuis `NEXT_PUBLIC_API_URL` (voir `.env.local`),
 * avec repli sur `http://localhost:3001/api` en développement.
 */

/** URL de base de l'API backend. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

/** Erreur d'API enrichie du code de statut HTTP. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Effectue une requête JSON vers l'API et renvoie le corps désérialisé.
 *
 * @typeParam T - Type attendu du corps de réponse.
 * @param path - Chemin relatif à `API_BASE_URL` (ex. `/products`).
 * @param options - Options `fetch` (méthode, corps…).
 * @returns Le corps de réponse typé (`undefined` pour un 204).
 * @throws {ApiError} Si la réponse a un statut d'erreur (≥ 400).
 */
export async function apiRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    // `include` : envoie le cookie de session httpOnly à l'API (cross-origin
    // same-site en dev). Requiert `Access-Control-Allow-Credentials` côté Express.
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Erreur réseau (${response.status})`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body?.message) message = body.message;
    } catch {
      // Corps non-JSON : on conserve le message générique.
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
