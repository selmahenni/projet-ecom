import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nouveautés",
  description:
    "Découvrez nos dernières pièces et les tendances du moment. Nouvelle collection disponible.",
};

/**
 * Page listant les nouveaux produits de la boutique.
 *
 * @description
 * Affiche un en-tête de catégorie et un placeholder pour la grille de produits.
 * Sera connectée à l'API backend (`GET /api/products`) dans une prochaine itération.
 */
export default function NouveautesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* ── En-tête de catégorie ──────────────────────────────── */}
      <div className="mb-12 text-center">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Collection 2026
        </p>
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">
          Nouveautés
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Les dernières pièces ajoutées à notre catalogue, sélectionnées pour
          vous inspirer.
        </p>
      </div>

      {/* ── Grille de produits (placeholder) ───────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="group flex flex-col gap-3"
          >
            {/* Image placeholder */}
            <div className="aspect-[3/4] animate-pulse rounded-lg bg-muted" />
            {/* Text placeholder */}
            <div className="space-y-2">
              <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
