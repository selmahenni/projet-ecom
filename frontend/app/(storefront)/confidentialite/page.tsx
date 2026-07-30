import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment MODESHOP protège vos données personnelles.",
};

export default function ConfidentialitePage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">Politique de confidentialité</h1>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>MODESHOP s&apos;engage à protéger la vie privée de ses utilisateurs. Les données collectées (nom, téléphone, adresse) sont utilisées exclusivement pour le traitement des commandes.</p>
        <p>Aucune donnée personnelle n&apos;est partagée avec des tiers sans votre consentement explicite.</p>
      </div>
    </section>
  );
}
