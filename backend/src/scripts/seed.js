import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Intervention from "../models/intervention.model.js";
import Sector from "../models/sector.model.js";
import Site from "../models/site.model.js";
import User from "../models/user.model.js";

const userData = [
  {
    nom: "Client Safi Nord",
    email: "client1@geoassist.local",
    role: "CLIENT",
    isAvailable: false,
  },
  {
    nom: "Client Safi Sud",
    email: "client2@geoassist.local",
    role: "CLIENT",
    isAvailable: false,
  },
  {
    nom: "Technicien Safi 1",
    email: "tech1@geoassist.local",
    role: "TECHNICIEN",
    isAvailable: true,
    lastPosition: {
      type: "Point",
      coordinates: [-9.2372, 32.2994],
    },
    positionUpdatedAt: new Date(),
  },
  {
    nom: "Technicien Safi 2",
    email: "tech2@geoassist.local",
    role: "TECHNICIEN",
    isAvailable: false,
    lastPosition: {
      type: "Point",
      coordinates: [-9.242, 32.288],
    },
    positionUpdatedAt: new Date(),
  },
];

const sectorData = [
  { code: "SAFI-NORD", libelle: "Safi Nord", isActive: true },
  { code: "SAFI-CENTRE", libelle: "Safi Centre", isActive: true },
  { code: "SAFI-SUD", libelle: "Safi Sud", isActive: false },
];

const siteData = [
  {
    nom: "Port de Safi",
    adresse: "Avenue du Port, Safi",
    clientEmail: "client1@geoassist.local",
    sectorCode: "SAFI-NORD",
    location: [-9.2372, 32.2994],
  },
  {
    nom: "Zone Industrielle Nord",
    adresse: "Zone industrielle, Safi",
    clientEmail: "client1@geoassist.local",
    sectorCode: "SAFI-NORD",
    location: [-9.225, 32.315],
  },
  {
    nom: "Hôpital de Safi",
    adresse: "Route de Marrakech, Safi",
    clientEmail: "client1@geoassist.local",
    sectorCode: "SAFI-CENTRE",
    location: [-9.24, 32.3],
  },
  {
    nom: "Entrepôt Centre",
    adresse: "Boulevard Mohammed V, Safi",
    clientEmail: "client2@geoassist.local",
    sectorCode: "SAFI-CENTRE",
    location: [-9.245, 32.295],
  },
  {
    nom: "Station Sud",
    adresse: "Route de Essaouira, Safi",
    clientEmail: "client2@geoassist.local",
    sectorCode: "SAFI-SUD",
    location: [-9.25, 32.285],
  },
  {
    nom: "Centrale côtière",
    adresse: "Route côtière, Safi",
    clientEmail: "client2@geoassist.local",
    sectorCode: "SAFI-SUD",
    location: [-9.23, 32.28],
  },
];

const interventionData = [
  {
    titre: "Panne d’éclairage du quai",
    description: "Plusieurs luminaires sont hors service.",
    siteName: "Port de Safi",
    statut: "A_PRENDRE_EN_CHARGE",
  },
  {
    titre: "Inspection du réseau électrique",
    description: "Vérifier le tableau électrique du site.",
    siteName: "Zone Industrielle Nord",
    statut: "A_PRENDRE_EN_CHARGE",
  },
  {
    titre: "Contrôle de la pompe principale",
    description: "La pompe émet un bruit inhabituel.",
    siteName: "Hôpital de Safi",
    statut: "A_PRENDRE_EN_CHARGE",
  },
  {
    titre: "Réparation de la porte automatique",
    description: "La porte d’accès reste bloquée en position ouverte.",
    siteName: "Entrepôt Centre",
    statut: "AFFECTEE",
    technicianEmail: "tech2@geoassist.local",
  },
  {
    titre: "Diagnostic du groupe électrogène",
    description: "Le groupe ne démarre pas correctement.",
    siteName: "Station Sud",
    statut: "A_PRENDRE_EN_CHARGE",
  },
  {
    titre: "Remplacement du capteur de température",
    description: "Le capteur envoie des relevés incohérents.",
    siteName: "Centrale côtière",
    statut: "TERMINEE",
    technicianEmail: "tech1@geoassist.local",
    dateCloture: new Date("2026-01-15T14:00:00.000Z"),
  },
  {
    titre: "Vérification de l’alarme incendie",
    description: "Effectuer un test complet du système d’alarme.",
    siteName: "Port de Safi",
    statut: "A_PRENDRE_EN_CHARGE",
  },
  {
    titre: "Maintenance du système de ventilation",
    description: "Nettoyer les filtres et contrôler le débit d’air.",
    siteName: "Zone Industrielle Nord",
    statut: "A_PRENDRE_EN_CHARGE",
  },
  {
    titre: "Réparation de la fuite d’eau",
    description: "Une fuite est signalée près du local technique.",
    siteName: "Entrepôt Centre",
    statut: "TERMINEE",
    technicianEmail: "tech2@geoassist.local",
    dateCloture: new Date("2026-01-18T10:30:00.000Z"),
  },
  {
    titre: "Entretien préventif du tableau",
    description: "Réaliser le contrôle périodique du tableau électrique.",
    siteName: "Station Sud",
    statut: "A_PRENDRE_EN_CHARGE",
  },
];

