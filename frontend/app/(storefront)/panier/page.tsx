import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export const metadata: Metadata = {
  title: "Panier",
  description: "Consultez et gérez les articles de votre panier.",
};

/**
 * Page du panier d'achat.
 *
 * @description
 * Affiche un état vide avec un CTA vers la boutique.
 * Sera connectée au state management (panier) dans une prochaine itération.
 */
export default function PanierPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <ShoppingBag className="h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <h1 className="mt-6 text-2xl font-light uppercase tracking-[0.1em]">
        Votre panier est vide
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Parcourez notre catalogue et ajoutez vos coups de cœur pour les
        retrouver ici.
      </p>
      <Link
        href="/nouveautes"
        className="mt-8 inline-flex h-12 items-center border border-foreground bg-foreground px-8 text-xs font-semibold uppercase tracking-[0.2em] text-background transition-all hover:bg-transparent hover:text-foreground"
      >
        Découvrir la boutique
      </Link>
    </section>
  );
}
