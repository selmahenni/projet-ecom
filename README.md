# projet-ecom

## Présentation

`projet-ecom` est une plateforme e-commerce en marque blanche conçue pour le marché algérien. Elle propose un site marchand public (storefront) et un back-office administratif sécurisé, le tout dans un monorepo qui regroupe le frontend et le backend.

## Architecture technique

- **Monorepo** : Le projet contient deux applications séparées dans le même dépôt :
  - `frontend/` pour l'interface utilisateur.
  - `backend/` pour l'API et le traitement serveur.
- **Frontend** : construit avec **Next.js App Router**, offrant un rendu côté serveur et côté client pour le site public, les pages statiques et les pages dynamiques de produit.
- **Backend** : basé sur **Express.js**, exposant des routes REST pour l'authentification, la gestion des produits, des catégories, des commandes et l'administration.
- **Base de données** : gérée avec **Prisma** et le schéma défini dans `backend/prisma/schema.prisma`.
- **Plateforme de stockage/gestion d'identité** : **Supabase** est intégré pour l'hébergement des données, l'authentification, le stockage ou la synchronisation selon l'usage.

## Authentification et séparation des espaces

Le système est organisé en deux espaces :

1. **Storefront public** :
   - Accessible à tous les visiteurs.
   - Affiche les produits, catégories, pages d'information, panier, checkout et autres pages publiques.
   - Ne nécessite pas d'authentification pour la consultation.

2. **Back-office administratif** :
   - Accessible uniquement aux administrateurs.
   - Protégé par un mécanisme d'authentification JWT.
   - Le frontend admin communique avec le backend via des routes sécurisées et un proxy côté application pour préserver les sessions.
   - Les tokens JWT permettent de valider les requêtes et de séparer les privilèges entre l'interface publique et l'administration.

## Installation "Zero Config"

Le projet inclut un flux de configuration initiale pour démarrer rapidement :

- Lors du premier lancement, une page de setup est disponible pour créer le premier administrateur.
- Ce compte initial devient le super-administrateur de la plateforme.
- Après la création du premier administrateur, la page de setup est verrouillée et l'accès au back-office est protégé.

Ce fonctionnement permet un démarrage rapide sans avoir à créer manuellement des utilisateurs dans la base de données.

## Lancer le projet en local

### 1. Installer les dépendances

```bash
cd backend
npm install
cd ../frontend
npm install
```

### 2. Configuration des variables d'environnement

Créez les fichiers de configuration nécessaires dans `backend` et `frontend` selon les besoins du projet (Supabase, JWT, URL de l'API, etc.).

### 3. Démarrer le backend

```bash
cd backend
npm run dev
```

### 4. Démarrer le frontend

```bash
cd frontend
npm run dev
```

### 5. Accéder à l'application

- **Storefront public** : `http://localhost:3000`
- **Back-office** : `http://localhost:3000/admin`

> Note : les ports peuvent varier selon la configuration du projet. Assurez-vous que `frontend` et `backend` utilisent les ports définis par vos variables d'environnement.

## Structure du dépôt

- `backend/` : API Express, Prisma, routes, contrôle de l'authentification.
- `frontend/` : application Next.js App Router, pages publiques, interface admin.

## Points clés

- Solution SaaS en marque blanche pensée pour le marché algérien.
- Séparation nette entre espace public et administration.
- Authentification JWT pour sécuriser le back-office.
- Monorepo simple à cloner et à lancer avec un setup initial "Zero Config".
