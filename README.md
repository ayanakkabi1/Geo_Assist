# GeoAssist

GeoAssist est une application web de gestion d’interventions géolocalisées. Les clients déclarent des interventions sur leurs sites. Les techniciens disponibles consultent les demandes proches, les prennent en charge et mettent à jour leur avancement.

## Architecture

Le backend suit une architecture en couches :

```text
Routes → Middlewares → Controllers → Services → Repositories → Models → MongoDB
```

- **Routes** déclarent les URL et associent authentification, rôle et validation.
- **Middlewares** vérifient le JWT, les rôles et les données entrantes.
- **Controllers** convertissent les requêtes HTTP en appels de service et formatent les réponses JSON.
- **Services** appliquent les règles métier et les contrôles d’accès.
- **Repositories** exécutent les requêtes Mongoose et les agrégations MongoDB.
- **Models** décrivent les documents et les index.

Le frontend est une application React avec React Router. Les cartes utilisent Leaflet et OpenStreetMap.

## Prérequis et installation

Prérequis : Node.js compatible avec les versions de dépendances du projet, npm et MongoDB. Le développement local utilise la base `geoassist` sur `127.0.0.1:27017`.

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm install --prefix backend
npm install --prefix frontend
```

Configurez `backend/.env` :

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/geoassist
JWT_SECRET=replace-with-a-long-random-secret
SEED_PASSWORD=replace-with-a-development-password
```

Configurez `frontend/.env` si l’API n’est pas servie sur l’adresse locale par défaut :

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Lancer le backend et le frontend ensemble depuis la racine :

```bash
npm run dev
```

Ou séparément : `npm run dev --prefix backend` et `npm run dev --prefix frontend`.

## Déploiement avec Docker

L’application peut être déployée sur un serveur (VPS, machine locale exposée) avec Docker Compose. Trois services sont démarrés : `mongo` (MongoDB 7), `backend` (API Express) et `frontend` (build Vite servi par nginx, avec proxy `/api` vers le backend).

```bash
cp .env.example .env   # définissez JWT_SECRET et SEED_PASSWORD
docker compose up -d --build
```

- Frontend : `http://<hôte>:8888`
- API : `http://<hôte>:5000/api` (healthcheck : `/api/health`)
- Swagger UI : `http://<hôte>:5000/api-docs`

Initialiser les données de démonstration :

```bash
docker compose exec backend node src/scripts/seed.js
```

Pour la production, changez les ports exposés, placez l’application derrière un reverse proxy HTTPS (nginx, Caddy, Traefik) et utilisez un `JWT_SECRET` aléatoire long. Les données MongoDB persistent dans le volume `mongo-data`.

## CI

Une GitHub Actions workflow (`.github/workflows/ci.yml`) exécute à chaque push sur `main`/`dev` et à chaque pull request :

- **backend** : `npm ci` puis `npm test` (Jest)
- **frontend** : `npm ci`, `npm run lint` (ESLint) et `npm run build` (Vite)

## Seed de développement

Depuis la racine du dépôt :

```bash
npm run seed --prefix backend
```

Le seed utilise `MONGO_URI` et `SEED_PASSWORD` depuis `backend/.env`. Il crée ou met à jour 2 clients, 2 techniciens, 3 secteurs (dont un inactif), 6 sites et 10 interventions. Les comptes sont `client1@geoassist.local`, `client2@geoassist.local`, `tech1@geoassist.local` et `tech2@geoassist.local`; le mot de passe est celui défini par `SEED_PASSWORD`.

Le script réinitialise ses propres comptes et fixtures identifiés par adresse email, code de secteur, nom de site et titre d’intervention. Il n’est prévu que pour une base de développement.

## Modèles MongoDB

| Modèle | Collection | Champs principaux |
| --- | --- | --- |
| `User` | `users` | nom, email, rôle (`CLIENT` ou `TECHNICIEN`), disponibilité, position récente et verrou d’affectation |
| `Sector` | `secteurs` | code, libellé, indicateur `isActive` |
| `Site` | `sites` | nom, adresse, client, secteur et position GeoJSON |
| `Intervention` | `interventions` | titre, description, client, site, secteur, technicien, position, statut, date de clôture, notes et historique |

Les statuts d’intervention sont `A_PRENDRE_EN_CHARGE`, `AFFECTEE`, `EN_COURS` et `TERMINEE`. La date de clôture est stockée sous `dateCloture`. Les notes contiennent un auteur, un texte de 1 à 1 000 caractères et une date. L’historique conserve l’action, le statut associé, l’auteur et la date.

## API

La documentation interactive Swagger UI est disponible sur `http://localhost:5000/api-docs` lorsque le backend tourne. Le document OpenAPI JSON est servi sur `/api-docs/openapi.json`. Swagger UI charge ses fichiers depuis un CDN; le JSON reste directement accessible sans cette interface.

Toutes les routes sont préfixées par `/api`. Sauf indication contraire, elles nécessitent `Authorization: Bearer <token>`. Les corps et query params invalides renvoient `400`; une authentification absente ou invalide renvoie `401`; un rôle ou participant non autorisé renvoie `403`; un objet absent renvoie `404`; un conflit d’état ou de concurrence renvoie `409`.

### Authentification et secteurs

