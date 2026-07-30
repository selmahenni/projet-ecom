/**
 * Domaine « Catalogue » — types et helpers de formatage.
 *
 * @remarks
 * Ce module ne contient plus de données : le catalogue provient désormais de
 * l'API Express (voir `hooks/useCatalog`). Il centralise uniquement la
 * modélisation (types) et le formatage des prix.
 */

/** Badge marketing pouvant être affiché en surimpression sur un produit. */
export type ProductBadge = "Nouveau" | "Promo";

/** Une taille de vêtement disponible à la vente. */
export type ProductSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";

/**
 * Une couleur sélectionnable pour un produit.
 *
 * @property name - Libellé lisible affiché à l'utilisateur (ex. « Bleu nuit »).
 * @property hex  - Code couleur hexadécimal utilisé pour la pastille visuelle.
 */
export interface ProductColor {
  readonly name: string;
  readonly hex: string;
}

/**
 * Représente un article du catalogue.
 *
 * @property id          - Identifiant unique et stable du produit.
 * @property slug        - Segment d'URL de la fiche produit (`/products/[slug]`).
 * @property title       - Nom commercial du produit.
 * @property description - Description longue affichée sur la fiche produit.
 * @property price       - Prix de vente courant, en dinars algériens (DZD).
 * @property compareAtPrice - Ancien prix barré (présent uniquement en promo).
 * @property badge       - Badge marketing optionnel (« Nouveau » ou « Promo »).
 * @property image       - URL de l'image principale (optimisée via Next/Image).
 * @property imageAlt    - Texte alternatif décrivant l'image, pour l'accessibilité.
 * @property sizes       - Tailles disponibles à la vente.
 * @property colors      - Couleurs disponibles à la vente.
 * @property categoryId  - Identifiant de la catégorie de rattachement.
 * @property stock       - Quantité disponible en stock.
 */
export interface Product {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly price: number;
  readonly compareAtPrice?: number;
  readonly badge?: ProductBadge;
  readonly image: string;
  readonly imageAlt: string;
  readonly sizes: readonly ProductSize[];
  readonly colors: readonly ProductColor[];
  readonly categoryId: string;
  readonly stock: number;
}

/**
 * Une catégorie du catalogue, gérée par l'administrateur.
 *
 * @property id   - Identifiant unique et stable de la catégorie.
 * @property name - Nom affiché de la catégorie (ex. « Femme »).
 * @property slug - Segment d'URL de la page de catégorie (`/categories/[slug]`).
 */
export interface Category {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

/**
 * Données nécessaires à la création / mise à jour d'un produit côté admin.
 * (L'`id` et le `slug` sont générés par le backend.)
 */
export type ProductInput = Omit<Product, "id" | "slug">;

/**
 * Formate un montant en dinars algériens (DZD) selon la locale française.
 *
 * @param amount - Montant à formater, exprimé en DZD.
 * @returns Le montant formaté, sans décimale (ex. `18 900 DA`).
 *
 * @example
 * ```ts
 * formatDZD(18900); // "18 900 DA"
 * ```
 */
export function formatDZD(amount: number): string {
  return new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency: "DZD",
    maximumFractionDigits: 0,
  }).format(amount);
}
