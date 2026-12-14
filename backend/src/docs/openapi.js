const objectId = { type: "string", pattern: "^[a-f\\d]{24}$", example: "65c2a68b4ac24d2d90000001" };
const dateTime = { type: "string", format: "date-time" };
const point = {
  type: "object",
  required: ["type", "coordinates"],
  properties: {
    type: { type: "string", enum: ["Point"] },
    coordinates: {
      type: "array",
      description: "Coordonnées GeoJSON dans l’ordre [longitude, latitude].",
      minItems: 2,
      maxItems: 2,
      items: { type: "number" },
      example: [-9.2372, 32.2994],
    },
  },
};

const idParameter = {
  name: "id",
  in: "path",
  required: true,
  description: "Identifiant MongoDB de la ressource.",
  schema: objectId,
};
const bearer = [{ bearerAuth: [] }];
const jsonBody = (schema, description) => ({
  required: true,
  ...(description ? { description } : {}),
  content: { "application/json": { schema } },
});
const response = (description, schema = { type: "object" }) => ({
  description,
  content: { "application/json": { schema } },
});
const success = (property, schema) => ({
  type: "object",
  required: ["success", property],
  properties: { success: { type: "boolean", enum: [true] }, [property]: schema },
});
const errorResponse = (description) => response(description, { $ref: "#/components/schemas/Error" });
const errorResponses = {
  400: errorResponse("Requête invalide. `details` contient les champs et messages de validation, le cas échéant."),
  401: errorResponse("Jeton absent, invalide ou expiré."),
  403: errorResponse("Rôle ou participation insuffisants."),
  404: errorResponse("Ressource introuvable."),
  409: errorResponse("Conflit avec l’état courant de la ressource ou une règle métier."),
  500: errorResponse("Erreur interne du serveur."),
};
const withErrors = (entries, codes = [400, 401, 403, 404, 409, 500]) => ({
  ...entries,
  ...Object.fromEntries(codes.filter((code) => !(code in entries)).map((code) => [code, errorResponses[code]])),
});

