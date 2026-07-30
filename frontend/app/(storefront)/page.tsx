"use client";

import Link from "next/link";

import { ProductCard } from "@/components/product/ProductCard";
import { useProducts, useCategories } from "@/hooks/useCatalog";

/**
 * Page d'accueil de la boutique MODESHOP (vitrine publique).
 *
 * @description
 * Reflète fidèlement le catalogue configuré par l'administrateur : les
 * catégories et produits proviennent de l'**API** (React Query). Affiche un
 * hero, un accès rapide aux catégories, puis la grille responsive du catalogue
 * (1 colonne sur mobile → 4 sur desktop).
 *
 * @returns La page d'accueil de la vitrine.
 */
export default function HomePage(): React.JSX.Element {
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const hydrated = !productsLoading;

  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="flex flex-col items-center justify-center px-4 py-20 text-center sm:py-28">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Nouvelle Collection 2026
        </p>
        <h1 className="max-w-3xl text-4xl font-light uppercase tracking-[0.08em] sm:text-5xl lg:text-6xl">
          L&apos;élégance <span className="font-semibold">redéfinie</span>
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Découvrez notre sélection de pièces intemporelles, pensées pour
          sublimer votre style au quotidien.
        </p>

        {/* Accès rapide aux catégories (reflète le back-office) */}
        {hydrated && categories.length > 0 && (
          <div className="mt-8 flex flex-wrap justify-center gap-2">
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

      {/* ── Grille catalogue ───────────────────────────────────── */}
      <section
        className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
        aria-label="Catalogue des produits"
      >
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-light uppercase tracking-[0.1em] sm:text-3xl">
            Notre sélection
          </h2>
          <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            {hydrated ? `${products.length} pièces` : "…"}
          </span>
        </div>

        {!hydrated ? (
          <CatalogSkeleton />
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
 * Squelette de chargement de la grille catalogue (avant réhydratation du store).
 *
 * @returns Une grille de cartes placeholder animées.
 */
function CatalogSkeleton(): React.JSX.Element {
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
