import { Router } from "express";
import {
  listAdmins,
  createAdmin,
  updateAdmin,
  resetAdminPassword,
  deleteAdmin,
} from "../controllers/adminController";
import { requireAuth, requireOwner } from "../middleware/authMiddleware";

/**
 * Routeur de gestion de l'équipe (monté sous `/api/admins`).
 * Toutes les routes exigent une session **OWNER**.
 *
 * | Méthode | Endpoint        | Description                     |
 * |---------|-----------------|---------------------------------|
 * | GET     | `/`             | Liste les administrateurs       |
 * | POST    | `/`             | Crée (invite) un administrateur |
 * | PATCH   | `/:id`          | Met à jour (nom/rôle/actif)     |
 * | POST    | `/:id/password` | Réinitialise le mot de passe    |
 * | DELETE  | `/:id`          | Révoque (supprime) un compte    |
 */
const router: Router = Router();

// Toutes les routes de ce routeur nécessitent une session propriétaire.
router.use(requireAuth, requireOwner);

router.get("/", listAdmins);
router.post("/", createAdmin);
router.patch("/:id", updateAdmin);
router.post("/:id/password", resetAdminPassword);
router.delete("/:id", deleteAdmin);

export default router;
