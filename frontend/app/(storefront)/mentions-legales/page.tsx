import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales et informations juridiques de MODESHOP.",
};

export default function MentionsLegalesPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">Mentions légales</h1>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p><span className="font-semibold text-foreground">Raison sociale :</span> MODESHOP</p>
        <p><span className="font-semibold text-foreground">Siège social :</span> Alger, Algérie</p>
        <p><span className="font-semibold text-foreground">Email :</span> contact@modeshop.com</p>
        <p><span className="font-semibold text-foreground">Téléphone :</span> +213 550 000 000</p>
      </div>
    </section>
  );
}
