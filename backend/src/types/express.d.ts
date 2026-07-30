import type { Admin } from "@prisma/client";

/**
 * Augmentation du type `Request` d'Express : le middleware d'authentification
 * attache l'administrateur courant à `req.admin`.
 */
declare global {
  namespace Express {
    interface Request {
      admin?: Admin;
    }
  }
}

export {};
