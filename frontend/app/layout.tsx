import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

/**
 * Police principale — Inter.
 * Typographie géométrique et neutre, standard dans le design de mode moderne.
 */
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

/**
 * Police monospace — Geist Mono.
 * Utilisée pour les éléments de code ou de détail technique (prix, SKU…).
 */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/**
 * Métadonnées SEO globales de l'application.
 *
 * @description
 * Ces métadonnées sont héritées par toutes les pages et peuvent être surchargées
 * via `export const metadata` dans chaque page ou layout de groupe.
 */
export const metadata: Metadata = {
  title: {
    default: "MODESHOP — Boutique de Mode en Ligne",
    template: "%s | MODESHOP",
  },
  description:
    "Découvrez les dernières tendances mode pour homme et femme. Livraison partout en Algérie.",
  keywords: ["mode", "vêtements", "boutique", "algérie", "fashion"],
};

/**
 * Layout racine **minimal** de l'application Next.js (App Router).
 *
 * @description
 * Volontairement dépouillé, ce layout ne fournit que le squelette HTML et les
 * polices. Il n'impose **aucune** chrome d'interface, ce qui permet de séparer
 * proprement les deux espaces via des *route groups* :
 * - `app/(storefront)/layout.tsx` → vitrine publique (Navbar, Footer, panier) ;
 * - `app/(admin)/layout.tsx` → back-office (barre latérale d'administration).
 *
 * Chaque groupe apporte sa propre mise en page sans interférer avec l'autre.
 *
 * @param props - Propriétés du composant.
 * @param props.children - Le contenu de la page/route active.
 * @returns Le squelette HTML racine.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background font-sans text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
