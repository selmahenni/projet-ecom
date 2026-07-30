import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Questions fréquentes sur les commandes, livraisons et retours.",
};

const FAQ_ITEMS = [
  { q: "Comment passer une commande ?", a: "Ajoutez vos articles au panier, puis suivez les étapes de validation. Aucun compte n'est requis." },
  { q: "Quels sont les délais de livraison ?", a: "Entre 2 et 5 jours ouvrés selon votre wilaya." },
  { q: "Puis-je échanger un article ?", a: "Oui, vous disposez de 7 jours après réception pour demander un échange." },
  { q: "Quels moyens de paiement acceptez-vous ?", a: "Paiement à la livraison (COD) disponible sur tout le territoire." },
];

export default function FaqPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-light uppercase tracking-[0.1em] sm:text-4xl">FAQ</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          Les réponses à vos questions les plus fréquentes.
        </p>
      </div>
      <div className="divide-y divide-border">
        {FAQ_ITEMS.map((item) => (
          <div key={item.q} className="py-5">
            <h2 className="text-sm font-semibold text-foreground">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
