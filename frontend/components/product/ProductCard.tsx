import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { formatDZD, type Product } from "@/lib/products";

/**
 * Props du composant {@link ProductCard}.
 *
 * @property product   - Le produit à afficher dans la carte.
 * @property priority  - Si `true`, précharge l'image (utile pour les cartes
 *                       visibles « above the fold »). Optionnel, `false` par défaut.
 * @property className - Classes utilitaires additionnelles pour le conteneur racine.
 */
export interface ProductCardProps {
  product: Product;
  priority?: boolean;
  className?: string;
}

/**
 * Correspondance entre un badge produit et ses classes de style.
 * `Nouveau` adopte un fond sombre (mise en avant), `Promo` un fond destructif.
 */
const BADGE_STYLES: Record<NonNullable<Product["badge"]>, string> = {
  Nouveau: "bg-foreground text-background",
  Promo: "bg-destructive text-background",
};

/**
 * Carte produit réutilisable du catalogue.
 *
 * @description
 * Affiche l'aperçu d'un produit sous forme de carte cliquable menant vers sa
 * fiche détaillée (`/products/[slug]`) :
 * - Image optimisée via {@link Image | Next/Image} avec ratio 3/4 et zoom au survol.
 * - Badge marketing optionnel (« Nouveau » ou « Promo ») en surimpression.
 * - Titre, prix formaté en DZD et éventuel prix barré si le produit est en promo.
 *
 * Le composant est purement présentationnel (Server Component) : il ne gère
 * aucun état et se contente d'afficher les données reçues.
 *
 * @param props - Voir {@link ProductCardProps}.
 * @returns La carte produit prête à être insérée dans une grille.
 *
 * @example
 * ```tsx
 * <ProductCard product={product} priority />
 * ```
 */
export function ProductCard({
  product,
  priority = false,
  className,
}: ProductCardProps): React.JSX.Element {
  const { slug, title, image, imageAlt, price, compareAtPrice, badge } = product;

  return (
    <Link
      href={`/products/${slug}`}
      className={cn(
        "group flex flex-col gap-3 outline-none focus-visible:opacity-80",
        className,
      )}
    >
      {/* ── Visuel produit ─────────────────────────────────────── */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted">
        {badge && (
          <span
            className={cn(
              "absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]",
              BADGE_STYLES[badge],
            )}
          >
            {badge}
          </span>
        )}

        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      {/* ── Informations produit ───────────────────────────────── */}
      <div className="space-y-1">
        <h3 className="text-sm font-medium tracking-[0.02em] text-foreground">
          {title}
        </h3>

        <div className="flex items-baseline gap-2">
          <p className="text-sm font-semibold text-foreground">
            {formatDZD(price)}
          </p>
          {compareAtPrice !== undefined && (
            <p className="text-xs text-muted-foreground line-through">
              {formatDZD(compareAtPrice)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
