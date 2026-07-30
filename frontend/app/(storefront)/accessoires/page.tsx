import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessoires",
  description:
    "Sacs, bijoux, ceintures et plus encore. Complétez votre look avec nos accessoires tendance.",
};

/**
 * Page de la catégorie Accessoires.
 *
 * @description
 * Affiche l'en-tête de catégorie et un placeholder pour la grille de produits.
 * Sera connectée à l'API backend dans une prochaine itération.
 */
export default function AccessoiresPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Accessoires
        </p>
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">
          Accessoires
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Les détails qui font toute la différence. Sacs, bijoux, ceintures et
          plus encore.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="group flex flex-col gap-3">
            <div className="aspect-[3/4] animate-pulse rounded-lg bg-muted" />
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
