import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Retours & Échanges",
  description: "Politique de retours et d'échanges de MODESHOP.",
};

export default function RetoursPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">Retours &amp; Échanges</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Votre satisfaction est notre priorité.
        </p>
      </div>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>Vous disposez de 7 jours après réception pour demander un échange. Les articles doivent être retournés dans leur état d&apos;origine, non portés et avec les étiquettes.</p>
        <p>Pour initier un retour, contactez notre service client par téléphone ou email.</p>
      </div>
    </section>
  );
}
