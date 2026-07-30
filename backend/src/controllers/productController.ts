import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { toProductDTO, slugify, type ColorDTO } from "../lib/dto";

/**
 * Contrôleur des produits — CRUD complet via Prisma.
 *
 * @remarks
 * Toutes les réponses sont façonnées en DTO (voir `lib/dto`) pour correspondre
 * au contrat du frontend. Les identifiants `BigInt` y sont convertis en `string`.
 */

/** Corps attendu lors de la création / mise à jour d'un produit. */
interface ProductBody {
  title?: string;
  description?: string;
  price?: number;
  compareAtPrice?: number | null;
  badge?: "Nouveau" | "Promo" | "" | null;
  image?: string;
  imageAlt?: string;
  sizes?: string[];
  colors?: ColorDTO[];
  categoryId?: string;
  stock?: number;
}

/**
 * Construit l'objet de données Prisma à partir du corps de requête, avec
 * validation minimale. Lève une erreur (message lisible) si un champ requis manque.
 *
 * @param body - Corps de la requête produit.
 * @returns Les données prêtes pour Prisma (hors slug).
 */
function buildProductData(body: ProductBody) {
  const title = body.title?.trim();
  if (!title) throw new Error("Le titre est requis.");
  if (typeof body.price !== "number" || body.price <= 0)
    throw new Error("Le prix doit être un nombre positif.");
  if (!body.categoryId) throw new Error("La catégorie est requise.");
  if (!body.image?.trim()) throw new Error("L'image est requise.");

  return {
    name: title,
    description: body.description?.trim() || null,
    price: body.price,
    compareAtPrice:
      typeof body.compareAtPrice === "number" ? body.compareAtPrice : null,
    badge: body.badge ? body.badge : null,
    imageUrl: body.image.trim(),
    imageAlt: body.imageAlt?.trim() || title,
    sizes: Array.isArray(body.sizes) ? body.sizes : [],
    colors: (Array.isArray(body.colors)
      ? body.colors
      : []) as unknown as Prisma.InputJsonValue,
    stock: typeof body.stock === "number" ? body.stock : 0,
    categoryId: BigInt(body.categoryId),
  };
}

/**
 * Liste tous les produits (les plus récents d'abord).
 *
 * @param _req - Requête Express (non utilisée).
 * @param res  - Réponse Express.
 */
export const getAllProducts = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const products = await prisma.product.findMany({ orderBy: { id: "desc" } });
    res.status(200).json(products.map(toProductDTO));
  } catch (error) {
    console.error("[ProductController] getAllProducts —", error);
    res.status(500).json({ message: "Erreur lors de la récupération des produits." });
  }
};

/**
 * Récupère un produit par son slug.
 *
 * @param req - Requête Express ; `req.params.slug` attendu.
 * @param res - Réponse Express.
 */
export const getProductBySlug = async (
  req: Request<{ slug: string }>,
  res: Response,
): Promise<void> => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
    });
    if (!product) {
      res.status(404).json({ message: "Produit introuvable." });
      return;
    }
    res.status(200).json(toProductDTO(product));
  } catch (error) {
    console.error("[ProductController] getProductBySlug —", error);
    res.status(500).json({ message: "Erreur lors de la récupération du produit." });
  }
};

/**
 * Crée un produit (le slug est généré à partir du titre, avec suffixe unique).
 *
 * @param req - Requête Express ; corps `ProductBody` attendu.
 * @param res - Réponse Express.
 */
export const createProduct = async (
  req: Request<unknown, unknown, ProductBody>,
  res: Response,
): Promise<void> => {
  try {
    const data = buildProductData(req.body);
    const uniqueSuffix = Math.random().toString(36).slice(2, 6);
    const product = await prisma.product.create({
      data: { ...data, slug: `${slugify(data.name)}-${uniqueSuffix}` },
    });
    res.status(201).json(toProductDTO(product));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la création.";
    console.error("[ProductController] createProduct —", error);
    res.status(400).json({ message });
  }
};

/**
 * Met à jour un produit existant (le slug suit le titre s'il change).
 *
 * @param req - Requête Express ; `req.params.id` et corps `ProductBody` attendus.
 * @param res - Réponse Express.
 */
export const updateProduct = async (
  req: Request<{ id: string }, unknown, ProductBody>,
  res: Response,
): Promise<void> => {
  try {
    const data = buildProductData(req.body);
    const product = await prisma.product.update({
      where: { id: BigInt(req.params.id) },
      data: { ...data, slug: `${slugify(data.name)}-${req.params.id}` },
    });
    res.status(200).json(toProductDTO(product));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Mise à jour impossible.";
    console.error("[ProductController] updateProduct —", error);
    res.status(400).json({ message });
  }
};

/**
 * Supprime un produit.
 *
 * @param req - Requête Express ; `req.params.id` attendu.
 * @param res - Réponse Express.
 */
export const deleteProduct = async (
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> => {
  try {
    await prisma.product.delete({ where: { id: BigInt(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    console.error("[ProductController] deleteProduct —", error);
    res.status(404).json({ message: "Produit introuvable ou suppression impossible." });
  }
};
