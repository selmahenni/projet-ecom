"use client";

import Link from "next/link";

import { ProductCard } from "@/components/product/ProductCard";
import { useProducts, useCategories } from "@/hooks/useCatalog";

/**
 * Page catalogue — liste complète des produits avec filtres par catégorie.
 *
 * @description
 * Affiche l'ensemble du catalogue issu de l'API (React Query). Les catégories
 * disponibles sont listées en pills cliquables pour naviguer vers les pages
 * catégorie dédiées. La grille est responsive (1 → 4 colonnes).
 *
 * @returns La page catalogue.
 */
export default function ProductsPage(): React.JSX.Element {
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const hydrated = !productsLoading;

  return (
    <>
      {/* ── En-tête ──────────────────────────────────────────────── */}
      <section className="flex flex-col items-center px-4 pb-8 pt-16 text-center sm:pt-20">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl lg:text-5xl">
          Tous nos <span className="font-semibold">produits</span>
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Explorez l&apos;ensemble de notre catalogue. Trouvez la pièce qui
          complétera parfaitement votre style.
        </p>

        {/* Accès rapide aux catégories */}
        {categories.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="rounded-full border border-border px-4 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                {category.name}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ── Grille produits ──────────────────────────────────────── */}
      <section
        className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
        aria-label="Catalogue complet"
      >
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-xl font-light uppercase tracking-[0.1em] sm:text-2xl">
            Catalogue
          </h2>
          <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            {hydrated ? `${products.length} pièces` : "…"}
          </span>
        </div>

        {!hydrated ? (
          <ProductsSkeleton />
        ) : products.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Aucun produit disponible pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 4}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

/**
 * Squelette de chargement de la grille produits.
 *
 * @returns Une grille de cartes placeholder animées.
 */
function ProductsSkeleton(): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <div className="aspect-[3/4] animate-pulse rounded-lg bg-muted" />
          <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
