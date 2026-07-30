import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Livraison",
  description: "Informations sur nos délais et frais de livraison partout en Algérie.",
};

export default function LivraisonPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">Livraison</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Nous livrons dans les 58 wilayas d&apos;Algérie.
        </p>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>Livraison à domicile ou en point relais, les délais varient selon votre wilaya (2 à 5 jours ouvrés en moyenne).</p>
        <p>Les frais de livraison sont calculés automatiquement lors de la commande en fonction de votre wilaya et du mode de livraison choisi.</p>
      </div>
    </section>
  );
}
