/**
 * Domaine « Commandes » — types, métadonnées de statut et données mockées.
 *
 * @remarks
 * Une commande est créée côté client depuis la page de paiement puis reçue,
 * visualisée et validée par l'administrateur dans le back-office. Le paiement
 * s'effectuant à la livraison, aucune donnée bancaire n'est stockée.
 */

/**
 * Statut logistique d'une commande.
 *
 * - `pending`   : reçue, en attente de validation par l'admin.
 * - `confirmed` : validée par l'admin, prête à être expédiée.
 * - `shipped`   : remise au livreur.
 * - `delivered` : livrée et payée (paiement à la livraison).
 * - `cancelled` : annulée.
 */
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

/**
 * Métadonnées d'affichage associées à chaque statut (libellé FR + styles).
 */
export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "En attente",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  confirmed: {
    label: "Validée",
    badgeClass: "bg-blue-100 text-blue-800",
  },
  shipped: {
    label: "Expédiée",
    badgeClass: "bg-indigo-100 text-indigo-800",
  },
  delivered: {
    label: "Livrée",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
  cancelled: {
    label: "Annulée",
    badgeClass: "bg-red-100 text-red-700",
  },
};

/**
 * Une ligne de commande (instantané figé au moment de l'achat).
 *
 * @property title    - Nom du produit commandé.
 * @property image    - Image du produit.
 * @property price    - Prix unitaire en DZD.
 * @property size     - Taille choisie.
 * @property color    - Couleur choisie.
 * @property quantity - Quantité commandée.
 */
export interface OrderItem {
  readonly title: string;
  readonly image: string;
  readonly price: number;
  readonly size: string;
  readonly color: string;
  readonly quantity: number;
}

/**
 * Coordonnées de livraison du client.
 *
 * @property fullName - Nom complet du client.
 * @property phone    - Téléphone mobile algérien (05/06/07 + 10 chiffres).
 * @property wilaya   - Code de la wilaya de livraison.
 * @property address  - Adresse précise de livraison.
 */
export interface OrderCustomer {
  readonly fullName: string;
  readonly phone: string;
  readonly wilaya: string;
  readonly address: string;
}

/**
 * Une commande passée par un client.
 *
 * @property id        - Identifiant unique et lisible de la commande.
 * @property createdAt - Date de création au format ISO 8601.
 * @property customer  - Coordonnées de livraison.
 * @property items     - Articles commandés.
 * @property total     - Montant total en DZD (articles + livraison).
 * @property status    - Statut logistique courant.
 */
export interface Order {
  readonly id: string;
  readonly createdAt: string;
  readonly customer: OrderCustomer;
  readonly items: readonly OrderItem[];
  readonly total: number;
  readonly status: OrderStatus;
}

/**
 * Données envoyées au backend pour créer une commande.
 *
 * @property customer - Coordonnées de livraison.
 * @property items    - Articles commandés (instantané du panier).
 * @property total    - Montant total en DZD (articles + livraison).
 */
export interface NewOrderInput {
  customer: OrderCustomer;
  items: OrderItem[];
  total: number;
}
