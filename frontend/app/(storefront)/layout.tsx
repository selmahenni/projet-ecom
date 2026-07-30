import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";

/**
 * Layout de l'espace **vitrine publique** (route group `(storefront)`).
 *
 * @description
 * Enveloppe toutes les pages orientées client (accueil, catégories, fiches
 * produit, panier, paiement, pages informatives) avec la chrome de la boutique :
 * - Navbar sticky et responsive (avec accès au panier) ;
 * - Tiroir latéral du panier piloté par le store Zustand ;
 * - Footer global.
 *
 * La structure flex verticale garantit un *sticky footer* même sur les pages
 * au contenu court. Cet espace est entièrement découplé du back-office.
 *
 * @param props - Propriétés du composant.
 * @param props.children - Le contenu de la page publique active.
 * @returns La mise en page complète de la vitrine.
 */
export default function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation principale — sticky en haut de page */}
      <Navbar />

      {/* Tiroir latéral du panier — piloté par le store Zustand */}
      <CartDrawer />

      {/* Contenu principal de la page active */}
      <main className="flex-1">{children}</main>

      {/* Footer global — poussé en bas grâce à flex-1 sur main */}
      <Footer />
    </div>
  );
}
