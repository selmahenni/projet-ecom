"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  Menu,
  ArrowRight,
  Heart,
  Mail,
} from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCartStore, useCartCount, useCartHydrated } from "@/store/cartStore";
import { useCategories } from "@/hooks/useCatalog";

/**
 * Composant de barre de navigation principale de la boutique.
 *
 * @description
 * Navbar responsive et minimaliste inspirée des marques de mode haut de gamme.
 *
 * **Desktop (≥ 1024px)** :
 * - Logo centré à gauche
 * - Liens de catégories au centre avec effet de soulignement animé au hover
 * - Icônes Recherche et Panier à droite
 *
 * **Mobile (< 1024px)** :
 * - Logo à gauche
 * - Icône Hamburger à droite qui ouvre un Sheet (drawer) latéral Shadcn/UI
 * - Le Sheet contient les liens de navigation avec un design épuré
 *
 * Le composant utilise un effet de backdrop blur et une bordure subtile
 * pour se fondre élégamment avec le contenu en dessous lors du scroll.
 *
 * @returns {JSX.Element} La barre de navigation complète.
 *
 * @example
 * ```tsx
 * import { Navbar } from "@/components/layout/Navbar";
 *
 * export default function Layout({ children }) {
 *   return (
 *     <>
 *       <Navbar />
 *       <main>{children}</main>
 *     </>
 *   );
 * }
 * ```
 */
export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  // Liens de catégories récupérés depuis l'API : la navigation reflète
  // directement les catégories configurées par l'administrateur.
  const { data: categories = [] } = useCategories();
  const navLinks = categories.map((category) => ({
    label: category.name,
    href: `/categories/${category.slug}`,
  }));

  // Ouverture du tiroir panier + compteur d'articles (store Zustand).
  const openCart = useCartStore((state) => state.openCart);
  const count = useCartCount();

  // Garde d'hydratation : le compteur restauré depuis le localStorage ne doit
  // s'afficher qu'après la réhydratation pour éviter un mismatch de rendu.
  const hydrated = useCartHydrated();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Navigation principale"
      >
        {/* ── Logo ─────────────────────────────────────────────── */}
        <Link
          href="/"
          className="flex items-center gap-1 text-xl font-semibold uppercase tracking-[0.2em] text-foreground transition-opacity hover:opacity-70"
        >
          <span className="font-light">MODE</span>
          <span className="font-bold">SHOP</span>
        </Link>

        {/* ── Navigation Desktop (centre) ─────────────────────── */}
        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="group relative py-1 text-[13px] font-medium uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
                {/* Barre animée au hover */}
                <span className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-foreground transition-transform duration-300 ease-out group-hover:scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>

        {/* ── Actions (droite) ────────────────────────────────── */}
        <div className="flex items-center gap-1">
          {/* Bouton Recherche */}
          <button
            type="button"
            aria-label="Rechercher"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </button>

          {/* Bouton Panier — ouvre le tiroir latéral */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Panier (${hydrated ? count : 0} article${count > 1 ? "s" : ""})`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {/* Badge compteur panier — dynamique, masqué si vide */}
            {hydrated && count > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold text-background tabular-nums">
                {count}
              </span>
            )}
          </button>

          {/* Bouton Hamburger — visible uniquement en mobile */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </SheetTrigger>

            {/* ── Drawer Mobile ──────────────────────────────── */}
            <SheetContent
              side="left"
              className="flex w-[320px] flex-col p-0"
            >
              {/* En-tête du drawer */}
              <SheetHeader className="border-b border-border/40 px-6 py-5">
                <SheetTitle className="text-left text-lg font-semibold uppercase tracking-[0.2em]">
                  <span className="font-light">MODE</span>
                  <span className="font-bold">SHOP</span>
                </SheetTitle>
              </SheetHeader>

              {/* Liens de navigation mobile */}
              <nav
                className="flex flex-1 flex-col px-6 py-4"
                aria-label="Navigation mobile"
              >
                <ul className="flex flex-col gap-1">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className="group flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        {link.label}
                        <ArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" strokeWidth={1.5} />
                      </Link>
                    </li>
                  ))}
                </ul>

                {/* Séparateur et liens secondaires */}
                <div className="mt-auto border-t border-border/40 pt-6">
                  <div className="flex items-center gap-4 px-3">
                    <a
                      href="https://instagram.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Heart className="h-5 w-5" strokeWidth={1.5} />
                    </a>
                    <a
                      href="mailto:contact@modeshop.com"
                      aria-label="Email"
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Mail className="h-5 w-5" strokeWidth={1.5} />
                    </a>
                  </div>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
