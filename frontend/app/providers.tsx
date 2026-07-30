"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * Fournisseurs globaux de l'application (côté client).
 *
 * @description
 * Monte le `QueryClientProvider` de TanStack Query, qui alimente tout le
 * data-fetching (catalogue, commandes) vers l'API Express. La configuration
 * favorise une **réflexion quasi-instantanée** : les données sont considérées
 * « fraîches » quelques secondes puis re-récupérées au focus de la fenêtre —
 * de sorte qu'un changement fait en admin apparaisse sur la vitrine dès qu'on
 * y revient, en complément de l'invalidation de cache après chaque mutation.
 *
 * @param props - Propriétés du composant.
 * @param props.children - L'arbre applicatif enveloppé.
 * @returns L'application enveloppée des fournisseurs.
 */
export function Providers({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10_000,
            refetchOnWindowFocus: true,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
