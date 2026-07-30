import { Router } from "express";
import {
  getAllOrders,
  createOrder,
  updateOrderStatus,
} from "../controllers/orderController";
import { requireAuth } from "../middleware/authMiddleware";

/**
 * Routeur Express des ressources **Order** (monté sous `/api/orders`).
 *
 * | Méthode | Endpoint      | Description                          |
 * |---------|---------------|--------------------------------------|
 * | GET     | `/`           | Liste toutes les commandes (admin)   |
 * | POST    | `/`           | Crée une commande (client)           |
 * | PATCH   | `/:id/status` | Met à jour le statut d'une commande  |
 */
const router: Router = Router();

// Création publique (checkout client) ; consultation et validation réservées
// aux administrateurs.
router.get("/", requireAuth, getAllOrders);
router.post("/", createOrder);
router.patch("/:id/status", requireAuth, updateOrderStatus);

export default router;
