"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDZD, type Product } from "@/lib/products";
import { useCartStore } from "@/store/cartStore";
import { useCategories } from "@/hooks/useCatalog";

/**
 * Props du composant {@link ProductDetails}.
 *
 * @property product - Le produit dont on affiche et sélectionne les variantes.
 */
export interface ProductDetailsProps {
  product: Product;
}

/**
 * Panneau de détails et d'achat d'une fiche produit.
 *
 * @description
 * Partie interactive (Client Component) de la page produit. Elle affiche :
 * - le titre, le prix (et l'éventuel prix barré en promo) ;
 * - la description longue ;
 * - un sélecteur de couleurs (pastilles) et de tailles (boutons) ;
 * - les actions « Ajouter au panier » et « Acheter maintenant ».
 *
 * La sélection de taille et de couleur est gérée localement. Tant qu'aucune
 * taille n'est choisie, les boutons d'achat restent désactivés afin d'éviter
 * l'ajout d'une variante incomplète au panier.
 *
 * @param props - Voir {@link ProductDetailsProps}.
 * @returns Le panneau de détails interactif de la fiche produit.
 */
export function ProductDetails({
  product,
}: ProductDetailsProps): React.JSX.Element {
  const { title, description, price, compareAtPrice, badge, sizes, colors } =
    product;

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>(colors[0]!.name);

  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  // Nom de la catégorie, résolu depuis l'API (reflète les choix de l'admin).
  const { data: categories = [] } = useCategories();
  const categoryName =
    categories.find((c) => c.id === product.categoryId)?.name ?? "Catalogue";

  /** Aucune variante de taille exploitable : achat impossible. */
  const canPurchase = selectedSize !== null;

  /**
   * Ajoute la variante sélectionnée au panier.
   *
   * @returns `true` si l'ajout a réussi, `false` si aucune taille n'est choisie.
   */
  function handleAddToCart(): boolean {
    if (selectedSize === null) return false;
    addItem(product, { size: selectedSize, color: selectedColor }, 1);
    return true;
  }

  /** Ajoute au panier puis ouvre le tiroir latéral. */
  function handleAddAndOpen(): void {
    if (handleAddToCart()) openCart();
  }

  /** Ajoute au panier puis redirige directement vers le paiement. */
  function handleBuyNow(): void {
    if (handleAddToCart()) router.push("/checkout");
  }

  return (
    <div className="flex flex-col">
      {/* ── En-tête : catégorie, titre, prix ───────────────────── */}
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
        {categoryName}
      </p>
      <h1 className="text-2xl font-light uppercase tracking-[0.06em] sm:text-3xl">
        {title}
      </h1>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-xl font-semibold">{formatDZD(price)}</span>
        {compareAtPrice !== undefined && (
          <span className="text-sm text-muted-foreground line-through">
            {formatDZD(compareAtPrice)}
          </span>
        )}
        {badge === "Promo" && compareAtPrice !== undefined && (
          <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-background">
            −{Math.round((1 - price / compareAtPrice) * 100)}%
          </span>
        )}
      </div>

      {/* ── Description ─────────────────────────────────────────── */}
      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {/* ── Sélecteur de couleurs ──────────────────────────────── */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.15em]">
            Couleur
          </span>
          <span className="text-xs text-muted-foreground">{selectedColor}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => {
            const isActive = color.name === selectedColor;
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color.name)}
                aria-label={`Couleur ${color.name}`}
                aria-pressed={isActive}
                title={color.name}
                className={cn(
                  "relative flex h-9 w-9 items-center justify-center rounded-full border transition-all",
                  isActive
                    ? "border-foreground ring-2 ring-foreground ring-offset-2 ring-offset-background"
                    : "border-border hover:border-foreground/50",
                )}
              >
                <span
                  className="h-6 w-6 rounded-full"
                  style={{ backgroundColor: color.hex }}
                />
                {isActive && (
                  <Check
                    className="absolute h-4 w-4 text-background mix-blend-difference"
                    strokeWidth={2.5}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Sélecteur de tailles ───────────────────────────────── */}
      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.15em]">
            Taille
          </span>
          <a
            href="/guide-tailles"
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Guide des tailles
          </a>
        </div>
        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => {
            const isActive = size === selectedSize;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={isActive}
                className={cn(
                  "flex h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-all",
                  isActive
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-foreground hover:border-foreground/50",
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Actions d'achat ────────────────────────────────────── */}
      <div className="mt-10 flex flex-col gap-3">
        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={!canPurchase}
          onClick={handleAddAndOpen}
          className="h-12 w-full text-xs font-semibold uppercase tracking-[0.2em]"
        >
          {canPurchase ? "Ajouter au panier" : "Sélectionnez une taille"}
        </Button>
        <Button
          type="button"
          size="lg"
          disabled={!canPurchase}
          onClick={handleBuyNow}
          className="h-12 w-full text-xs font-semibold uppercase tracking-[0.2em]"
        >
          Acheter maintenant
        </Button>
      </div>
    </div>
  );
}
