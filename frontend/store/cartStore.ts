import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { Product } from "@/lib/products";

/**
 * Variante choisie par le client au moment de l'ajout au panier.
 *
 * @property size  - Taille sélectionnée (ex. « M »).
 * @property color - Nom de la couleur sélectionnée (ex. « Camel »).
 */
export interface CartSelection {
  size: string;
  color: string;
}

/**
 * Une ligne du panier : un produit dans une variante donnée, en une quantité.
 *
 * @remarks
 * On stocke un *instantané* des champs utiles du produit (titre, prix, image)
 * plutôt qu'une référence, afin que le panier reste cohérent même si le
 * catalogue évolue et pour éviter tout couplage fort avec la source de données.
 *
 * @property id       - Clé unique de la ligne (`slug__taille__couleur`).
 * @property slug     - Slug du produit, pour le lien vers la fiche.
 * @property title    - Nom du produit.
 * @property image    - URL de l'image principale.
 * @property price    - Prix unitaire en DZD.
 * @property size     - Taille choisie.
 * @property color    - Couleur choisie.
 * @property quantity - Quantité commandée (entier ≥ 1).
 */
export interface CartItem {
  id: string;
  slug: string;
  title: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

/**
 * Forme complète du store de panier (état + actions).
 */
export interface CartState {
  /** Lignes actuellement présentes dans le panier. */
  items: CartItem[];
  /** Indique si le tiroir (drawer) du panier est ouvert. */
  isOpen: boolean;

  /**
   * Ajoute un produit au panier dans la variante choisie.
   *
   * @remarks
   * Si une ligne identique (même produit, même taille, même couleur) existe
   * déjà, sa quantité est incrémentée au lieu de créer un doublon.
   *
   * @param product   - Le produit à ajouter.
   * @param selection - La taille et la couleur sélectionnées.
   * @param quantity  - Quantité à ajouter (par défaut `1`).
   */
  addItem: (
    product: Product,
    selection: CartSelection,
    quantity?: number,
  ) => void;

  /**
   * Retire complètement une ligne du panier.
   *
   * @param id - Identifiant de la ligne à supprimer.
   */
  removeItem: (id: string) => void;

  /**
   * Modifie la quantité d'une ligne.
   *
   * @remarks
   * Une quantité ≤ 0 supprime la ligne du panier.
   *
   * @param id       - Identifiant de la ligne concernée.
   * @param quantity - Nouvelle quantité souhaitée.
   */
  updateQuantity: (id: string, quantity: number) => void;

  /** Vide entièrement le panier. */
  clearCart: () => void;

  /** Ouvre le tiroir du panier. */
  openCart: () => void;
  /** Ferme le tiroir du panier. */
  closeCart: () => void;
  /**
   * Force l'état d'ouverture du tiroir.
   *
   * @param open - `true` pour ouvrir, `false` pour fermer.
   */
  setOpen: (open: boolean) => void;
}

/**
 * Construit la clé unique d'une ligne de panier à partir d'une variante.
 *
 * @param slug      - Slug du produit.
 * @param selection - Taille et couleur choisies.
 * @returns Une clé stable identifiant la combinaison produit + variante.
 */
function buildLineId(slug: string, selection: CartSelection): string {
  return `${slug}__${selection.size}__${selection.color}`;
}

/**
 * Store global du panier, propulsé par Zustand et persistant dans le
 * `localStorage`.
 *
 * @description
 * Centralise l'état du panier (lignes + ouverture du tiroir) et les actions
 * pour le manipuler : ajout, suppression, modification de quantité et vidage.
 * La persistance permet de retrouver son panier après un rechargement de page
 * ou une nouvelle visite. L'état `isOpen` est volontairement **exclu** de la
 * persistance (le tiroir ne doit pas se rouvrir tout seul au rechargement).
 *
 * @example
 * ```tsx
 * const addItem = useCartStore((s) => s.addItem);
 * addItem(product, { size: "M", color: "Camel" }, 1);
 * ```
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      addItem: (product, selection, quantity = 1) =>
        set((state) => {
          const id = buildLineId(product.slug, selection);
          const existing = state.items.find((item) => item.id === id);

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              ),
            };
          }

          const newItem: CartItem = {
            id,
            slug: product.slug,
            title: product.title,
            image: product.image,
            price: product.price,
            size: selection.size,
            color: selection.color,
            quantity,
          };

          return { items: [...state.items, newItem] };
        }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.id !== id)
              : state.items.map((item) =>
                  item.id === id ? { ...item, quantity } : item,
                ),
        })),

      clearCart: () => set({ items: [] }),

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setOpen: (open) => set({ isOpen: open }),
    }),
    {
      name: "modeshop-cart",
      storage: createJSONStorage(() => localStorage),
      // On ne persiste que les articles, pas l'état d'ouverture du tiroir.
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

/**
 * Indique si le store persistant a fini d'être réhydraté depuis le
 * `localStorage`.
 *
 * @remarks
 * À utiliser pour éviter tout *mismatch* d'hydratation React : le serveur (et
 * le premier rendu client) considèrent le panier vide, puis le composant se
 * met à jour une fois la réhydratation terminée. La valeur initiale est lue
 * paresseusement via l'API `persist`, et un abonnement met l'état à jour à la
 * fin de la réhydratation.
 *
 * @returns `true` une fois la réhydratation terminée, sinon `false`.
 */
export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    // Abonnement : notifie React à la fin de la réhydratation (client uniquement).
    (onStoreChange) => useCartStore.persist.onFinishHydration(onStoreChange),
    // Snapshot client : l'état réel de réhydratation.
    () => useCartStore.persist.hasHydrated(),
    // Snapshot serveur : jamais réhydraté côté serveur (panier considéré vide).
    () => false,
  );
}

/**
 * Sélecteur : nombre total d'articles dans le panier (somme des quantités).
 *
 * @returns Le nombre total d'unités présentes dans le panier.
 */
export const useCartCount = (): number =>
  useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );

/**
 * Sélecteur : montant total du panier en DZD.
 *
 * @returns La somme `prix × quantité` de toutes les lignes.
 */
export const useCartTotal = (): number =>
  useCartStore((state) =>
    state.items.reduce((total, item) => total + item.price * item.quantity, 0),
  );
