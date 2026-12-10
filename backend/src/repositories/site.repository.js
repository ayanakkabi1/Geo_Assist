import Site from "../models/site.model.js";

function findByClient(clientId) {
  return Site.find({ client: clientId })
    .populate("secteur", "code libelle isActive")
    .sort({ nom: 1 });
}

const siteRepository = { findByClient };

export default siteRepository;
