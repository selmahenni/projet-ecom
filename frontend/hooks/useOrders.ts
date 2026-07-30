"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";

import { apiRequest } from "@/lib/api";
import type { Order, OrderStatus, NewOrderInput } from "@/lib/orders";

/**
 * Hooks React Query pour les **commandes** via l'API Express.
 *
 * @remarks
 * Le client crée des commandes (checkout) ; l'admin les liste et valide. Chaque
 * mutation invalide le cache des commandes pour rafraîchir le back-office.
 */

/** Clés de cache React Query des commandes. */
export const orderKeys = {
  all: ["orders"] as const,
};

/** Récupère la liste des commandes (back-office). */
export function useOrders(): UseQueryResult<Order[]> {
  return useQuery({
    queryKey: orderKeys.all,
    queryFn: () => apiRequest<Order[]>("/orders"),
  });
}

/** Crée une commande (checkout) puis invalide le cache des commandes. */
export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewOrderInput) =>
      apiRequest<Order>("/orders", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}

/** Met à jour le statut d'une commande puis invalide le cache des commandes. */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      apiRequest<Order>(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
