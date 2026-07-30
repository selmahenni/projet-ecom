"use client";

import { use } from "react";
import { notFound } from "next/navigation";

import { ProductCard } from "@/components/product/ProductCard";
import { useProducts, useCategories } from "@/hooks/useCatalog";

/**
 * Page de listing d'une catégorie (vitrine publique).
 *
 * @description
 * Affiche tous les produits rattachés à la catégorie identifiée par son `slug`,
 * lus depuis le catalogue partagé. Reflète donc directement les catégories et
 * produits configurés par l'administrateur. Un slug inconnu déclenche un 404.
 *
 * @param props - Props de page contenant la promesse `params` (`{ slug }`).
 * @returns La page de catégorie.
 */
export default function CategoryPage(
  props: PageProps<"/categories/[slug]">,
): React.JSX.Element {
  const { slug } = use(props.params);
  const { data: categories = [], isLoading: catLoading } = useCategories();
  const { data: allProducts = [], isLoading: prodLoading } = useProducts();
  const hydrated = !catLoading && !prodLoading;
  const category = categories.find((c) => c.slug === slug);
  const products = allProducts.filter((p) => p.categoryId === category?.id);

  if (!hydrated) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (!category) {
    notFound();
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* ── En-tête de catégorie ──────────────────────────────── */}
      <div className="mb-12 text-center">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Collection 2026
        </p>
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">
          {category.name}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
          {products.length} pièce{products.length > 1 ? "s" : ""} dans cette
          catégorie.
        </p>
      </div>

      {/* ── Grille ─────────────────────────────────────────────── */}
      {products.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          Aucun produit dans cette catégorie pour le moment.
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
  );
}
