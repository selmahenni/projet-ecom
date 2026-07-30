"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";
import type { Admin, AdminRole } from "@/lib/admin-auth";

/**
 * Hooks React Query pour la **gestion de l'équipe** (multi-admin, OWNER only).
 */

export const adminKeys = {
  all: ["admins"] as const,
};

/** Données de création d'un administrateur. */
export interface CreateAdminInput {
  email: string;
  name: string;
  password: string;
  role: AdminRole;
}

/** Champs modifiables d'un administrateur. */
export interface UpdateAdminInput {
  name?: string;
  role?: AdminRole;
  isActive?: boolean;
}

/** Liste tous les comptes administrateurs. */
export function useAdmins(enabled = true): UseQueryResult<Admin[]> {
  return useQuery({
    queryKey: adminKeys.all,
    queryFn: () => apiRequest<Admin[]>("/admins"),
    enabled,
  });
}

/** Crée (invite) un administrateur puis invalide la liste. */
export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAdminInput) =>
      apiRequest<Admin>("/admins", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

/** Met à jour un administrateur (nom / rôle / activation). */
export function useUpdateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateAdminInput }) =>
      apiRequest<Admin>(`/admins/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

/** Réinitialise le mot de passe d'un administrateur. */
export function useResetAdminPassword() {
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      apiRequest<void>(`/admins/${id}/password`, {
        method: "POST",
        body: JSON.stringify({ password }),
      }),
  });
}

/** Supprime (révoque) un administrateur puis invalide la liste. */
export function useDeleteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/admins/${id}`, { method: "DELETE" }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}
