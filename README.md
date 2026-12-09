# Geo_Assist

## Données de développement

Depuis le dossier `backend`, lance le seed avec un mot de passe de développement défini dans l’environnement :

```bash
SEED_PASSWORD='choose-a-development-password' npm run seed
```

Le script utilise `MONGO_URI` depuis `backend/.env`, crée ou met à jour deux clients, deux techniciens, trois secteurs, six sites et dix interventions. Les comptes de seed utilisent les adresses `client1@geoassist.local`, `client2@geoassist.local`, `tech1@geoassist.local` et `tech2@geoassist.local`, avec le mot de passe fourni via `SEED_PASSWORD`.
