import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { toCategoryDTO, slugify } from "../lib/dto";

/**
 * Contrôleur des catégories — CRUD complet via Prisma.
 *
 * @remarks
 * Toutes les réponses sont façonnées en DTO (identifiants `BigInt` convertis en
 * `string`) pour correspondre au contrat du frontend Next.js.
 */

/**
 * Liste toutes les catégories, triées par date de création (plus anciennes d'abord).
 *
 * @param _req - Requête Express (non utilisée).
 * @param res  - Réponse Express.
 */
export const getAllCategories = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
    });
    res.status(200).json(categories.map(toCategoryDTO));
  } catch (error) {
    console.error("[CategoryController] getAllCategories —", error);
    res.status(500).json({ message: "Erreur lors de la récupération des catégories." });
  }
};

/**
 * Crée une nouvelle catégorie.
 *
 * @param req - Requête Express ; `req.body.name` est attendu.
 * @param res - Réponse Express.
 */
export const createCategory = async (
  req: Request<unknown, unknown, { name?: string }>,
  res: Response,
): Promise<void> => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      res.status(400).json({ message: "Le nom de la catégorie est requis." });
      return;
    }

    const category = await prisma.category.create({
      data: { name, slug: slugify(name) },
    });
    res.status(201).json(toCategoryDTO(category));
  } catch (error) {
    console.error("[CategoryController] createCategory —", error);
    res.status(500).json({ message: "Erreur lors de la création de la catégorie." });
  }
};

/**
 * Renomme une catégorie existante (met aussi à jour son slug).
 *
 * @param req - Requête Express ; `req.params.id` et `req.body.name` attendus.
 * @param res - Réponse Express.
 */
export const updateCategory = async (
  req: Request<{ id: string }, unknown, { name?: string }>,
  res: Response,
): Promise<void> => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      res.status(400).json({ message: "Le nom de la catégorie est requis." });
      return;
    }

    const category = await prisma.category.update({
      where: { id: BigInt(req.params.id) },
      data: { name, slug: slugify(name) },
    });
    res.status(200).json(toCategoryDTO(category));
  } catch (error) {
    console.error("[CategoryController] updateCategory —", error);
    res.status(404).json({ message: "Catégorie introuvable ou mise à jour impossible." });
  }
};

/**
 * Supprime une catégorie (et, en cascade, ses produits).
 *
 * @param req - Requête Express ; `req.params.id` attendu.
 * @param res - Réponse Express.
 */
export const deleteCategory = async (
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> => {
  try {
    await prisma.category.delete({ where: { id: BigInt(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    console.error("[CategoryController] deleteCategory —", error);
    res.status(404).json({ message: "Catégorie introuvable ou suppression impossible." });
  }
};
