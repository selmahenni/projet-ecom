import { Router } from "express";
import {
  getAllProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController";
import { requireAuth } from "../middleware/authMiddleware";

/**
 * Routeur Express des ressources **Product** (monté sous `/api/products`).
 *
 * | Méthode | Endpoint  | Description                    |
 * |---------|-----------|--------------------------------|
 * | GET     | `/`       | Liste tous les produits        |
 * | GET     | `/:slug`  | Détail d'un produit par slug   |
 * | POST    | `/`       | Crée un produit                |
 * | PATCH   | `/:id`    | Met à jour un produit          |
 * | DELETE  | `/:id`    | Supprime un produit            |
 */
const router: Router = Router();

// Lecture publique (vitrine) ; écritures réservées aux administrateurs.
router.get("/", getAllProducts);
router.get("/:slug", getProductBySlug);
router.post("/", requireAuth, createProduct);
router.patch("/:id", requireAuth, updateProduct);
router.delete("/:id", requireAuth, deleteProduct);

export default router;
