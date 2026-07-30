import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Découvrez l'histoire de MODESHOP, notre vision et nos engagements.",
};

/**
 * Page À propos de la marque.
 */
export default function AProposPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">
          À propos
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Notre histoire, nos valeurs, notre vision.
        </p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
        <p>
          <span className="font-semibold text-foreground">MODESHOP</span> est
          née d&apos;une passion simple : rendre la mode contemporaine accessible à
          tous, sans compromis sur la qualité ni le style.
        </p>
        <p>
          Basée en Algérie, notre équipe sélectionne avec soin chaque pièce de
          notre catalogue pour vous offrir des vêtements qui allient confort,
          élégance et durabilité.
        </p>
        <p>
          Nous croyons qu&apos;un vêtement bien choisi peut transformer votre
          quotidien. C&apos;est pourquoi nous nous engageons à proposer des
          collections réfléchies, intemporelles et accessibles.
        </p>
      </div>
    </section>
  );
}
