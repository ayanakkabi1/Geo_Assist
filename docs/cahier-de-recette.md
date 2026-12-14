# Cahier de recette — GeoAssist0, Sprint 1

Ce document décrit le plan de recette et les résultats de vérification pour les User Stories du Sprint 1 (GSSST0-13 à GSSST0-28). Les comptes de test sont ceux du seed : `client1@geoassist.local`, `client2@geoassist.local`, `tech1@geoassist.local`, `tech2@geoassist.local` (mot de passe : `SEED_PASSWORD`).

## 1. Plan de recette par User Story

### GSSST0-15 — Consultation des secteurs et sites

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `GET /api/secteurs` authentifié | Liste triée par libellé, secteurs actifs et inactifs |
| 2 | `GET /api/secteurs?actifs=true` | Uniquement les secteurs actifs |
| 3 | `GET /api/sites` (client) | Uniquement les sites du client connecté |

### GSSST0-16 / GSSST0-17 — Création et modification de site

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | Créer un site avec position GeoJSON valide | `201`, site rattaché au client |
| 2 | Créer un site dans un secteur inactif | `400` |
| 3 | Modifier un site n’appartenant pas au client | `403` |
| 4 | Modifier la position d’un site ayant une intervention | `409` |

### GSSST0-18 / GSSST0-19 — Signalement et consultation

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `POST /api/interventions` (client) | `201`, statut `A_PRENDRE_EN_CHARGE`, entrée `CREATION` dans l’historique |
| 2 | Site d’un autre client | `403` |
| 3 | `GET /api/interventions?statut=&secteur=` | Filtres combinables sur la liste du client |

### GSSST0-20 / GSSST0-21 / GSSST0-22 / GSSST0-23 — Cycle technicien

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `PATCH /api/techniciens/me/disponibilite` | Disponibilité mise à jour |
| 2 | `GET /api/interventions/proches?rayon=10` | Au plus 5 demandes `A_PRENDRE_EN_CHARGE` triées par distance |
| 3 | Technicien indisponible ou avec mission active | `409` sur `/proches` et `/prise-en-charge` |
| 4 | `PATCH /:id/prise-en-charge` | Statut `AFFECTEE`, technicien assigné, entrée `PRISE_EN_CHARGE` |
| 5 | Deux prises en charge concurrentes | Une seule réussit, l’autre `409` |
| 6 | `PATCH /:id/statut` `EN_COURS` puis `TERMINEE` | Transitions valides ; clôture renseigne `dateCloture` |
| 7 | Clôture depuis `AFFECTEE` | `409` (transition invalide) |

### GSSST0-24 — Ajout d’une observation au journal

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `POST /api/interventions/:id/notes` par le client auteur | `201`, note visible dans `notes` |
| 2 | Même appel par le technicien affecté | `201` |
| 3 | Appel par un utilisateur non participant | `403` |
| 4 | Texte vide ou > 1 000 caractères | `400` |
| 5 | Intervention `TERMINEE` | `409` |
| 6 | Front : formulaire avec compteur `n/1000`, zone désactivée après clôture | Conforme |

### GSSST0-25 — Consultation de l’historique

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `GET /api/interventions/:id` (participant) | Détail + `notes` + `historique` daté, auteurs peuplés |
| 2 | Non participant | `403` ; identifiant inexistant `404` |
| 3 | Front : timeline chronologique transitions + notes, accessible après clôture | Conforme |

### GSSST0-26 — Indicateurs par secteur

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `GET /api/statistiques/secteurs` (client) | Agrégats par secteur : total, terminées, délai moyen |
| 2 | Filtres `dateDebut`/`dateFin` | Bornes appliquées sur `createdAt` ; `dateDebut > dateFin` → `400` |
| 3 | Client 2 | Ne voit que ses propres interventions (isolation) |
| 4 | Secteur inactif avec historique | Inclus dans les résultats |
| 5 | Front : tableau KPI + filtre de période sur le tableau de bord client | Conforme |

### GSSST0-27 — Tests unitaires des règles métier

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `npm test --prefix backend` | 4 tests verts : prise en charge valide, technicien indisponible/occupé (paramétré), clôture refusée depuis `AFFECTEE` |

### GSSST0-28 — Documentation

| # | Test | Résultat attendu |
| --- | --- | --- |
| 1 | `README.md` | Architecture, installation, modèles, endpoints, GeoJSON/2dsphere, agrégations, dépendances |
| 2 | `GET /api-docs/openapi.json` et `/api-docs` | Spec OpenAPI JSON et Swagger UI |

## 2. Vérification des agrégations MongoDB (GSSST0-72)

Vérification exécutée sur le jeu de données seed (`geoassist`, 11 interventions, 3 secteurs, 9 sites) via les repositories Mongoose réels.

### `getStatsBySector` — statistiques par secteur

Appel : `interventionRepository.getStatsBySector(client1Id)` → pipelines `$match` (client + période) → `$group` → `$lookup` secteurs → `$project`.

Résultat observé :

```json
[
  { "secteur": "Safi Nord",   "totalInterventions": 4, "interventionsTerminees": 1, "delaiMoyenMinutes": 5808.31 },
  { "secteur": "Safi Centre", "totalInterventions": 2, "interventionsTerminees": 0, "delaiMoyenMinutes": null }
]
```

Contrôles : isolation par client respectée (`$match.client`), période `2020-01-01 → 2020-12-31` renvoie `[]`, `delaiMoyenMinutes` vaut `null` quand aucune intervention du groupe n’est clôturée.

### `findNearby` — recherche de proximité

Appel : `interventionRepository.findNearby(location, 50)` → `$geoNear` (index `2dsphere`, `maxDistance` 50 000 m, filtre `A_PRENDRE_EN_CHARGE`) → `$limit 5` → `$lookup` sites/secteurs → `$project`.

Résultat observé : 5 interventions triées par distance croissante avec `distanceKm` (0, 0, 2.08, 2.19, 4.08), nom du site et libellé de secteur exposés.

## 3. Commandes de vérification

```bash
npm test --prefix backend
npm run lint --prefix frontend
npm run build --prefix frontend
npm run seed --prefix backend   # réinitialise les fixtures de développement
```
