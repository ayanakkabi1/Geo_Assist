import Site from "../models/site.model.js";

function findByClient(clientId) {
  return Site.find({ client: clientId })
    .populate("secteur", "code libelle isActive")
    .sort({ nom: 1 })
    .lean();
}

function create(siteData) {
  return Site.create(siteData).then((site) =>
    site.populate("secteur", "code libelle isActive"),
  );
}

function findById(siteId) {
  return Site.findById(siteId).populate("secteur", "code libelle isActive");
}

function updateById(siteId, updates) {
  return Site.findByIdAndUpdate(siteId, { $set: updates }, {
    new: true,
    runValidators: true,
  }).populate("secteur", "code libelle isActive");
}

const siteRepository = { findByClient, create, findById, updateById };

export default siteRepository;
