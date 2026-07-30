import type {
  Category,
  Product,
  Order,
  OrderItem,
  OrderStatus,
} from "@prisma/client";

/**
 * Utilitaires de transformation Prisma → DTO d'API.
 *
 * @remarks
 * Les identifiants Prisma sont des `BigInt`, non sérialisables tels quels par
 * `JSON.stringify` (et donc par `res.json`). On les convertit systématiquement
 * en `string`, et l'on façonne les objets pour correspondre exactement au
 * contrat attendu par le frontend Next.js.
 */

/** Une couleur de produit (nom + code hexadécimal). */
export interface ColorDTO {
  name: string;
  hex: string;
}

/** Représentation d'une catégorie côté API. */
export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
}

/** Représentation d'un produit côté API (aligné sur la vitrine). */
export interface ProductDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  badge?: "Nouveau" | "Promo";
  image: string;
  imageAlt: string;
  sizes: string[];
  colors: ColorDTO[];
  categoryId: string;
  stock: number;
}

/** Statut de commande exposé au frontend (minuscules). */
export type OrderStatusDTO =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

/** Représentation d'une commande côté API. */
export interface OrderDTO {
  id: string;
  createdAt: string;
  customer: {
    fullName: string;
    phone: string;
    wilaya: string;
    address: string;
  };
  items: {
    title: string;
    image: string;
    price: number;
    size: string;
    color: string;
    quantity: number;
  }[];
  total: number;
  status: OrderStatusDTO;
}

/** Convertit une catégorie Prisma en DTO. */
export function toCategoryDTO(category: Category): CategoryDTO {
  return {
    id: category.id.toString(),
    name: category.name,
    slug: category.slug,
  };
}

/** Convertit un produit Prisma en DTO. */
export function toProductDTO(product: Product): ProductDTO {
  return {
    id: product.id.toString(),
    slug: product.slug,
    title: product.name,
    description: product.description ?? "",
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? undefined,
    badge: (product.badge as ProductDTO["badge"]) ?? undefined,
    image: product.imageUrl,
    imageAlt: product.imageAlt ?? product.name,
    sizes: product.sizes,
    colors: (product.colors as unknown as ColorDTO[]) ?? [],
    categoryId: product.categoryId.toString(),
    stock: product.stock,
  };
}

/** Correspondance statut Prisma (enum) → statut DTO (minuscules). */
const STATUS_TO_DTO: Record<OrderStatus, OrderStatusDTO> = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

/** Correspondance statut DTO (minuscules) → statut Prisma (enum). */
export const STATUS_FROM_DTO: Record<OrderStatusDTO, OrderStatus> = {
  pending: "PENDING",
  confirmed: "CONFIRMED",
  shipped: "SHIPPED",
  delivered: "DELIVERED",
  cancelled: "CANCELLED",
};

/** Convertit une commande Prisma (avec ses items) en DTO. */
export function toOrderDTO(order: Order & { items: OrderItem[] }): OrderDTO {
  return {
    id: order.id.toString(),
    createdAt: order.createdAt.toISOString(),
    customer: {
      fullName: order.customerName,
      phone: order.customerPhone,
      wilaya: order.wilayaCode,
      address: order.address,
    },
    items: order.items.map((item) => ({
      title: item.title,
      image: item.imageUrl,
      price: item.unitPrice,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
    })),
    total: order.totalAmount,
    status: STATUS_TO_DTO[order.status],
  };
}

/**
 * Transforme un texte en slug d'URL (minuscules, sans accents ni espaces).
 *
 * @param value - Texte source.
 * @returns Un slug utilisable dans une URL.
 */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
