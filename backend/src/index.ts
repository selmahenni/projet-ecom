import express, { Application, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import productRoutes from "./routes/productRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import orderRoutes from "./routes/orderRoutes";
import authRoutes from "./routes/authRoutes";
import adminRoutes from "./routes/adminRoutes";
import { bootstrapFirstAdmin } from "./controllers/authController";
import { prisma } from "./lib/prisma";

// ─── Configuration de l'environnement ────────────────────────────────────────
dotenv.config();

const app: Application = express();
const PORT: number = parseInt(process.env.PORT || "3001", 10);

// ─── Middlewares globaux ─────────────────────────────────────────────────────

/**
 * CORS : autorise les requêtes cross-origin du front-end Next.js.
 *
 * @remarks
 * En développement, on accepte les origines locales usuelles (3000/3001) ainsi
 * que toute origine listée dans `CORS_ORIGIN` (séparées par des virgules).
 */
const allowedOrigins = (
  process.env.CORS_ORIGIN ?? "http://localhost:3000,http://localhost:3001"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

/** Parsing du corps des requêtes en JSON */
app.use(express.json());

/** Parsing des données URL-encoded (formulaires) */
app.use(express.urlencoded({ extended: true }));

/** Parsing des cookies (jeton de session httpOnly) */
app.use(cookieParser());

// ─── Routes ──────────────────────────────────────────────────────────────────

/**
 * @route   GET /api/health
 * @desc    Endpoint de vérification de santé du serveur.
 * @access  Public
 */
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

/**
 * @route   POST /api/setup
 * @desc    Configuration initiale « Zero Config » — crée le premier admin
 *          (OWNER) puis se verrouille automatiquement.
 * @access  Public, auto-verrouillé dès qu'un admin existe.
 */
app.post("/api/setup", bootstrapFirstAdmin);

/** Montage des routeurs de ressources */
app.use("/api/auth", authRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);

// ─── Démarrage du serveur ────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚀  Serveur démarré sur http://localhost:${PORT}`);
  console.log(`⚙️   Setup       → /api/setup`);
  console.log(`🔐  Auth        → /api/auth`);
  console.log(`👥  Équipe      → /api/admins`);
  console.log(`📦  Produits    → /api/products`);
  console.log(`🗂️   Catégories  → /api/categories`);
  console.log(`🧾  Commandes   → /api/orders`);
  console.log(`❤️   Health      → /api/health\n`);
});

// ─── Arrêt propre (graceful shutdown) ────────────────────────────────────────

/**
 * Ferme proprement la connexion Prisma lorsque le processus reçoit
 * un signal d'arrêt (SIGINT / SIGTERM).
 */
const gracefulShutdown = async (): Promise<void> => {
  console.log("\n🛑  Arrêt du serveur en cours...");
  await prisma.$disconnect();
  console.log("✅  Connexion Prisma fermée. Au revoir !\n");
  process.exit(0);
};

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);
