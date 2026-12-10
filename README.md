# Geo_Assist

## Authentification backend

Configurez `JWT_SECRET` dans `backend/.env` avec une valeur secrète aléatoire.
`POST /api/auth/login` accepte `{ "email": "...", "password": "..." }` et
renvoie un token et le profil utilisateur. `GET /api/auth/me` renvoie le profil
associé au token envoyé dans l’en-tête `Authorization: Bearer <token>`.
Les identifiants invalides et les tokens absents ou invalides renvoient `401`.

## Catalogue des secteurs

`GET /api/secteurs` (authentification JWT requise) renvoie le catalogue trié
par libellé. Le paramètre facultatif `actifs=true` limite la réponse aux
secteurs actifs; `actifs=false` ou l'absence du paramètre renvoie tous les
secteurs. La réponse contient `{ "success": true, "secteurs": [...] }`.

## Sites client

`GET /api/sites` (JWT client requis) ne renvoie que les sites associés au client
connecté.

## Données de développement

Depuis le dossier `backend`, lance le seed avec un mot de passe de développement défini dans l’environnement :

```bash
SEED_PASSWORD='choose-a-development-password' npm run seed
```

Le script utilise `MONGO_URI` depuis `backend/.env`, crée ou met à jour deux clients, deux techniciens, trois secteurs, six sites et dix interventions. Les comptes de seed utilisent les adresses `client1@geoassist.local`, `client2@geoassist.local`, `tech1@geoassist.local` et `tech2@geoassist.local`, avec le mot de passe fourni via `SEED_PASSWORD`.

## UI/UX Design (Figma)
- **Main Screens Mockups (Login, Client, Technician, Map, Detail):** [View on Figma](https://www.figma.com/design/03Ud53524hUvNp4YsrxTWo/geoassist?node-id=0-1&p=f&t=2IO4g7lMQhw3et6a-0)
