# AfricaMarket Backend

API backend for AfricaMarket built with Node.js, Express, and PostgreSQL.

## Prérequis

- Node 18+ / npm
- PostgreSQL

## Installation

```bash
cd C:\Africamarket\backend
npm install
```

## Base de données

1. Créez la base de données PostgreSQL si nécessaire :
   ```bash
   npm run create-db
   ```
2. Exécutez les migrations :
   ```bash
   npm run migrate
   ```
3. Chargez les données de seed :
   ```bash
   npm run seed
   ```

## Scripts utiles

- `npm run dev` : démarre le serveur en développement avec nodemon
- `npm run start` : démarre le serveur une fois
- `npm run migrate` : exécute les migrations SQL
- `npm run seed` : charge les données de seed
- `npm run create-db` : crée la base de données définie dans `.env`
- `npm run check-db` : vérifie la connexion à la base et compte les catégories

## API de base

- `GET /api/health`
- `GET /api/categories`
- `GET /api/products?page=1&limit=10`

## Comptes de test ajoutés par le seed

- Admin : `admin@africamarket.sn` / `password123`
- Acheteur : `djibril@gmail.com` / `password123`
- Vendeur : `ibrahima@gmail.com` / `password123`

## Note

Le dossier `frontend/` est actuellement vide. Je peux créer le frontend après la finalisation du backend.
