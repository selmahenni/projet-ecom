import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions Générales de Vente",
  description: "Conditions générales de vente de MODESHOP.",
};

export default function CgvPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">Conditions Générales de Vente</h1>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>Les présentes conditions générales de vente régissent l&apos;ensemble des transactions effectuées sur la boutique en ligne MODESHOP.</p>
        <p>En passant commande, vous acceptez sans réserve les présentes conditions. Le contenu de cette page sera complété prochainement.</p>
      </div>
    </section>
  );
}