const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "GeoAssist API",
    version: "1.0.0",
    description: [
      "API REST de gestion d’interventions géolocalisées. Toutes les routes métier sont préfixées par `/api`.",
      "Sauf pour la connexion et la santé, les opérations nécessitent un jeton JWT envoyé avec `Authorization: Bearer <token>`. Les rôles sont `CLIENT` et `TECHNICIEN`.",
      "Les dates statistiques filtrent la date de création et les bornes sont inclusives. Les identifiants sont des ObjectId MongoDB.",
    ].join("\n\n"),
  },
  servers: [{ url: "/api", description: "API GeoAssist" }],
  tags: [
    { name: "Santé", description: "Disponibilité de l’API" },
    { name: "Authentification", description: "Connexion et profil du compte" },
    { name: "Secteurs", description: "Catalogue des secteurs géographiques" },
    { name: "Sites", description: "Sites du client connecté" },
    { name: "Interventions", description: "Déclaration, consultation et suivi des interventions" },
    { name: "Techniciens", description: "Disponibilité et position du technicien connecté" },
    { name: "Statistiques", description: "Statistiques des interventions du client" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "JWT retourné par `POST /auth/login` (validité : 1 jour)." },
    },
    schemas: {
      Error: {
        type: "object",
        required: ["success", "statusCode", "message", "details"],
        properties: {
          success: { type: "boolean", enum: [false] },
          statusCode: { type: "integer", example: 400 },
          message: { type: "string", example: "Invalid request body" },
          details: {
            type: "array",
            nullable: true,
            items: { $ref: "#/components/schemas/ValidationIssue" },
          },
        },
      },
      ValidationIssue: {
        type: "object",
        required: ["field", "message"],
        properties: { field: { type: "string", example: "location.coordinates" }, message: { type: "string" } },
      },
      Point: point,
      User: {
        type: "object",
        required: ["_id", "nom", "email", "role"],
        properties: {
          _id: objectId,
          nom: { type: "string", example: "Aya Nakkabi" },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["CLIENT", "TECHNICIEN"] },
          isAvailable: { type: "boolean" },
          lastPosition: { $ref: "#/components/schemas/Point" },
          positionUpdatedAt: dateTime,
        },
        description: "Le mot de passe et son hash ne sont jamais renvoyés.",
      },
      Sector: {
        type: "object",
        properties: {
          _id: objectId,
          code: { type: "string", example: "CASA-NORD" },
          libelle: { type: "string", example: "Casablanca Nord" },
          isActive: { type: "boolean" },
          createdAt: dateTime,
          updatedAt: dateTime,
        },
      },
      Site: {
        type: "object",
        properties: {
          _id: objectId,
          nom: { type: "string" },
          adresse: { type: "string" },
          client: objectId,
          secteur: { $ref: "#/components/schemas/Sector" },
          location: { $ref: "#/components/schemas/Point" },
          hasInterventions: { type: "boolean", description: "Présent dans la réponse de liste; signale si le site a déjà une intervention." },
          createdAt: dateTime,
          updatedAt: dateTime,
        },
      },
      Note: {
        type: "object",
        properties: {
          _id: objectId,
          auteur: { oneOf: [{ $ref: "#/components/schemas/User" }, objectId] },
          texte: { type: "string", minLength: 1, maxLength: 1000 },
          createdAt: dateTime,
        },
      },
      HistoryEntry: {
        type: "object",
        properties: {
          _id: objectId,
          action: { type: "string", example: "PRISE_EN_CHARGE" },
          statut: { type: "string", enum: ["A_PRENDRE_EN_CHARGE", "AFFECTEE", "EN_COURS", "TERMINEE"] },
          auteur: { oneOf: [{ $ref: "#/components/schemas/User" }, objectId] },
          date: dateTime,
        },
      },
      Intervention: {
        type: "object",
        properties: {
          _id: objectId,
          titre: { type: "string" },
          description: { type: "string" },
          client: { oneOf: [{ $ref: "#/components/schemas/User" }, objectId] },
          site: { oneOf: [{ $ref: "#/components/schemas/Site" }, objectId] },
          secteur: { oneOf: [{ $ref: "#/components/schemas/Sector" }, objectId] },
          technicien: { oneOf: [{ $ref: "#/components/schemas/User" }, objectId] },
          location: { $ref: "#/components/schemas/Point" },
          statut: { type: "string", enum: ["A_PRENDRE_EN_CHARGE", "AFFECTEE", "EN_COURS", "TERMINEE"] },
          dateCloture: dateTime,
          notes: { type: "array", items: { $ref: "#/components/schemas/Note" } },
          historique: { type: "array", items: { $ref: "#/components/schemas/HistoryEntry" } },
          createdAt: dateTime,
          updatedAt: dateTime,
        },
      },
      NearbyIntervention: {
        type: "object",
        properties: {
          _id: objectId,
          titre: { type: "string" },
          site: { type: "string", description: "Nom du site" },
          secteur: { type: "string", description: "Libellé du secteur, ou code si le libellé manque" },
          distanceKm: { type: "number", description: "Distance arrondie à deux décimales" },
        },
      },
      Login: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", format: "password" },
        },
      },
      LoginResult: {
        type: "object",
        properties: { success: { type: "boolean", enum: [true] }, token: { type: "string" }, user: { $ref: "#/components/schemas/User" } },
      },
      SiteInput: {
        type: "object",
        required: ["nom", "adresse", "secteur", "location"],
        properties: {
          nom: { type: "string", minLength: 1, description: "Espaces en début et fin supprimés." },
          adresse: { type: "string", minLength: 1, description: "Espaces en début et fin supprimés." },
          secteur: { ...objectId, description: "Identifiant d’un secteur existant et actif." },
          location: { $ref: "#/components/schemas/Point" },
        },
      },
      SiteUpdate: {
        type: "object",
        minProperties: 1,
        properties: {
          nom: { type: "string", minLength: 1 },
          adresse: { type: "string", minLength: 1 },
          secteur: { ...objectId, description: "Identifiant d’un secteur existant et actif." },
          location: { $ref: "#/components/schemas/Point" },
        },
        description: "Tous les champs sont facultatifs, mais au moins un est requis. Secteur et position ne peuvent plus être modifiés après la première intervention du site.",
      },
      InterventionInput: {
        type: "object",
        required: ["titre", "description", "site"],
        properties: {
          titre: { type: "string", minLength: 1 },
          description: { type: "string", minLength: 1 },
          site: { ...objectId, description: "Le site doit appartenir au client connecté et son secteur doit être actif." },
        },
      },
      InterventionStatusInput: {
        type: "object",
        required: ["statut"],
        properties: { statut: { type: "string", enum: ["EN_COURS", "TERMINEE"] } },
        description: "Transitions permises : AFFECTEE vers EN_COURS, puis EN_COURS vers TERMINEE.",
      },
      NoteInput: {
        type: "object",
        required: ["texte"],
        properties: { texte: { type: "string", minLength: 1, maxLength: 1000, description: "Espaces en début et fin supprimés." } },
      },
      AvailabilityInput: {
        type: "object",
        required: ["isAvailable"],
        properties: { isAvailable: { type: "boolean" } },
      },
      PositionInput: {
        type: "object",
        required: ["position"],
        properties: { position: { $ref: "#/components/schemas/Point" } },
      },
      SectorStats: {
        type: "object",
        properties: {
          secteur: { type: "string" },
          secteurId: objectId,
          totalInterventions: { type: "integer" },
          interventionsTerminees: { type: "integer" },
          delaiMoyenMinutes: { type: "number", nullable: true, description: "Durée moyenne entre création et clôture; null si aucune intervention terminée." },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Santé"],
        summary: "Vérifier la disponibilité de l’API",
        operationId: "getHealth",
        security: [],
        responses: {
          200: response("API disponible", {
            type: "object",
            required: ["status", "service", "timestamp"],
            properties: { status: { type: "string", enum: ["OK"] }, service: { type: "string", example: "GeoAssist API" }, timestamp: dateTime },
          }),
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Authentification"],
        summary: "Se connecter et obtenir un JWT",
        operationId: "login",
        security: [],
        requestBody: jsonBody({ $ref: "#/components/schemas/Login" }),
        responses: withErrors({
          200: response("Connexion réussie; jeton valide pendant un jour.", { $ref: "#/components/schemas/LoginResult" }),
          401: errorResponse("Adresse e-mail ou mot de passe invalide."),
        }, [400, 401, 500]),
      },
    },
    "/auth/me": {
      get: {
        tags: ["Authentification"],
        summary: "Obtenir le profil du compte connecté",
        operationId: "getCurrentUser",
        security: bearer,
        responses: withErrors({ 200: response("Profil authentifié", success("user", { $ref: "#/components/schemas/User" })) }, [401, 500]),
      },
    },
    "/secteurs": {
      get: {
        tags: ["Secteurs"],
        summary: "Lister les secteurs",
        operationId: "listSectors",
        security: bearer,
        parameters: [{
          name: "actifs",
          in: "query",
          description: "`true` renvoie uniquement les secteurs actifs. `false` ou l’absence du paramètre renvoie tous les secteurs.",
          schema: { type: "boolean" },
        }],
        responses: withErrors({ 200: response("Secteurs triés par libellé", success("secteurs", { type: "array", items: { $ref: "#/components/schemas/Sector" } })) }, [400, 401, 500]),
      },
    },
    "/sites": {
      get: {
        tags: ["Sites"],
        summary: "Lister les sites du client connecté",
        operationId: "listMySites",
        description: "Réservé au rôle CLIENT. Les sites sont triés par nom et incluent `hasInterventions`.",
        security: bearer,
        responses: withErrors({ 200: response("Sites du client", success("sites", { type: "array", items: { $ref: "#/components/schemas/Site" } })) }, [401, 403, 500]),
      },
      post: {
        tags: ["Sites"],
        summary: "Créer un site",
        operationId: "createSite",
        description: "Réservé au rôle CLIENT. Le secteur doit exister et être actif; le client est celui associé au JWT.",
        security: bearer,
        requestBody: jsonBody({ $ref: "#/components/schemas/SiteInput" }),
        responses: withErrors({ 201: response("Site créé", success("site", { $ref: "#/components/schemas/Site" })) }, [400, 401, 403, 500]),
      },
    },
    "/sites/{id}": {
      patch: {
        tags: ["Sites"],
        summary: "Modifier un site du client connecté",
        operationId: "updateSite",
        description: "Réservé au rôle CLIENT et au propriétaire du site. Le secteur ou la position ne peuvent être modifiés après la création d’une intervention sur ce site.",
        security: bearer,
        parameters: [idParameter],
        requestBody: jsonBody({ $ref: "#/components/schemas/SiteUpdate" }),
        responses: withErrors({ 200: response("Site modifié", success("site", { $ref: "#/components/schemas/Site" })) }, [400, 401, 403, 404, 409, 500]),
      },
    },
    "/interventions": {
      get: {
        tags: ["Interventions"],
        summary: "Lister les interventions accessibles au compte",
        operationId: "listMyInterventions",
        description: "Les clients voient leurs interventions; les techniciens voient leurs missions affectées. Résultats triés par date de création décroissante. Filtres combinables.",
        security: bearer,
        parameters: [
          { name: "statut", in: "query", schema: { type: "string", enum: ["A_PRENDRE_EN_CHARGE", "AFFECTEE", "EN_COURS", "TERMINEE"] } },
          { name: "secteur", in: "query", description: "Identifiant MongoDB du secteur.", schema: objectId },
        ],
        responses: withErrors({ 200: response("Liste des interventions", success("interventions", { type: "array", items: { $ref: "#/components/schemas/Intervention" } })) }, [400, 401, 500]),
      },
      post: {
        tags: ["Interventions"],
        summary: "Déclarer une intervention",
        operationId: "createIntervention",
        description: "Réservé au rôle CLIENT. Le site doit appartenir au client et avoir un secteur actif. La position est copiée depuis le site et le statut initial est `A_PRENDRE_EN_CHARGE`.",
        security: bearer,
        requestBody: jsonBody({ $ref: "#/components/schemas/InterventionInput" }),
        responses: withErrors({ 201: response("Intervention créée", success("intervention", { $ref: "#/components/schemas/Intervention" })) }, [400, 401, 403, 404, 500]),
      },
    },
    "/interventions/proches": {
      get: {
        tags: ["Interventions"],
        summary: "Lister les demandes proches du technicien",
        operationId: "listNearbyInterventions",
        description: "Réservé au rôle TECHNICIEN. Le technicien doit être disponible, avoir une position et ne pas avoir de mission active. Renvoie au plus cinq demandes ouvertes, triées par proximité.",
        security: bearer,
        parameters: [{ name: "rayon", in: "query", description: "Rayon de recherche en kilomètres (défaut : 5).", schema: { type: "number", minimum: 0.1, maximum: 50, default: 5 } }],
        responses: withErrors({ 200: response("Demandes proches", success("interventions", { type: "array", maxItems: 5, items: { $ref: "#/components/schemas/NearbyIntervention" } })), 409: errorResponse("Le technicien n’est pas éligible à une mission proche.") }, [400, 401, 403, 409, 500]),
      },
    },
    "/interventions/{id}": {
      get: {
        tags: ["Interventions"],
        summary: "Consulter une intervention",
        operationId: "getIntervention",
        description: "Accessible uniquement au client auteur ou au technicien affecté. La réponse inclut les notes et l’historique, avec les références associées renseignées.",
        security: bearer,
        parameters: [idParameter],
        responses: withErrors({ 200: response("Détail de l’intervention", success("intervention", { $ref: "#/components/schemas/Intervention" })) }, [400, 401, 403, 404, 500]),
      },
    },
    "/interventions/{id}/prise-en-charge": {
      patch: {
        tags: ["Interventions"],
        summary: "Prendre en charge une intervention",
        operationId: "takeIntervention",
        description: "Réservé au rôle TECHNICIEN. Le technicien doit être disponible, localisé et sans mission active. La demande doit être ouverte et située dans le rayon. L’affectation est atomique pour gérer les appels concurrents.",
        security: bearer,
        parameters: [idParameter, { name: "rayon", in: "query", description: "Rayon maximal en kilomètres (défaut : 5).", schema: { type: "number", minimum: 0.1, maximum: 50, default: 5 } }],
        responses: withErrors({
          200: response("Intervention affectée", success("intervention", { $ref: "#/components/schemas/Intervention" })),
          409: errorResponse("Technicien occupé ou indisponible, demande déjà affectée ou demande hors rayon."),
        }, [400, 401, 403, 404, 409, 500]),
      },
    },
    "/interventions/{id}/statut": {
      patch: {
        tags: ["Interventions"],
        summary: "Mettre à jour le statut d’une mission",
        operationId: "updateInterventionStatus",
        description: "Réservé au technicien affecté à l’intervention. Transitions permises : `AFFECTEE → EN_COURS → TERMINEE`. Le passage à `TERMINEE` renseigne `dateCloture` et libère le technicien.",
        security: bearer,
        parameters: [idParameter],
        requestBody: jsonBody({ $ref: "#/components/schemas/InterventionStatusInput" }),
        responses: withErrors({ 200: response("Statut mis à jour", success("intervention", { $ref: "#/components/schemas/Intervention" })) }, [400, 401, 403, 404, 409, 500]),
      },
    },
    "/interventions/{id}/notes": {
      post: {
        tags: ["Interventions"],
        summary: "Ajouter une note à une intervention",
        operationId: "addInterventionNote",
        description: "Accessible au client auteur ou au technicien affecté. Les interventions terminées n’acceptent plus de notes.",
        security: bearer,
        parameters: [idParameter],
        requestBody: jsonBody({ $ref: "#/components/schemas/NoteInput" }),
        responses: withErrors({ 201: response("Note ajoutée; l’intervention mise à jour est retournée.", success("intervention", { $ref: "#/components/schemas/Intervention" })) }, [400, 401, 403, 404, 409, 500]),
      },
    },
    "/techniciens/me/disponibilite": {
      patch: {
        tags: ["Techniciens"],
        summary: "Modifier sa disponibilité",
        operationId: "updateMyAvailability",
        description: "Réservé au rôle TECHNICIEN.",
        security: bearer,
        requestBody: jsonBody({ $ref: "#/components/schemas/AvailabilityInput" }),
        responses: withErrors({ 200: response("Compte technicien mis à jour", success("user", { $ref: "#/components/schemas/User" })) }, [400, 401, 403, 404, 500]),
      },
    },
    "/techniciens/me/position": {
      patch: {
        tags: ["Techniciens"],
        summary: "Mettre à jour sa position",
        operationId: "updateMyPosition",
        description: "Réservé au rôle TECHNICIEN. Enregistre un point GeoJSON et l’heure de mise à jour.",
        security: bearer,
        requestBody: jsonBody({ $ref: "#/components/schemas/PositionInput" }),
        responses: withErrors({ 200: response("Compte technicien mis à jour", success("user", { $ref: "#/components/schemas/User" })) }, [400, 401, 403, 404, 500]),
      },
    },
    "/statistiques/secteurs": {
      get: {
        tags: ["Statistiques"],
        summary: "Obtenir les statistiques par secteur",
        operationId: "getSectorStats",
        description: "Réservé au rôle CLIENT. Les statistiques couvrent les interventions du client, regroupées par secteur. Les secteurs inactifs ayant des interventions restent inclus. Le délai moyen est exprimé en minutes et vaut `null` sans intervention terminée.",
        security: bearer,
        parameters: [
          { name: "dateDebut", in: "query", description: "Date minimale de création, incluse.", schema: dateTime },
          { name: "dateFin", in: "query", description: "Date maximale de création, incluse.", schema: dateTime },
        ],
        responses: withErrors({ 200: response("Statistiques par secteur", success("statistiques", { type: "array", items: { $ref: "#/components/schemas/SectorStats" } })) }, [400, 401, 403, 500]),
      },
    },
  },
};

export default openApiDocument;
