"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, Truck } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { formatDZD } from "@/lib/products";
import {
  useCartStore,
  useCartCount,
  useCartTotal,
  useCartHydrated,
} from "@/store/cartStore";

/**
 * Tiroir latéral (drawer) affichant le résumé du panier.
 *
 * @description
 * Monté globalement dans le layout, ce composant est piloté par le store
 * Zustand ({@link useCartStore}) : il s'ouvre/ferme via l'état `isOpen` et
 * reflète en temps réel le contenu du panier. Pour chaque ligne, le client
 * peut ajuster la quantité ou supprimer l'article. Le pied de tiroir affiche
 * le sous-total et un bouton menant à la page de paiement.
 *
 * Un garde d'hydratation évite toute divergence entre le rendu serveur (panier
 * vide) et le rendu client (panier restauré depuis le `localStorage`).
 *
 * @returns Le tiroir latéral du panier.
 */
export function CartDrawer(): React.JSX.Element {
  const isOpen = useCartStore((state) => state.isOpen);
  const setOpen = useCartStore((state) => state.setOpen);
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const count = useCartCount();
  const total = useCartTotal();

  // Garde d'hydratation : on n'affiche le contenu persistant qu'une fois la
  // réhydratation terminée, pour éviter un mismatch React lié au localStorage.
  const hydrated = useCartHydrated();

  const isEmpty = !hydrated || items.length === 0;

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        {/* ── En-tête ──────────────────────────────────────────── */}
        <SheetHeader className="border-b border-border/60 px-5 py-4">
          <SheetTitle className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em]">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            Mon panier {hydrated && count > 0 && `(${count})`}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Résumé des articles ajoutés à votre panier.
          </SheetDescription>
        </SheetHeader>

        {/* ── Corps : liste des articles ───────────────────────── */}
        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <ShoppingBag
                className="h-7 w-7 text-muted-foreground"
                strokeWidth={1.5}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Votre panier est vide pour le moment.
            </p>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="mt-2 text-xs font-semibold uppercase tracking-[0.15em]"
              nativeButton={false}
              render={<Link href="/nouveautes" />}
            >
              Découvrir la boutique
            </Button>
          </div>
        ) : (
          <ul className="flex-1 divide-y divide-border/60 overflow-y-auto px-5">
            {items.map((item) => (
              <li key={item.id} className="flex gap-4 py-4">
                {/* Vignette */}
                <Link
                  href={`/products/${item.slug}`}
                  onClick={() => setOpen(false)}
                  className="relative aspect-[3/4] h-24 shrink-0 overflow-hidden rounded-md bg-muted"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                {/* Détails */}
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="line-clamp-2 text-sm font-medium hover:underline"
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Retirer ${item.title} du panier`}
                      className="shrink-0 text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.size} · {item.color}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-2">
                    {/* Sélecteur de quantité */}
                    <div className="flex items-center rounded-lg border border-border">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        aria-label="Diminuer la quantité"
                        className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                      <span className="w-6 text-center text-sm font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        aria-label="Augmenter la quantité"
                        className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </div>

                    <span className="text-sm font-semibold tabular-nums">
                      {formatDZD(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* ── Pied : total + paiement ──────────────────────────── */}
        {!isEmpty && (
          <SheetFooter className="border-t border-border/60 px-5 py-4">
            {/* Réassurance : paiement à la livraison */}
            <div className="mb-1 flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
              <Truck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              Paiement à la livraison disponible partout en Algérie.
            </div>

            <div className="flex items-center justify-between py-1">
              <span className="text-sm text-muted-foreground">Sous-total</span>
              <span className="text-base font-semibold tabular-nums">
                {formatDZD(total)}
              </span>
            </div>

            <Button
              size="lg"
              onClick={() => setOpen(false)}
              className="h-12 w-full text-xs font-semibold uppercase tracking-[0.2em]"
              nativeButton={false}
              render={<Link href="/checkout" />}
            >
              Passer la commande
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
