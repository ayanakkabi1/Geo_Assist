import Site from "../models/site.model.js";

function findByClient(clientId) {
  return Site.find({ client: clientId })
    .populate("secteur", "code libelle isActive")
    .sort({ nom: 1 });
}

function create(siteData) {
  return Site.create(siteData).then((site) =>
    site.populate("secteur", "code libelle isActive"),
  );
}

const siteRepository = { findByClient, create };

export default siteRepository;
