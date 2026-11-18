# Freelance Tracker (Cadence)

Projet individuel du module Full Stack JS (M1, EFREI).

Application de suivi de missions freelance : chaque utilisateur gère ses missions (client, montant, statut, échéance, rendu final), voit un tableau de bord (encaissé, à encaisser, retards) et un kanban.

## Stack

- **Front** : React, Vite, React Router
- **API** : Node.js 20+, Express 5 (modules ES)
- **Base** : MongoDB + Mongoose
- **Sécurité** : bcrypt (mots de passe), JWT (Bearer), validation Zod
- **Qualité** : Jest + Supertest + mongodb-memory-server, ESLint, Swagger

## Installation

Prérequis : Node.js 20+ et MongoDB (local ou Atlas).

```bash
cd backend
npm install
cp .env.example .env    # puis remplace JWT_SECRET par une longue chaîne aléatoire
cd ../frontend
npm install
```

Générer une clé : `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## Lancement

```bash
cd backend && npm run dev     # API : http://localhost:5000
cd frontend && npm run dev    # app : http://localhost:5173
```

- Santé : http://localhost:5000/api/health
- Swagger : http://localhost:5000/api/docs

## Vérifications

```bash
cd backend && npm test && npm run lint
cd frontend && npm run lint && npm run build
```

Les tests utilisent une base MongoDB en mémoire (téléchargée au premier lancement), jamais la base de développement.

## Architecture

```
backend/
├── server.js              connexion MongoDB + démarrage
└── src/
    ├── app.js             application Express (importée par les tests)
    ├── routes/            URL -> middlewares -> contrôleur
    ├── controllers/       lisent la requête, envoient la réponse
    ├── services/          logique métier (propriétaire, bcrypt, JWT)
    ├── models/            schémas Mongoose User et Mission
    ├── middlewares/       auth.js (JWT), errors.js (erreurs + validation)
    ├── schemas.js         règles de validation Zod
    └── openapi.yaml       documentation Swagger

frontend/src/
├── api.js                 appels HTTP + JWT
├── auth.jsx               session (contexte React)
├── utils.jsx              euros/centimes, dates, statuts
├── App.jsx                routes + en-tête
└── pages/                 AuthPage, Dashboard, Missions, MissionForm, Kanban
```

Collections : `users` (email unique, hash bcrypt) et `missions` (liée à son propriétaire par `ownerId`).

## API

Erreurs au format `{"error":{"code","message"}}`.

| Méthode | Route | Succès |
|---|---|---|
| GET | `/api/health` | 200 `{"status":"ok"}` |
| POST | `/api/auth/register` | 201 `{ user, token }` |
| POST | `/api/auth/login` | 200 `{ user, token }` |
| GET | `/api/missions` | 200 `{"items":[…]}` |
| POST | `/api/missions` | 201 mission |
| GET | `/api/missions/:id` | 200 mission |
| PATCH | `/api/missions/:id` | 200 mission |
| DELETE | `/api/missions/:id` | 204 |

Codes d'erreur : 400 `INVALID_INPUT`, 401 `UNAUTHORIZED`, 404 `NOT_FOUND` (absente ou appartenant à un autre compte), 409 `EMAIL_ALREADY_USED`.

Champs d'une mission : `title` et `client` (1 à 120 caractères), `amount` (entier > 0, en centimes), `status` (`todo`, `in_progress`, `delivered`, `paid`), `dueDate` (`YYYY-MM-DD` ou `null`), `description` (≤ 1000), `deliverable` (≤ 500).

## Choix techniques

- Le propriétaire d'une mission vient uniquement du JWT ; chaque requête filtre sur `ownerId`.
- La mission d'un autre compte répond 404, pour ne pas révéler qu'elle existe.
- Montants en centimes pour éviter les erreurs d'arrondi ; affichage `1 250,50 €` côté React.
- JWT stocké dans `localStorage` : simple, mais lisible en cas de faille XSS (un cookie `httpOnly` serait plus sûr).
- Express 5 transmet seul les erreurs `async` au gestionnaire d'erreurs.
- Vite remplace Babel/Webpack (transformation du JSX et build) et redirige `/api` vers l'API en développement.

## Limites

- Pas de pagination.
- Statistiques calculées dans le navigateur (une agrégation MongoDB serait plus efficace).
- Pas de déploiement en ligne.
