"use client";

import { use } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { ProductDetails } from "@/components/product/ProductDetails";
import { useProduct } from "@/hooks/useCatalog";

/**
 * Page de fiche produit détaillée (vitrine publique).
 *
 * @description
 * Récupère le produit depuis l'**API** (`GET /api/products/:slug`), de sorte que
 * tout produit créé ou modifié par l'administrateur soit visible. Affiche l'image
 * à gauche (en haut sur mobile) et les détails/variantes à droite via
 * {@link ProductDetails}. Un slug inconnu déclenche la page 404.
 *
 * @remarks
 * Composant client (data-fetching via React Query). En production, on pourrait
 * repasser à un Server Component lisant l'API (avec `generateStaticParams` et
 * `generateMetadata`), sans changer le contrat de {@link ProductDetails}.
 *
 * @param props - Props de page contenant la promesse `params` (`{ slug }`).
 * @returns La page produit détaillée.
 */
export default function ProductPage(
  props: PageProps<"/products/[slug]">,
): React.JSX.Element {
  const { slug } = use(props.params);
  const { data: product, isLoading } = useProduct(slug);

  // Pendant le chargement, on affiche un squelette (évite un 404 prématuré).
  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="aspect-[3/4] animate-pulse rounded-xl bg-muted lg:h-[80vh]" />
          <div className="space-y-4 py-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* ── Fil d'Ariane ───────────────────────────────────────── */}
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        Retour au catalogue
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        {/* ── Colonne image (haut sur mobile, gauche sur desktop) ── */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted lg:aspect-auto lg:h-[80vh]">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        {/* ── Colonne détails (bas sur mobile, droite sur desktop) ── */}
        <div className="lg:py-4">
          <ProductDetails product={product} />
        </div>
      </div>
    </section>
  );
}
