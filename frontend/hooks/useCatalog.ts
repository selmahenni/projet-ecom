"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";

import { apiRequest, ApiError } from "@/lib/api";
import type { Category, Product, ProductInput } from "@/lib/products";

/**
 * Hooks React Query pour le **catalogue** (catégories + produits) via l'API Express.
 *
 * @remarks
 * Les requêtes de lecture alimentent la vitrine et le back-office ; les
 * mutations invalident les caches concernés, ce qui déclenche un re-fetch et
 * fait apparaître les changements immédiatement (côté admin et vitrine).
 */

/** Clés de cache React Query du catalogue. */
export const catalogKeys = {
  categories: ["categories"] as const,
  products: ["products"] as const,
  product: (slug: string) => ["product", slug] as const,
};

// ─── Requêtes (lecture) ────────────────────────────────────────────────

/** Récupère la liste des catégories. */
export function useCategories(): UseQueryResult<Category[]> {
  return useQuery({
    queryKey: catalogKeys.categories,
    queryFn: () => apiRequest<Category[]>("/categories"),
  });
}

/** Récupère la liste des produits. */
export function useProducts(): UseQueryResult<Product[]> {
  return useQuery({
    queryKey: catalogKeys.products,
    queryFn: () => apiRequest<Product[]>("/products"),
  });
}

/**
 * Récupère un produit par son slug.
 *
 * @param slug - Slug du produit.
 * @returns Le produit, ou `null` s'il est introuvable (404).
 */
export function useProduct(slug: string): UseQueryResult<Product | null> {
  return useQuery({
    queryKey: catalogKeys.product(slug),
    queryFn: async () => {
      try {
        return await apiRequest<Product>(`/products/${slug}`);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
  });
}

// ─── Mutations (écriture) ──────────────────────────────────────────────

/** Crée une catégorie puis invalide le cache des catégories. */
export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      apiRequest<Category>("/categories", {
        method: "POST",
        body: JSON.stringify({ name }),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogKeys.categories }),
  });
}

/** Renomme une catégorie puis invalide catégories + produits. */
export function useRenameCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      apiRequest<Category>(`/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ name }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: catalogKeys.categories });
      queryClient.invalidateQueries({ queryKey: catalogKeys.products });
    },
  });
}

/** Supprime une catégorie (et ses produits) puis invalide les caches. */
export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/categories/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: catalogKeys.categories });
      queryClient.invalidateQueries({ queryKey: catalogKeys.products });
    },
  });
}

/** Crée un produit puis invalide le cache des produits. */
export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) =>
      apiRequest<Product>("/products", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogKeys.products }),
  });
}

/** Met à jour un produit puis invalide le cache des produits. */
export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProductInput }) =>
      apiRequest<Product>(`/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogKeys.products }),
  });
}

/** Supprime un produit puis invalide le cache des produits. */
export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<void>(`/products/${id}`, { method: "DELETE" }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: catalogKeys.products }),
  });
}
