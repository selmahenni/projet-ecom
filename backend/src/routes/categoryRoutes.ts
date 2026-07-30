import { Router } from "express";
import {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController";
import { requireAuth } from "../middleware/authMiddleware";

/**
 * Routeur Express des ressources **Category** (monté sous `/api/categories`).
 *
 * | Méthode | Endpoint | Description                |
 * |---------|----------|----------------------------|
 * | GET     | `/`      | Liste toutes les catégories|
 * | POST    | `/`      | Crée une catégorie         |
 * | PATCH   | `/:id`   | Renomme une catégorie      |
 * | DELETE  | `/:id`   | Supprime une catégorie     |
 */
const router: Router = Router();

// Lecture publique (vitrine) ; écritures réservées aux administrateurs.
router.get("/", getAllCategories);
router.post("/", requireAuth, createCategory);
router.patch("/:id", requireAuth, updateCategory);
router.delete("/:id", requireAuth, deleteCategory);

export default router;
