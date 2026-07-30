import { Router } from "express";
import {
  getAuthStatus,
  bootstrapFirstAdmin,
  login,
  logout,
  me,
  changeOwnPassword,
} from "../controllers/authController";
import { requireAuth } from "../middleware/authMiddleware";

/**
 * Routeur d'authentification (monté sous `/api/auth`).
 *
 * | Méthode | Endpoint     | Accès        | Description                          |
 * |---------|--------------|--------------|--------------------------------------|
 * | GET     | `/status`    | Public       | Indique si un premier admin manque   |
 * | POST    | `/bootstrap` | Public*      | Crée le premier admin (OWNER)        |
 * | POST    | `/login`     | Public       | Connexion                            |
 * | POST    | `/logout`    | Public       | Déconnexion                          |
 * | GET     | `/me`        | Authentifié  | Session courante                     |
 * | POST    | `/password`  | Authentifié  | Change son propre mot de passe       |
 *
 * *`/bootstrap` est auto-verrouillé dès qu'un administrateur existe.
 */
const router: Router = Router();

router.get("/status", getAuthStatus);
router.post("/bootstrap", bootstrapFirstAdmin);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);
router.post("/password", requireAuth, changeOwnPassword);

export default router;
