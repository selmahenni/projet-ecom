"use client";

import Link from "next/link";
import {
  Heart,
  Mail,
  MapPin,
  Phone,
  Share2,
  Globe,
} from "lucide-react";

/**
 * Liens de navigation du footer organisés par catégorie.
 */
const FOOTER_SECTIONS = [
  {
    title: "Boutique",
    links: [
      { label: "Nouveautés", href: "/nouveautes" },
      { label: "Femme", href: "/femme" },
      { label: "Homme", href: "/homme" },
      { label: "Accessoires", href: "/accessoires" },
      { label: "Promos", href: "/promos" },
    ],
  },
  {
    title: "Informations",
    links: [
      { label: "À propos", href: "/a-propos" },
      { label: "Livraison", href: "/livraison" },
      { label: "Retours & Échanges", href: "/retours" },
      { label: "Guide des tailles", href: "/guide-tailles" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Légal",
    links: [
      { label: "Conditions générales", href: "/cgv" },
      { label: "Politique de confidentialité", href: "/confidentialite" },
      { label: "Mentions légales", href: "/mentions-legales" },
    ],
  },
] as const;

/**
 * Icônes des réseaux sociaux affichés dans le footer.
 */
const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: Heart,
  },
  {
    label: "TikTok",
    href: "https://tiktok.com",
    icon: Share2,
  },
  {
    label: "Site Web",
    href: "https://modeshop.com",
    icon: Globe,
  },
] as const;

/**
 * Composant Footer de la boutique.
 *
 * @description
 * Footer élégant et responsive inspiré des boutiques de mode minimalistes.
 * Il s'organise en plusieurs zones :
 *
 * 1. **Newsletter** — Un appel à l'action pour s'inscrire à la newsletter
 *    avec un champ email et un bouton stylisé.
 * 2. **Colonnes de liens** — Trois colonnes (Boutique, Informations, Légal)
 *    de liens internes pour faciliter la navigation.
 * 3. **Contact** — Adresse, téléphone et email de la boutique.
 * 4. **Barre inférieure** — Copyright, réseaux sociaux, et lien vers le haut.
 *
 * Le footer utilise une palette sombre (`bg-foreground`, `text-background`)
 * pour créer un contraste visuel fort avec le contenu principal.
 *
 * @returns {JSX.Element} Le footer complet de la boutique.
 *
 * @example
 * ```tsx
 * import { Footer } from "@/components/layout/Footer";
 *
 * export default function Layout({ children }) {
 *   return (
 *     <>
 *       <main>{children}</main>
 *       <Footer />
 *     </>
 *   );
 * }
 * ```
 */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/40 bg-foreground text-background">
      {/* ── Section Newsletter ──────────────────────────────────── */}
      <div className="border-b border-background/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-6 lg:flex-row lg:justify-between lg:px-8 lg:text-left">
          <div>
            <h3 className="text-lg font-semibold uppercase tracking-[0.15em]">
              Restez inspiré
            </h3>
            <p className="mt-1 text-sm text-background/60">
              Inscrivez-vous pour recevoir nos nouveautés et offres exclusives.
            </p>
          </div>
          <form
            className="flex w-full max-w-md gap-0"
            onSubmit={(e) => e.preventDefault()}
            aria-label="Inscription à la newsletter"
          >
            <label htmlFor="footer-email" className="sr-only">
              Adresse email
            </label>
            <input
              id="footer-email"
              type="email"
              placeholder="votre@email.com"
              className="h-11 flex-1 border border-background/20 bg-transparent px-4 text-sm text-background placeholder:text-background/40 focus:border-background/60 focus:outline-none"
              required
            />
            <button
              type="submit"
              className="h-11 bg-background px-6 text-sm font-medium uppercase tracking-[0.1em] text-foreground transition-opacity hover:opacity-80"
            >
              S&apos;inscrire
            </button>
          </form>
        </div>
      </div>

      {/* ── Colonnes de liens + Contact ─────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Colonnes de liens */}
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title}>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-background/90">
                {section.title}
              </h4>
              <ul className="flex flex-col gap-2.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-background/50 transition-colors hover:text-background"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Colonne Contact */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-background/90">
              Contact
            </h4>
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-2.5 text-sm text-background/50">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>Alger, Algérie</span>
              </li>
              <li>
                <a
                  href="tel:+213550000000"
                  className="flex items-center gap-2.5 text-sm text-background/50 transition-colors hover:text-background"
                >
                  <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  +213 550 000 000
                </a>
              </li>
              <li>
                <a
                  href="mailto:contact@modeshop.com"
                  className="flex items-center gap-2.5 text-sm text-background/50 transition-colors hover:text-background"
                >
                  <Mail className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  contact@modeshop.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Barre inférieure ─────────────────────────────────────── */}
      <div className="border-t border-background/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6 lg:px-8">
          {/* Copyright */}
          <p className="text-xs text-background/40">
            &copy; {new Date().getFullYear()} MODESHOP. Tous droits réservés.
          </p>

          {/* Réseaux sociaux */}
          <div className="flex items-center gap-4">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="text-background/40 transition-colors hover:text-background"
              >
                <social.icon className="h-4 w-4" strokeWidth={1.5} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