const options = {
  upsert: true,
  returnDocument: "after",
  runValidators: true,
  setDefaultsOnInsert: true,
};

const seed = async () => {
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword) {
    throw new Error("Set SEED_PASSWORD before running the seed script.");
  }

  try {
    await connectDB();

    const passwordHash = await bcrypt.hash(seedPassword, 10);
    const usersByEmail = new Map();

    for (const data of userData) {
      const { email, ...fields } = data;
      const update = {
        $set: { ...fields, email, passwordHash, assignmentLock: false },
      };

      if (!data.lastPosition) {
        update.$unset = { lastPosition: "", positionUpdatedAt: "" };
      }

      const user = await User.findOneAndUpdate({ email }, update, options);
      usersByEmail.set(email, user);
    }

    const sectorsByCode = new Map();
    for (const data of sectorData) {
      const sector = await Sector.findOneAndUpdate(
        { code: data.code },
        { $set: data },
        options,
      );
      sectorsByCode.set(data.code, sector);
    }

    const sitesByName = new Map();
    for (const data of siteData) {
      const { clientEmail, sectorCode, location, ...fields } = data;
      const site = await Site.findOneAndUpdate(
        { nom: data.nom },
        {
          $set: {
            ...fields,
            client: usersByEmail.get(clientEmail)._id,
            secteur: sectorsByCode.get(sectorCode)._id,
            location: { type: "Point", coordinates: location },
          },
        },
        options,
      );
      sitesByName.set(data.nom, site);
    }

    for (const data of interventionData) {
      const site = sitesByName.get(data.siteName);
      const { siteName, technicianEmail, dateCloture, ...fields } = data;
      const technician = technicianEmail ? usersByEmail.get(technicianEmail) : null;
      const createdDate = dateCloture
        ? new Date(dateCloture.getTime() - 3 * 60 * 60 * 1000)
        : new Date(Date.now() - 3 * 60 * 60 * 1000);
      const assignedDate = dateCloture
        ? new Date(dateCloture.getTime() - 2 * 60 * 60 * 1000)
        : new Date(Date.now() - 2 * 60 * 60 * 1000);
      const history = [
        {
          action: "CREATION",
          statut: "A_PRENDRE_EN_CHARGE",
          auteur: site.client,
          date: createdDate,
        },
      ];
      if (data.statut !== "A_PRENDRE_EN_CHARGE" && technician) {
        history.push({
          action: "PRISE_EN_CHARGE",
          statut: "AFFECTEE",
          auteur: technician._id,
          date: assignedDate,
        });
      }
      if (["EN_COURS", "TERMINEE"].includes(data.statut) && technician) {
        history.push({
          action: "EN_COURS",
          statut: "EN_COURS",
          auteur: technician._id,
          date: dateCloture ? new Date(dateCloture.getTime() - 60 * 60 * 1000) : new Date(Date.now() - 60 * 60 * 1000),
        });
      }
      if (data.statut === "TERMINEE" && technician) {
        history.push({ action: "TERMINEE", statut: "TERMINEE", auteur: technician._id, date: dateCloture });
      }
      const update = {
        $set: {
          ...fields,
          createdAt: createdDate,
          updatedAt: new Date(),
          historique: history,
          client: site.client,
          site: site._id,
          secteur: site.secteur,
          location: {
            type: "Point",
            coordinates: [...site.location.coordinates],
          },
        },
      };

      if (technician) {
        update.$set.technicien = technician._id;
      } else {
        update.$unset = { technicien: "" };
      }

      if (dateCloture) {
        update.$set.dateCloture = dateCloture;
      } else {
        update.$unset ??= {};
        update.$unset.dateCloture = "";
      }

      await Intervention.findOneAndUpdate(
        { titre: data.titre },
        update,
        { ...options, timestamps: false },
      );
    }

    console.log("Seed complete: 2 clients, 2 technicians, 3 sectors (1 inactive), 6 sites, 10 interventions.");
  } finally {
    await mongoose.disconnect();
  }
};

await seed();
