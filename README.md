# AfricaMarket

Ce dépôt contient :

- `/backend` : backend Node.js / Express / PostgreSQL
- `/frontend` : frontend minimal statique qui consomme l'API backend

## Backend

```bash
cd C:\Africamarket\backend
npm install
npm run create-db
npm run migrate
npm run seed
npm run dev
```

## Frontend

```bash
cd C:\Africamarket\frontend
npm install
npm run dev
```

Le frontend attend le backend sur `http://localhost:5000` et s'exécute sur `http://localhost:3000`.

## Notes

- Le backend est prêt et a été validé via l'endpoint `GET /api/health`.
- Le frontend est initialisé en mode statique avec des appels vers le backend.
- Aucun remote Git n'est configuré dans `backend` pour le moment.
