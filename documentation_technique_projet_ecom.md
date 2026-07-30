# Documentation technique — `projet-ecom`

> **Audit réalisé le 26 juillet 2026** — analyse directe de chaque fichier source du monorepo.

---

## Table des matières

1. [Architecture et configuration globale](#1-architecture-et-configuration-globale)
2. [Stack Backend (API REST & Base de données)](#2-stack-backend-api-rest--base-de-données)
3. [Stack Frontend (Next.js App Router)](#3-stack-frontend-nextjs-app-router)
4. [Récapitulatif pour Git](#4-récapitulatif-pour-git)

---

## 1. Architecture et configuration globale

### 1.1 Structure du Monorepo

```
projet-ecom/
├── .gitignore                      ← Ignore racine (IDE, OS, node_modules)
├── README.md                       ← Documentation utilisateur
│
├── backend/                        ← API REST Express + Prisma
│   ├── .env / .env.example         ← Variables d'environnement
│   ├── .gitignore                  ← Ignore spécifique backend
│   ├── package.json                ← Dépendances & scripts npm
│   ├── tsconfig.json               ← Configuration TypeScript (ES2022, Node16)
│   ├── prisma.config.ts            ← Configuration Prisma 7 (datasource, migrations)
│   ├── prisma/
│   │   ├── schema.prisma           ← Schéma de la base de données
│   │   └── seed.ts                 ← Script de peuplement (3 catégories, 8 produits)
│   └── src/
│       ├── index.ts                ← Point d'entrée Express
│       ├── controllers/            ← Logique métier (5 contrôleurs)
│       ├── routes/                 ← Déclarations des routes (5 routeurs)
│       ├── middleware/             ← Middleware d'authentification JWT
│       ├── lib/                    ← Utilitaires (auth, prisma, DTO)
│       ├── scripts/                ← Script CLI de création admin
│       └── types/                  ← Augmentation de types Express
│
└── frontend/                       ← Application Next.js 16 (App Router)
    ├── .env.local / .env.example   ← Variables d'environnement
    ├── .gitignore                  ← Ignore spécifique frontend
    ├── package.json                ← Dépendances & scripts npm
    ├── tsconfig.json               ← Configuration TypeScript (bundler)
    ├── next.config.ts              ← Configuration Next.js (images Unsplash)
    ├── proxy.ts                    ← Middleware Next.js (barrière JWT admin)
    ├── components.json             ← Configuration shadcn/ui (base-nova)
    ├── app/                        ← Routes (App Router, route groups)
    ├── components/                 ← Composants réutilisables
    ├── hooks/                      ← Hooks React Query (4 modules)
    ├── lib/                        ← Types domaine, API client, utilitaires
    └── store/                      ← State management Zustand (panier)
```

> [!IMPORTANT]
> Le monorepo est **plat** (pas de workspace manager comme Turborepo) : chaque dossier (`backend/`, `frontend/`) s'installe et se lance indépendamment via `npm install` + `npm run dev`.

---

### 1.2 Stratégie de versionnement (.gitignore)

Trois fichiers `.gitignore` à trois niveaux de portée :

#### Racine — [.gitignore](file:///c:/Users/Admin/Desktop/projet-ecom/.gitignore)

```gitignore
.claude/          # Outils IA
.vscode/          # Configuration IDE
.idea/            # JetBrains
.DS_Store         # macOS
Thumbs.db         # Windows
node_modules/     # Dépendances (les deux sous-projets)
```

#### Backend — [backend/.gitignore](file:///c:/Users/Admin/Desktop/projet-ecom/backend/.gitignore)

```gitignore
node_modules/
.env              # Variables sensibles
.env.local
.env.*
!.env.example     # ← Exception : le template est versionné
dist/             # Build TypeScript compilé
build/
/generated/prisma # Client Prisma généré
*.log
.DS_Store
```

#### Frontend — [frontend/.gitignore](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/.gitignore)

```gitignore
node_modules/
/.next/           # Build Next.js
/out/             # Export statique
.env / .env.local / .env.*
!.env.example     # ← Exception : le template est versionné
/build
/coverage
*.log
*.tsbuildinfo
next-env.d.ts
.vercel
```

> [!TIP]
> Le pattern `.env.*` suivi de `!.env.example` garantit que les secrets ne seront **jamais** commités, tandis que le template `.env.example` reste versionné comme documentation.

---

### 1.3 Gestion des variables d'environnement

#### Backend — [backend/.env.example](file:///c:/Users/Admin/Desktop/projet-ecom/backend/.env.example)

| Variable | Rôle | Exemple |
|---|---|---|
| `DATABASE_URL` | URL applicative PostgreSQL (pooler, port 6543) | `postgresql://user:pass@host:6543/postgres?pgbouncer=true` |
| `DIRECT_DATABASE_URL` | URL directe (port 5432) — pour `prisma db push` / migrations | `postgresql://user:pass@host:5432/postgres` |
| `PORT` | Port du serveur Express | `3001` |
| `CORS_ORIGIN` | Origines autorisées (séparées par virgule) | `http://localhost:3000` |
| `AUTH_SECRET` | Secret de signature JWT (≥ 16 caractères, **obligatoire**) | `remplacez-moi-par-un-secret-fort...` |
| `SESSION_TTL_DAYS` | Durée de vie de la session en jours | `7` |
| `COOKIE_SAMESITE` | Politique SameSite du cookie | `lax` |
| `COOKIE_SECURE` | Cookie sécurisé (HTTPS uniquement) | `false` |
| `COOKIE_DOMAIN` | Domaine parent partagé (production) | `.mondomaine.com` |
| `ADMIN_EMAIL` | (optionnel) E-mail pour `npm run create-admin` | `owner@mondomaine.com` |
| `ADMIN_PASSWORD` | (optionnel) Mot de passe pour `npm run create-admin` | `ChangezCeMotDePasse123` |
| `ADMIN_NAME` | (optionnel) Nom pour `npm run create-admin` | `Propriétaire` |

#### Frontend — [frontend/.env.example](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/.env.example)

| Variable | Rôle | Exemple |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL publique de l'API (exposée au navigateur) | `http://localhost:3001/api` |
| `AUTH_SECRET` | Secret partagé avec le backend (vérification JWT côté proxy) — **jamais** préfixé `NEXT_PUBLIC_` | `doit-correspondre-exactement-au-AUTH_SECRET-du-backend` |

> [!CAUTION]
> `AUTH_SECRET` doit être **identique** entre backend et frontend. Le frontend l'utilise **uniquement côté serveur** dans [proxy.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/proxy.ts) pour vérifier la signature JWT — il n'est jamais exposé au navigateur.

---

## 2. Stack Backend (API REST & Base de données)

### 2.1 Technologies et dépendances

| Technologie | Version | Rôle |
|---|---|---|
| **Express** | `5.2.1` | Framework HTTP |
| **Prisma** | `7.8.0` | ORM + migrations |
| **@prisma/adapter-pg** | `7.8.0` | Adapteur PostgreSQL (Client Engine, Prisma 7) |
| **pg** | `8.22.0` | Driver PostgreSQL natif |
| **bcryptjs** | `3.0.3` | Hachage de mots de passe (12 rounds) |
| **jsonwebtoken** | `9.0.3` | Émission et vérification JWT |
| **cookie-parser** | `1.4.7` | Parsing des cookies httpOnly |
| **cors** | `2.8.6` | Cross-Origin Resource Sharing |
| **dotenv** | `17.4.2` | Chargement des `.env` |
| **TypeScript** | `7.0.2` | Typage statique |
| **tsx** | `4.23.0` | Exécution TS sans compilation (`npm run dev`) |

Scripts npm ([package.json](file:///c:/Users/Admin/Desktop/projet-ecom/backend/package.json)) :

```json
"dev":          "tsx watch src/index.ts",
"build":        "tsc",
"start":        "node dist/index.js",
"seed":         "tsx prisma/seed.ts",
"create-admin": "tsx src/scripts/createAdmin.ts"
```

---

### 2.2 Schéma Prisma

**Fichier** : [backend/prisma/schema.prisma](file:///c:/Users/Admin/Desktop/projet-ecom/backend/prisma/schema.prisma)

**Configuration** :

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}
```

> [!NOTE]
> L'URL de la datasource n'est **pas** codée dans `schema.prisma`. Elle est injectée dynamiquement via [prisma.config.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/prisma.config.ts), qui lit `DATABASE_URL` et `DIRECT_DATABASE_URL` depuis l'environnement. Ce mécanisme est imposé par Prisma 7+.

#### Modèles, champs et relations

```mermaid
erDiagram
    Admin {
        BigInt id PK
        String email UK
        String name
        String passwordHash
        AdminRole role
        Boolean isActive
        DateTime createdAt
        DateTime lastLoginAt
    }

    Category {
        BigInt id PK
        String name
        String slug UK
        DateTime createdAt
    }

    Product {
        BigInt id PK
        BigInt categoryId FK
        String name
        String slug UK
        String description
        Float price
        Float compareAtPrice
        String badge
        String imageUrl
        String imageAlt
        String[] sizes
        Json colors
        Int stock
        DateTime createdAt
    }

    Order {
        BigInt id PK
        OrderStatus status
        String customerName
        String customerPhone
        String wilayaCode
        String address
        Float totalAmount
        DateTime createdAt
    }

    OrderItem {
        BigInt id PK
        BigInt orderId FK
        String title
        String imageUrl
        Float unitPrice
        String size
        String color
        Int quantity
    }

    Category ||--o{ Product : "has many"
    Order ||--o{ OrderItem : "has many"
```

#### Détail des modèles

**`Admin`** — Compte administrateur du back-office :

| Champ | Type | Contraintes | Description |
|---|---|---|---|
| `id` | `BigInt` | `@id @default(autoincrement())` | Clé primaire auto-incrémentée |
| `email` | `String` | `@unique` | Adresse e-mail (login) |
| `name` | `String` | — | Nom affiché |
| `passwordHash` | `String` | — | Hash bcrypt (12 rounds) |
| `role` | `AdminRole` | `@default(ADMIN)` | `OWNER` ou `ADMIN` |
| `isActive` | `Boolean` | `@default(true)` | Permet la révocation sans suppression |
| `createdAt` | `DateTime` | `@default(now())` | Date de création |
| `lastLoginAt` | `DateTime?` | nullable | Dernière connexion |

**`Category`** — Catégorie du catalogue :

| Champ | Type | Contraintes |
|---|---|---|
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `name` | `String` | — |
| `slug` | `String` | `@unique` |
| `products` | `Product[]` | Relation inverse |
| `createdAt` | `DateTime` | `@default(now())` |

**`Product`** — Article du catalogue :

| Champ | Type | Contraintes | Notes |
|---|---|---|---|
| `id` | `BigInt` | `@id @default(autoincrement())` | |
| `categoryId` | `BigInt` | FK → `Category.id` | `onDelete: Cascade` |
| `name` | `String` | — | |
| `slug` | `String` | `@unique` | |
| `description` | `String?` | nullable | |
| `price` | `Float` | — | En DZD |
| `compareAtPrice` | `Float?` | nullable | Ancien prix (promo) |
| `badge` | `String?` | nullable | `"Nouveau"` / `"Promo"` |
| `imageUrl` | `String` | — | |
| `imageAlt` | `String?` | nullable | |
| `sizes` | `String[]` | tableau PostgreSQL | Ex. `["S","M","L"]` |
| `colors` | `Json` | JSON PostgreSQL | Ex. `[{"name":"Camel","hex":"#c19a6b"}]` |
| `stock` | `Int` | `@default(0)` | |
| `createdAt` | `DateTime` | `@default(now())` | |

> Index composé : `@@index([categoryId])` pour accélérer les jointures catégorie → produits.

**`Order`** — Commande client (paiement à la livraison) :

| Champ | Type | Contraintes |
|---|---|---|
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `status` | `OrderStatus` | `@default(PENDING)` |
| `customerName` | `String` | — |
| `customerPhone` | `String` | — |
| `wilayaCode` | `String` | Code wilaya (01–58) |
| `address` | `String` | — |
| `totalAmount` | `Float` | En DZD |
| `createdAt` | `DateTime` | `@default(now())` |
| `items` | `OrderItem[]` | Relation 1→N |

**`OrderItem`** — Ligne de commande (instantané figé) :

| Champ | Type | Contraintes |
|---|---|---|
| `id` | `BigInt` | `@id @default(autoincrement())` |
| `orderId` | `BigInt` | FK → `Order.id`, `onDelete: Cascade` |
| `title` | `String` | Nom du produit au moment de l'achat |
| `imageUrl` | `String` | — |
| `unitPrice` | `Float` | — |
| `size` | `String` | — |
| `color` | `String` | — |
| `quantity` | `Int` | — |

> Index : `@@index([orderId])`.

#### Énumérations

```prisma
enum AdminRole {
  OWNER    // Compte maître (gère l'équipe)
  ADMIN    // Administrateur standard
}

enum OrderStatus {
  PENDING     // En attente de validation
  CONFIRMED   // Validée par l'admin
  SHIPPED     // Expédiée
  DELIVERED   // Livrée et payée
  CANCELLED   // Annulée
}
```

---

### 2.3 Configuration du serveur Express

**Fichier** : [backend/src/index.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/index.ts) (108 lignes)

#### Initialisation

```typescript
import express, { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();
const app: Application = express();
const PORT: number = parseInt(process.env.PORT || "3001", 10);
```

#### Middlewares globaux (dans l'ordre de montage)

| # | Middleware | Rôle |
|---|---|---|
| 1 | `cors(...)` | Autorise les origines définies par `CORS_ORIGIN` (défaut : `localhost:3000,3001`). Méthodes : GET, POST, PATCH, PUT, DELETE, OPTIONS. `credentials: true`. |
| 2 | `express.json()` | Parse le corps des requêtes en JSON |
| 3 | `express.urlencoded({ extended: true })` | Parse les formulaires URL-encoded |
| 4 | `cookieParser()` | Parse les cookies (nécessaire pour le jeton de session httpOnly) |

#### Table de routage complète

| Méthode | Endpoint | Contrôleur / Routeur | Accès |
|---|---|---|---|
| `GET` | `/api/health` | Inline (retourne `{ status, timestamp }`) | Public |
| `POST` | `/api/setup` | `bootstrapFirstAdmin` (alias) | Public, auto-verrouillé |
| — | `/api/auth/*` | `authRoutes` | Mixte |
| — | `/api/admins/*` | `adminRoutes` | OWNER |
| — | `/api/products/*` | `productRoutes` | Lecture publique / Écriture auth |
| — | `/api/categories/*` | `categoryRoutes` | Lecture publique / Écriture auth |
| — | `/api/orders/*` | `orderRoutes` | Création publique / Lecture auth |

#### Graceful Shutdown

```typescript
const gracefulShutdown = async (): Promise<void> => {
  await prisma.$disconnect();
  process.exit(0);
};
process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);
```

#### Client Prisma — [backend/src/lib/prisma.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/lib/prisma.ts)

Singleton Prisma utilisant l'architecture **Client Engine** de Prisma 7 :

```typescript
function createPrismaClient(): PrismaClient {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

// En développement : stocké sur globalThis pour survivre au hot-reload tsx.
const prisma: PrismaClient = globalThis.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;
```

---

### 2.4 Mécanisme d'authentification & sécurité

#### 2.4.1 Bibliothèque auth — [backend/src/lib/auth.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/lib/auth.ts) (151 lignes)

**Constantes et types exportés :**

```typescript
export const SESSION_COOKIE = "admin_session";    // Nom du cookie httpOnly
const BCRYPT_ROUNDS = 12;                          // Coût bcrypt

export interface SessionPayload {
  sub: string;     // Admin.id (BigInt → string)
  email: string;
  role: Admin["role"];
}

export interface AdminDTO {
  id: string;
  email: string;
  name: string;
  role: Admin["role"];
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}
```

**Fonctions :**

| Fonction | Signature | Rôle |
|---|---|---|
| `hashPassword` | `(plain: string) → Promise<string>` | Hachage bcrypt 12 rounds |
| `verifyPassword` | `(plain: string, hash: string) → Promise<boolean>` | Comparaison bcrypt |
| `signSession` | `(admin: Admin) → string` | Signe un JWT avec `AUTH_SECRET` (durée : `SESSION_TTL_DAYS` × 24h) |
| `verifySession` | `(token: string) → SessionPayload \| null` | Vérifie le JWT, `null` si invalide/expiré |
| `sessionCookieOptions` | `() → CookieOptions` | Options du cookie : `httpOnly`, `secure`, `sameSite`, `domain`, `path`, `maxAge` |
| `toAdminDTO` | `(admin: Admin) → AdminDTO` | Transforme un admin Prisma en DTO (sans `passwordHash`, `BigInt` → `string`) |

**Sécurité critique — validation du secret au démarrage :**

```typescript
export const AUTH_SECRET: string = (() => {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "[Auth] AUTH_SECRET manquant ou trop court (≥ 16 caractères requis)."
    );
  }
  return secret;
})();
```

> [!WARNING]
> L'application **refuse de démarrer** si `AUTH_SECRET` est absent ou fait moins de 16 caractères. Pas de secret par défaut faible.

---

#### 2.4.2 Middleware JWT — [backend/src/middleware/authMiddleware.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/middleware/authMiddleware.ts) (80 lignes)

Deux middlewares exportés :

**`requireAuth`** `(req, res, next) → Promise<void>`

```mermaid
flowchart TD
    A["Requête entrante"] --> B{"Cookie admin_session\nou Header Bearer ?"}
    B -->|"Absent"| C["401 — Authentification requise"]
    B -->|"Présent"| D["verifySession(token)"]
    D -->|"null (expiré/forgé)"| E["401 — Session invalide ou expirée"]
    D -->|"SessionPayload"| F["prisma.admin.findUnique(payload.sub)"]
    F -->|"null ou !isActive"| G["401 — Compte introuvable ou désactivé"]
    F -->|"Admin trouvé"| H["req.admin = admin → next()"]
```

Points clés :
- **Extraction du token** : d'abord depuis le cookie `admin_session`, sinon depuis le header `Authorization: Bearer <token>` (utile pour tests/API tierces).
- **Recharge en base** à chaque requête : garantit qu'un compte désactivé ou supprimé perd l'accès **instantanément**, sans attendre l'expiration du JWT.

**`requireOwner`** `(req, res, next) → void`

```typescript
export function requireOwner(req, res, next): void {
  if (req.admin?.role !== "OWNER") {
    res.status(403).json({ message: "Action réservée au propriétaire." });
    return;
  }
  next();
}
```

> Toujours chaîné **après** `requireAuth` pour avoir `req.admin` disponible.

**Augmentation de types Express** — [backend/src/types/express.d.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/types/express.d.ts) :

```typescript
declare global {
  namespace Express {
    interface Request {
      admin?: Admin;
    }
  }
}
```

---

#### 2.4.3 Routes d'authentification — [backend/src/routes/authRoutes.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/routes/authRoutes.ts)

Montées sous `/api/auth` :

| Méthode | Endpoint | Contrôleur | Accès | Description |
|---|---|---|---|---|
| `GET` | `/status` | `getAuthStatus` | Public | Retourne `{ needsSetup: boolean, adminCount: number }` |
| `POST` | `/bootstrap` | `bootstrapFirstAdmin` | Public* | Crée le premier admin `OWNER` |
| `POST` | `/login` | `login` | Public | Connexion (pose le cookie JWT) |
| `POST` | `/logout` | `logout` | Public | Déconnexion (efface le cookie) |
| `GET` | `/me` | `me` | Authentifié | Retourne l'admin courant |
| `POST` | `/password` | `changeOwnPassword` | Authentifié | Change son propre mot de passe |

\* `/bootstrap` est auto-verrouillé dès qu'un admin existe.

**Flux de `/api/auth/login`** — [authController.ts L110-L143](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/controllers/authController.ts#L110-L143) :

```mermaid
flowchart TD
    A["POST /api/auth/login\n{ email, password }"] --> B{"email et password\nprésents ?"}
    B -->|"Non"| C["400 — E-mail et mot de passe requis"]
    B -->|"Oui"| D["prisma.admin.findUnique({ email })"]
    D -->|"null ou !isActive"| E["401 — Identifiants incorrects"]
    D -->|"Admin trouvé"| F["verifyPassword(password, admin.passwordHash)"]
    F -->|"false"| E
    F -->|"true"| G["prisma.admin.update({ lastLoginAt })"]
    G --> H["signSession(admin) → cookie httpOnly"]
    H --> I["200 — AdminDTO"]
```

**Flux de `/api/auth/me`** — [authController.ts L163-L169](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/controllers/authController.ts#L163-L169) :

```typescript
export const me = (req: Request, res: Response): void => {
  if (!req.admin) {
    res.status(401).json({ message: "Non authentifié." });
    return;
  }
  res.status(200).json(toAdminDTO(req.admin));
};
```

> [!NOTE]
> `me` est protégé par le middleware `requireAuth` (voir le routeur). Si l'exécution atteint le contrôleur, `req.admin` est garanti non-null — la vérification `if (!req.admin)` est un filet de sécurité additionnel.

---

### 2.5 Logique « Zero Config » — `/api/setup`

Le flux « Zero Config » permet de créer le premier administrateur (compte `OWNER`) sans toucher à la base de données manuellement.

**Deux points d'entrée identiques :**
- `POST /api/setup` — alias déclaré directement dans [index.ts L71](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/index.ts#L71)
- `POST /api/auth/bootstrap` — via le routeur auth

Les deux appellent le même contrôleur : [bootstrapFirstAdmin](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/controllers/authController.ts#L61-L101).

**Flux complet :**

```mermaid
flowchart TD
    A["POST /api/setup\n{ email, name, password }"] --> B["prisma.admin.count()"]
    B -->|"count > 0"| C["403 — Configuration déjà effectuée\n(ROUTE VERROUILLÉE)"]
    B -->|"count === 0"| D{"Validation :\nemail valide ?\nname présent ?\npassword ≥ 8 ?"}
    D -->|"Échec"| E["400 — Message d'erreur"]
    D -->|"OK"| F["prisma.admin.create({\n  role: 'OWNER',\n  passwordHash: bcrypt.hash(password, 12)\n})"]
    F --> G["signSession(admin) → cookie httpOnly"]
    G --> H["201 — AdminDTO"]
```

**Mécanisme de verrouillage** : la ligne `const count = await prisma.admin.count(); if (count > 0) → 403` est le **verrou atomique**. Dès qu'un seul admin existe en base, toute nouvelle tentative est bloquée avec un message explicite.

**Alternative CLI** — [backend/src/scripts/createAdmin.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/scripts/createAdmin.ts) :

Script non-interactif lisant `ADMIN_EMAIL`, `ADMIN_PASSWORD` et `ADMIN_NAME` depuis l'environnement. Utilisable en CI/CD :

```bash
ADMIN_EMAIL=owner@site.com ADMIN_PASSWORD=Secret123 npm run create-admin
```

> Vérifie également qu'aucun `OWNER` n'existe déjà avant de créer.

---

### 2.6 Routes CRUD complètes

#### Produits — [productRoutes.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/routes/productRoutes.ts) + [productController.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/controllers/productController.ts)

| Méthode | Endpoint | Accès | Contrôleur |
|---|---|---|---|
| `GET` | `/api/products` | Public | `getAllProducts` — tri `id: desc` |
| `GET` | `/api/products/:slug` | Public | `getProductBySlug` |
| `POST` | `/api/products` | Auth | `createProduct` — slug généré : `slugify(name)-{random4}` |
| `PATCH` | `/api/products/:id` | Auth | `updateProduct` — slug regénéré |
| `DELETE` | `/api/products/:id` | Auth | `deleteProduct` |

#### Catégories — [categoryRoutes.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/routes/categoryRoutes.ts) + [categoryController.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/controllers/categoryController.ts)

| Méthode | Endpoint | Accès | Contrôleur |
|---|---|---|---|
| `GET` | `/api/categories` | Public | `getAllCategories` — tri `createdAt: asc` |
| `POST` | `/api/categories` | Auth | `createCategory` |
| `PATCH` | `/api/categories/:id` | Auth | `updateCategory` |
| `DELETE` | `/api/categories/:id` | Auth | `deleteCategory` — cascade sur les produits |

#### Commandes — [orderRoutes.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/routes/orderRoutes.ts) + [orderController.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/controllers/orderController.ts)

| Méthode | Endpoint | Accès | Contrôleur |
|---|---|---|---|
| `GET` | `/api/orders` | Auth | `getAllOrders` — inclut `items`, tri `createdAt: desc` |
| `POST` | `/api/orders` | Public | `createOrder` — validation client, transaction Prisma |
| `PATCH` | `/api/orders/:id/status` | Auth | `updateOrderStatus` — statut DTO → Prisma enum |

#### Équipe admin — [adminRoutes.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/routes/adminRoutes.ts) + [adminController.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/controllers/adminController.ts)

Toutes les routes exigent `requireAuth` + `requireOwner` :

| Méthode | Endpoint | Contrôleur |
|---|---|---|
| `GET` | `/api/admins` | `listAdmins` |
| `POST` | `/api/admins` | `createAdmin` — vérifie unicité e-mail |
| `PATCH` | `/api/admins/:id` | `updateAdmin` — garde-fous anti-verrouillage |
| `POST` | `/api/admins/:id/password` | `resetAdminPassword` |
| `DELETE` | `/api/admins/:id` | `deleteAdmin` — interdit l'auto-suppression |

> [!IMPORTANT]
> **Garde-fous de sécurité** dans `adminController.ts` :
> - Impossible de se rétrograder soi-même (`OWNER` → `ADMIN`)
> - Impossible de se désactiver soi-même
> - Impossible de supprimer son propre compte
> - Impossible de supprimer ou rétrograder le **dernier** `OWNER` actif (fonction `countActiveOwners`)

### 2.7 Couche DTO — [backend/src/lib/dto.ts](file:///c:/Users/Admin/Desktop/projet-ecom/backend/src/lib/dto.ts)

Toutes les réponses API passent par des fonctions de transformation `Prisma Model → DTO`, qui :
- Convertissent les `BigInt` en `string` (non-sérialisables par `JSON.stringify`)
- Renomment les champs pour correspondre au contrat frontend (`name` → `title`, `imageUrl` → `image`, etc.)
- Convertissent les statuts enum UPPER_CASE → lowercase (`PENDING` → `"pending"`)

```typescript
export function toProductDTO(product: Product): ProductDTO { ... }
export function toCategoryDTO(category: Category): CategoryDTO { ... }
export function toOrderDTO(order: Order & { items: OrderItem[] }): OrderDTO { ... }
export function slugify(value: string): string { ... }   // NFD normalize + regex
```

---

## 3. Stack Frontend (Next.js App Router)

### 3.1 Technologies et dépendances

| Technologie | Version | Rôle |
|---|---|---|
| **Next.js** | `16.2.10` | Framework React (App Router) |
| **React** | `19.2.4` | UI |
| **TypeScript** | `5.x` | Typage |
| **Tailwind CSS** | `4.x` | Utility-first CSS |
| **shadcn/ui** | `4.13.0` | Composants UI (style `base-nova`, base `neutral`) |
| **TanStack React Query** | `5.101.2` | Data fetching + cache |
| **Zustand** | `5.0.14` | State management (panier) |
| **react-hook-form** | `7.81.0` | Gestion des formulaires |
| **zod** | `4.4.3` | Validation de schémas |
| **jose** | `6.2.3` | Vérification JWT côté serveur (proxy) |
| **lucide-react** | `1.24.0` | Icônes |

Scripts npm ([package.json](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/package.json)) :

```json
"dev":   "next dev",
"build": "next build",
"start": "next start",
"lint":  "eslint"
```

---

### 3.2 Client API — [frontend/lib/api.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/lib/api.ts)

```typescript
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) { ... }
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",   // Envoie le cookie httpOnly
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  // ... gestion d'erreur, parsing JSON, 204 → undefined
}
```

> [!NOTE]
> `credentials: "include"` est essentiel pour que le cookie `admin_session` soit envoyé en cross-origin (front sur `:3000`, API sur `:3001`). Côté Express, `cors({ credentials: true })` l'autorise.

---

### 3.3 Découpage des routes (App Router)

L'application utilise les **route groups** de Next.js pour séparer les deux espaces sans affecter les URLs :

```
app/
├── layout.tsx                          ← Layout racine (polices, Providers)
├── providers.tsx                       ← QueryClientProvider (React Query)
├── globals.css                         ← Design system (Tailwind + shadcn tokens)
│
├── (storefront)/                       ← Route group VITRINE PUBLIQUE
│   ├── layout.tsx                      ← Navbar + CartDrawer + Footer
│   ├── page.tsx                        ← / (accueil)
│   ├── products/
│   │   ├── page.tsx                    ← /products (catalogue complet)
│   │   └── [slug]/page.tsx             ← /products/:slug (fiche produit)
│   ├── panier/page.tsx                 ← /panier (panier)
│   ├── checkout/page.tsx               ← /checkout (formulaire commande)
│   ├── categories/...                  ← Pages catégories
│   ├── femme/ homme/ accessoires/      ← Pages catégories nommées
│   ├── nouveautes/ promos/             ← Pages filtrées
│   └── a-propos/ faq/ cgv/ ...        ← Pages informatives
│
└── (admin)/admin/                      ← Route group BACK-OFFICE ADMIN
    ├── login/page.tsx                  ← /admin/login
    ├── setup/page.tsx                  ← /admin/setup (Zero Config)
    └── (protected)/                    ← Route group PAGES PROTÉGÉES
        ├── layout.tsx                  ← Shell admin (sidebar + header)
        ├── page.tsx                    ← /admin (dashboard)
        ├── products/page.tsx           ← /admin/products (gestion produits)
        ├── categories/page.tsx         ← /admin/categories
        ├── orders/page.tsx             ← /admin/orders
        └── team/page.tsx              ← /admin/team (multi-admin, OWNER only)
```

#### Espace Storefront public

**Layout** — [app/(storefront)/layout.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(storefront)/layout.tsx) :

```tsx
export default function StorefrontLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />        {/* Navigation sticky + accès panier */}
      <CartDrawer />     {/* Tiroir latéral piloté par Zustand */}
      <main className="flex-1">{children}</main>
      <Footer />         {/* Sticky footer via flex */}
    </div>
  );
}
```

**Page d'accueil** `/ ` — [page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(storefront)/page.tsx) : hero + pills catégories dynamiques + grille produits (React Query via `useProducts()`, `useCategories()`).

**Page catalogue** `/products` — [products/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(storefront)/products/page.tsx) : grille responsive 1→4 colonnes avec skeleton loader.

**Fiche produit** `/products/:slug` — [products/[slug]/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(storefront)/products/[slug]/page.tsx) : image plein cadre + `ProductDetails` (sélecteur taille/couleur, ajout au panier).

**Panier** `/panier` — [panier/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(storefront)/panier/page.tsx) : état vide avec CTA vers la boutique.

#### Espace Back-office admin

**Login** `/admin/login` — [login/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(admin)/admin/login/page.tsx) :
- Formulaire validé via `zod` + `react-hook-form`
- Appel `useLogin().mutateAsync(credentials)`
- Redirection vers `from` ou `/admin`
- **Si `needsSetup`** → redirection automatique vers `/admin/setup`

**Setup** `/admin/setup` — [setup/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(admin)/admin/setup/page.tsx) :
- Formulaire : nom, email, password, confirmation
- Appel `useBootstrap().mutateAsync({ name, email, password })`
- **Si un admin existe déjà** → redirection vers `/admin/login`

**Dashboard** `/admin` — [(protected)/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(admin)/admin/(protected)/page.tsx) :
- KPIs : produits, catégories, commandes, en attente, CA livré
- Dernières 5 commandes avec statut coloré
- Composant `ShareStoreLink` (partage du lien boutique)

**Shell admin** — [(protected)/layout.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(admin)/admin/(protected)/layout.tsx) :
- Sidebar desktop (64 rem) avec navigation, badge commandes en attente, infos admin
- Header mobile avec navigation horizontale en icônes
- Navigation filtrée par rôle : l'onglet « Équipe » n'apparaît que pour les `OWNER`
- Bouton déconnexion + lien « Voir la boutique »

---

### 3.4 Logique d'interception et de protection

La protection de l'espace admin est assurée à **trois niveaux** :

#### Niveau 1 — Proxy Next.js (Server-side, avant le rendu)

**Fichier** : [frontend/proxy.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/proxy.ts)

```typescript
export async function proxy(request: NextRequest): Promise<NextResponse> { ... }
export const config = { matcher: ["/admin/:path*"] };
```

```mermaid
flowchart TD
    A["Requête /admin/*"] --> B{"Route publique ?\n(/admin/login ou /admin/setup)"}
    B -->|"Oui"| C{"Session JWT valide ?"}
    C -->|"Oui"| D["Redirect → /admin\n(déjà connecté)"]
    C -->|"Non"| E["NextResponse.next()\n(accès login/setup)"]
    B -->|"Non (page protégée)"| F{"Session JWT valide ?"}
    F -->|"Oui"| G["NextResponse.next()\n(accès autorisé)"]
    F -->|"Non"| H["Redirect → /admin/login?from=..."]
```

La vérification JWT utilise la lib `jose` :

```typescript
async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const secret = process.env.AUTH_SECRET;
  if (!secret) return false;   // Fail-closed
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch { return false; }
}
```

> [!IMPORTANT]
> **Fail-closed** : sans `AUTH_SECRET` ou en cas d'erreur, l'accès protégé est **refusé** (pas de contournement possible).

#### Niveau 2 — Vérification du setup (Client-side)

Dans [login/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(admin)/admin/login/page.tsx#L43-L45) :

```typescript
const { data: status } = useAuthStatus();

useEffect(() => {
  if (status?.needsSetup) router.replace("/admin/setup");
}, [status?.needsSetup, router]);
```

Et dans [setup/page.tsx](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/app/(admin)/admin/setup/page.tsx#L54-L56) :

```typescript
useEffect(() => {
  if (status && !status.needsSetup) router.replace("/admin/login");
}, [status, router]);
```

Ce **double garde** assure que :
- Un utilisateur arrivant sur `/admin/login` alors qu'aucun admin n'existe → est redirigé vers `/admin/setup`
- Un utilisateur arrivant sur `/admin/setup` alors qu'un admin existe déjà → est redirigé vers `/admin/login`

#### Niveau 3 — Backend (ultime barrière)

Même si le frontend était compromis, le backend vérifie :
- `requireAuth` : JWT valide + admin actif en base
- `requireOwner` : rôle `OWNER` pour les routes d'administration d'équipe
- `bootstrapFirstAdmin` : `prisma.admin.count() > 0` → 403 (verrouillage)

---

### 3.5 Hooks React Query

Quatre modules de hooks encapsulant toutes les interactions API :

#### [hooks/useAuth.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/hooks/useAuth.ts) — Authentification

| Hook | Type | Rôle |
|---|---|---|
| `useAuthStatus()` | Query → `AuthStatus` | `GET /auth/status` — vérifie `needsSetup` |
| `useMe()` | Query → `Admin \| null` | `GET /auth/me` — session courante |
| `useLogin()` | Mutation | `POST /auth/login` — invalide `me` + `status` |
| `useBootstrap()` | Mutation | `POST /auth/bootstrap` — invalide `me` + `status` |
| `useLogout()` | Mutation | `POST /auth/logout` — `queryClient.clear()` |
| `useChangePassword()` | Mutation | `POST /auth/password` |

#### [hooks/useCatalog.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/hooks/useCatalog.ts) — Catalogue

| Hook | Type | Rôle |
|---|---|---|
| `useCategories()` | Query → `Category[]` | Liste catégories |
| `useProducts()` | Query → `Product[]` | Liste produits |
| `useProduct(slug)` | Query → `Product \| null` | Fiche produit (404 → `null`) |
| `useCreateCategory()` | Mutation | Invalide `categories` |
| `useRenameCategory()` | Mutation | Invalide `categories` + `products` |
| `useDeleteCategory()` | Mutation | Invalide `categories` + `products` |
| `useCreateProduct()` | Mutation | Invalide `products` |
| `useUpdateProduct()` | Mutation | Invalide `products` |
| `useDeleteProduct()` | Mutation | Invalide `products` |

#### [hooks/useOrders.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/hooks/useOrders.ts) — Commandes

| Hook | Type | Rôle |
|---|---|---|
| `useOrders()` | Query → `Order[]` | Liste commandes |
| `useCreateOrder()` | Mutation | Checkout client |
| `useUpdateOrderStatus()` | Mutation | Changement de statut admin |

#### [hooks/useAdmins.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/hooks/useAdmins.ts) — Gestion d'équipe

| Hook | Type | Rôle |
|---|---|---|
| `useAdmins(enabled?)` | Query → `Admin[]` | Liste admins |
| `useCreateAdmin()` | Mutation | Invitation |
| `useUpdateAdmin()` | Mutation | Mise à jour nom/rôle/activation |
| `useResetAdminPassword()` | Mutation | Réinitialisation mot de passe |
| `useDeleteAdmin()` | Mutation | Révocation |

---

### 3.6 State management — Panier Zustand

**Fichier** : [frontend/store/cartStore.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/store/cartStore.ts) (241 lignes)

```typescript
export interface CartItem {
  id: string;        // Clé unique : `slug__taille__couleur`
  slug: string;
  title: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product, selection: CartSelection, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  openCart / closeCart / setOpen: ...
}
```

Caractéristiques :
- **Persistance** `localStorage` via `zustand/middleware/persist` (clé `modeshop-cart`)
- **Partialize** : seul `items` est persisté (`isOpen` n'est pas sauvegardé)
- **Dédoublonnage intelligent** : une ligne = slug + taille + couleur ; l'ajout d'un doublon incrémente la quantité
- **Hook anti-hydration mismatch** : `useCartHydrated()` via `useSyncExternalStore`
- **Sélecteurs dérivés** : `useCartCount()`, `useCartTotal()`

---

### 3.7 Composants réutilisables

| Dossier | Composants | Rôle |
|---|---|---|
| `components/ui/` | `Button`, `Sheet` | Primitives shadcn/ui |
| `components/layout/` | `Navbar`, `Footer` | Chrome publique (storefront) |
| `components/product/` | `ProductCard`, `ProductDetails` | Carte catalogue + fiche détaillée |
| `components/cart/` | `CartDrawer` | Tiroir latéral du panier |
| `components/admin/` | `ShareStoreLink` | Partage du lien boutique (clipboard) |

### 3.8 Données métier localisées

**[lib/wilayas.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/lib/wilayas.ts)** : les 58 wilayas d'Algérie (code 01–58 + nom), utilisées pour le formulaire de commande.

**[lib/products.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/lib/products.ts)** : types `Product`, `Category`, `ProductInput`, `ProductColor`, `ProductSize`, `ProductBadge` + `formatDZD()` (formatage monétaire DZD).

**[lib/orders.ts](file:///c:/Users/Admin/Desktop/projet-ecom/frontend/lib/orders.ts)** : types `Order`, `OrderItem`, `OrderCustomer`, `NewOrderInput`, `OrderStatus` + métadonnées de statut `ORDER_STATUS_META` (label FR + classes CSS de badge).

---

## 4. Récapitulatif pour Git

### Message de commit proposé

```
feat: architecture initiale du monorepo e-commerce avec auth SaaS

Monorepo & Configuration :
- Structure backend/ (Express 5 + Prisma 7) et frontend/ (Next.js 16 App Router)
- .gitignore à 3 niveaux (racine, backend, frontend) avec exception !.env.example
- .env.example documentés pour backend (12 vars) et frontend (2 vars)

Schéma de données (Prisma) :
- Modèles : Admin, Category, Product, Order, OrderItem
- Enums : AdminRole (OWNER/ADMIN), OrderStatus (PENDING→CANCELLED)
- Relations : Category 1→N Product, Order 1→N OrderItem (cascade delete)
- Champs dénormalisés : sizes (String[]), colors (Json) pour affichage vitrine

Authentification & Sécurité :
- Hash bcrypt 12 rounds + JWT signé (AUTH_SECRET ≥ 16 chars, fail-fast)
- Cookie httpOnly (admin_session) configurable (SameSite, Secure, Domain)
- Middleware requireAuth (recharge admin en base) + requireOwner
- Proxy Next.js (proxy.ts) : vérification JWT côté serveur (jose), fail-closed
- Garde-fous multi-admin : protection dernier OWNER, anti-auto-suppression

Zero Config :
- POST /api/setup + POST /api/auth/bootstrap → bootstrapFirstAdmin
- Verrouillage atomique : prisma.admin.count() > 0 → 403
- Script CLI alternatif : npm run create-admin (CI/CD)
- Frontend : redirection croisée login ↔ setup selon needsSetup

API REST complète :
- Auth : status, bootstrap, login, logout, me, password
- Admins : CRUD complet (OWNER only) avec garde-fous
- Products : CRUD avec slug auto-généré + slugify NFD
- Categories : CRUD avec cascade delete
- Orders : création publique, consultation/validation admin
- Couche DTO : BigInt→string, renommage champs, status enum→lowercase

Frontend Next.js :
- Route groups : (storefront) vitrine publique, (admin) back-office
- Vitrine : accueil, catalogue /products, fiche /products/[slug], panier
- Admin : setup, login, dashboard (KPIs), produits, catégories, commandes, équipe
- React Query : 4 modules de hooks (auth, catalog, orders, admins)
- Zustand : panier persistant localStorage avec dédoublonnage variantes
- UI : Tailwind 4 + shadcn/ui base-nova + lucide-react + Inter/Geist Mono
```

---

> **Fichiers total** : ~50 fichiers source TypeScript/TSX + config.  
> **Lignes de code estimées** : ~4 500 lignes (hors `node_modules`, `.next`, lock files).  
> **Prêt pour** : `git add -A && git commit -m "feat: architecture initiale du monorepo e-commerce avec auth SaaS"`
