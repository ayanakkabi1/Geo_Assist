# Diagramme de cas d'utilisation — GeoAssist

**Application** : GeoAssist — Interventions techniques de proximité
**Standard** : UML 2.5
**Fichier drawio** : `diagramme_cas_utilisation_geoassist.drawio`

## Acteurs

| Acteur | Position | Description |
|---|---|---|
| **Client** | Gauche du système | Demandeur d'interventions techniques sur ses sites |
| **Technicien** | Droite du système | Intervenant de terrain géolocalisé |

> Aucun acteur générique « Utilisateur » n'est utilisé. Tous les cas d'utilisation sont à l'intérieur du rectangle système **GeoAssist**.

## Cas d'utilisation par acteur

### Acteur : Client

| # | Cas d'utilisation | Type |
|---|---|---|
| C1 | Se connecter / Se déconnecter | Principal |
| C2 | Consulter les secteurs actifs | Principal |
| C3 | Consulter ses sites | Principal |
| C4 | Créer un site localisé | Principal |
| C5 | Modifier les informations d'un site | Principal |
| C6 | Signaler une panne | Principal |
| C7 | Consulter et filtrer ses interventions (par statut et secteur) | Principal |
| C8 | Consulter le détail et le journal d'une intervention | Principal |
| C9 | Ajouter une note au journal | Principal (extension) |
| C10 | Consulter le tableau de bord statistiques par secteur et période | Principal |

### Acteur : Technicien

| # | Cas d'utilisation | Type |
|---|---|---|
| T1 | Se connecter / Se déconnecter | Principal |
| T2 | Déclarer sa disponibilité | Principal |
| T3 | Enregistrer sa dernière position GPS | Principal |
| T4 | Saisir sa position manuellement sur la carte | Principal (extension) |
| T5 | Rechercher des interventions proches (rayon 0,1 – 50 km) | Principal |
| T6 | Prendre en charge une intervention | Principal (extension de T5) |
| T7 | Consulter ses missions affectées | Principal |
| T8 | Démarrer une intervention (statut « En cours ») | Principal (extension de T7) |
| T9 | Clôturer une intervention (statut « Terminée ») | Principal (extension de T7) |
| T10 | Consulter le détail et le journal d'une intervention | Principal |
| T11 | Ajouter une note au journal | Principal (extension de T10) |

### Cas d'utilisation transverses (inclus / étendus)

| # | Cas d'utilisation | Rôle |
|---|---|---|
| A1 | S'authentifier (JWT) | Inclus par tous les cas d'utilisation métiers |
| A2 | Valider les coordonnées GeoJSON | Inclus par C4 |
| A3 | Sélectionner un site en secteur actif | Inclus par C6 |
| A4 | Vérifier l'éligibilité du technicien (disponible, géolocalisé, sans mission active) | Inclus par T5 |
| A5 | Vérifier l'éligibilité et le rayon en temps réel | Inclus par T6 |
| A6 | Enregistrer une entrée horodatée dans le journal | Inclus par C6, T6, T8, T9 |

## Relations de dépendance

### `<<include>>` (obligatoire)

| Source | Cible | Condition / justification |
|---|---|---|
| C2…C10 (tous les cas métiers Client, hors connexion) | A1 S'authentifier (JWT) | Authentification JWT requise |
| T2…T11 (tous les cas métiers Technicien, hors connexion) | A1 S'authentifier (JWT) | Authentification JWT requise |
| C4 Créer un site localisé | C2 Consulter les secteurs actifs | Le secteur doit être choisi parmi les secteurs actifs |
| C4 Créer un site localisé | A2 Valider les coordonnées GeoJSON | Validation du point géographique |
| C6 Signaler une panne | A3 Sélectionner un site en secteur actif | Le site doit appartenir à un secteur actif |
| C6 Signaler une panne | A6 Enregistrer une entrée horodatée dans le journal | Traçabilité de la création de l'intervention |
| T5 Rechercher des interventions proches | A4 Vérifier l'éligibilité du technicien | Disponible + géolocalisé + sans mission active |
| T6 Prendre en charge une intervention | A5 Vérifier l'éligibilité et le rayon en temps réel | Revalidation côté serveur avant affectation |
| T6 Prendre en charge une intervention | A6 Enregistrer une entrée horodatée dans le journal | Traçabilité de la prise en charge |
| T8 Démarrer une intervention | A6 Enregistrer une entrée horodatée dans le journal | Traçabilité du changement de statut |
| T9 Clôturer une intervention | A6 Enregistrer une entrée horodatée dans le journal | Traçabilité de la clôture |

### `<<extend>>` (conditionnel)

| Extension | Cas de base | Point d'extension / condition |
|---|---|---|
| T4 Saisir sa position manuellement sur la carte | T3 Enregistrer sa dernière position GPS | Refus d'autorisation du navigateur ou ajustement manuel de la position |
| T6 Prendre en charge une intervention | T5 Rechercher des interventions proches | Le technicien choisit une demande parmi les 5 résultats affichés |
| T8 Démarrer une intervention | T7 Consulter ses missions affectées | Action sur une mission affectée listée |
| T9 Clôturer une intervention | T7 Consulter ses missions affectées | Action sur une mission affectée listée |
| C9 Ajouter une note au journal | C8 Consulter le détail et le journal d'une intervention | Tant que l'intervention n'est pas clôturée |
| T11 Ajouter une note au journal | T10 Consulter le détail et le journal d'une intervention | Tant que l'intervention n'est pas clôturée |

## Conventions de rendu drawio

- **Acteurs** : `Client` et `Technicien` tous deux à gauche du système (Technicien sous Client) ; colonnes inversées — cas d'utilisation **Technicien** à gauche dans le système, **Client** à droite.
- `<<include>>` : flèche en pointillés noire (`dashed=1;endArrow=open`) — direction : base → inclus.
- `<<extend>>` : flèche en pointillés violette (`strokeColor=#9673a6`) — direction : extension → cas de base.
- Associations acteur ↔ cas d'utilisation : lignes pleines sans flèche.
- Cas d'utilisation transverses surlignés (`S'authentifier (JWT)` en jaune) pour la lisibilité.

## Cycles de vie des interventions (rappel fonctionnel)

- **Signaler une panne** (Client) → statut initial *Signalée*.
- **Prendre en charge** (Technicien) → statut *Assignée*.
- **Démarrer** → statut *En cours*.
- **Clôturer** → statut *Terminée* ; à partir de ce statut, « Ajouter une note au journal » n'est plus disponible.