| Méthode et chemin | Accès | Description |
| --- | --- | --- |
| `POST /api/auth/login` | Public | Connexion avec `{ "email", "password" }`; renvoie le JWT et le profil. |
| `GET /api/auth/me` | Authentifié | Renvoie le profil du compte courant. |
| `GET /api/secteurs?actifs=true` | Authentifié | Liste les secteurs. `actifs=true` filtre les secteurs actifs; sans ce paramètre, renvoie tous les secteurs. |

### Sites (client)

| Méthode et chemin | Description |
| --- | --- |
| `GET /api/sites` | Liste les sites du client connecté. |
| `POST /api/sites` | Crée un site avec `nom`, `adresse`, `secteur` et `location`. Le secteur doit être actif. |
| `PATCH /api/sites/:id` | Modifie un site appartenant au client. La position et le secteur ne peuvent plus changer après la création d’une intervention sur ce site. |

### Interventions

| Méthode et chemin | Accès | Description |
| --- | --- | --- |
| `POST /api/interventions` | Client | Crée une intervention avec `titre`, `description` et l’identifiant `site`. |
| `GET /api/interventions?statut=...&secteur=...` | Client ou technicien | Liste les interventions du client ou les missions affectées au technicien. Les filtres sont facultatifs et combinables. |
| `GET /api/interventions/:id` | Client auteur ou technicien affecté | Renvoie le détail, les notes et l’historique. |
| `GET /api/interventions/proches?rayon=10` | Technicien | Renvoie au plus 5 demandes ouvertes à proximité. Rayon en km, entre 0,1 et 50 (défaut 5). Le technicien doit être disponible, localisé et sans mission active. |
| `PATCH /api/interventions/:id/prise-en-charge?rayon=10` | Technicien | Prend une demande ouverte dans le rayon. L’affectation est conditionnelle pour gérer les requêtes concurrentes; conflit `409` si le technicien est occupé ou si la demande n’est plus disponible/dans le rayon. |
| `PATCH /api/interventions/:id/statut` | Technicien affecté | Corps `{ "statut": "EN_COURS" }` ou `{ "statut": "TERMINEE" }`. Transitions permises : `AFFECTEE → EN_COURS → TERMINEE`. Toute autre transition renvoie `409`; la clôture renseigne `dateCloture`. |
| `POST /api/interventions/:id/notes` | Client auteur ou technicien affecté | Corps `{ "texte": "..." }`; accepte 1 à 1 000 caractères après trim. Renvoie `201`; une intervention terminée refuse les notes avec `409`. |

### Techniciens

Toutes ces routes sont réservées au technicien connecté.

| Méthode et chemin | Corps | Description |
| --- | --- | --- |
| `PATCH /api/techniciens/me/disponibilite` | `{ "isAvailable": true }` | Met à jour la disponibilité. |
| `PATCH /api/techniciens/me/position` | `{ "position": { "type": "Point", "coordinates": [longitude, latitude] } }` | Enregistre la dernière position. |

### Statistiques et santé

| Méthode et chemin | Accès | Description |
| --- | --- | --- |
| `GET /api/statistiques/secteurs?dateDebut=...&dateFin=...` | Client | Statistiques par secteur, avec bornes de date facultatives. Une date invalide ou un début après la fin renvoie `400`. Les secteurs inactifs ayant des interventions restent inclus. |
| `GET /api/health` | Public | Vérifie que l’API répond. |

## GeoJSON et index géospatiaux

Les positions suivent GeoJSON `Point`. L’ordre des coordonnées est `[longitude, latitude]` :

```json
{
  "type": "Point",
  "coordinates": [-9.2372, 32.2994]
}
```

Les coordonnées sont validées selon les limites longitude `[-180, 180]` et latitude `[-90, 90]`. Les collections `sites`, `interventions` et `users` ont des index `2dsphere` sur leur position (`location` ou `lastPosition`). MongoDB utilise ces index pour les recherches géographiques.

## Agrégations MongoDB

### Recherche de proximité

`findNearby` commence par `$geoNear` sur `interventions.location`. Il limite le rayon en mètres (`rayonKm * 1000`), filtre `A_PRENDRE_EN_CHARGE`, trie implicitement par proximité, puis garde au plus 5 résultats. Des `$lookup` joignent `sites` et `secteurs`; le `$project` final n’expose que `_id`, `titre`, le nom du site, le libellé/code du secteur et `distanceKm` arrondi à deux décimales.

`$geoNear` doit être la première étape du pipeline et nécessite un index géospatial compatible.

### Statistiques par secteur

`getStatsBySector` commence par `$match` sur le client et la période de création. `$group` par secteur calcule le nombre total, le nombre d’interventions terminées et le délai moyen entre `createdAt` et `dateCloture`, en minutes. `$lookup` joint ensuite `secteurs` sans filtrer `isActive`; les secteurs inactifs avec des interventions historiques sont donc conservés. Si aucune intervention du groupe n’est clôturée, `delaiMoyenMinutes` vaut `null`.

## Dépendances et commandes

Backend : Express (HTTP), Mongoose (MongoDB), Zod (validation), `jsonwebtoken` et `bcryptjs` (authentification), CORS et dotenv. Développement/tests : Nodemon et Jest.

Frontend : React, React DOM, React Router, Leaflet/React Leaflet. Développement/build : Vite, Tailwind CSS et ESLint.

```bash
npm test --prefix backend
npm run lint --prefix frontend
npm run build --prefix frontend
```

## Design

Les maquettes principales sont disponibles sur [Figma](https://www.figma.com/design/03Ud53524hUvNp4YsrxTWo/geoassist?node-id=0-1&p=f&t=2IO4g7lMQhw3et6a-0).
