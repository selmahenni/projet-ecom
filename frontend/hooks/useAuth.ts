"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";

import { apiRequest, ApiError } from "@/lib/api";
import type { Admin, AuthStatus } from "@/lib/admin-auth";

/**
 * Hooks React Query pour l'**authentification** de l'administrateur.
 *
 * @remarks
 * La session est un cookie httpOnly posé par le backend ; ces hooks ne
 * manipulent jamais le jeton directement. `me` sert de source de vérité sur
 * l'utilisateur connecté ; les mutations l'invalident.
 */

export const authKeys = {
  me: ["auth", "me"] as const,
  status: ["auth", "status"] as const,
};

/** Identifiants de connexion. */
export interface Credentials {
  email: string;
  password: string;
}

/** Données de création du premier administrateur (OWNER). */
export interface BootstrapInput {
  email: string;
  name: string;
  password: string;
}

/**
 * Indique si la plateforme doit être configurée (aucun admin encore créé).
 */
export function useAuthStatus(): UseQueryResult<AuthStatus> {
  return useQuery({
    queryKey: authKeys.status,
    queryFn: () => apiRequest<AuthStatus>("/auth/status"),
    staleTime: 0,
  });
}

/**
 * Retourne l'administrateur connecté, ou `null` si la session est absente/expirée.
 */
export function useMe(): UseQueryResult<Admin | null> {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: async () => {
      try {
        return await apiRequest<Admin>("/auth/me");
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
  });
}

/** Connecte un administrateur (pose le cookie de session). */
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Credentials) =>
      apiRequest<Admin>("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (admin) => {
      queryClient.setQueryData(authKeys.me, admin);
      queryClient.invalidateQueries({ queryKey: authKeys.status });
    },
  });
}

/** Crée le premier administrateur (OWNER) et ouvre la session. */
export function useBootstrap() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BootstrapInput) =>
      apiRequest<Admin>("/auth/bootstrap", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: (admin) => {
      queryClient.setQueryData(authKeys.me, admin);
      queryClient.invalidateQueries({ queryKey: authKeys.status });
    },
  });
}

/** Déconnecte l'administrateur (supprime le cookie). */
export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest<void>("/auth/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData(authKeys.me, null);
      queryClient.clear();
    },
  });
}

/** Change le mot de passe de l'administrateur connecté. */
export function useChangePassword() {
  return useMutation({
    mutationFn: (input: { currentPassword: string; newPassword: string }) =>
      apiRequest<void>("/auth/password", {
        method: "POST",
        body: JSON.stringify(input),
      }),
  });
}
