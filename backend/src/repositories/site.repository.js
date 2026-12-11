import Site from "../models/site.model.js";
import Intervention from "../models/intervention.model.js";

async function findByClient(clientId) {
  const sites = await Site.find({ client: clientId })
    .populate("secteur", "code libelle isActive")
    .sort({ nom: 1 });

  const reportedSiteIds = await Intervention.distinct("site", {
    client: clientId,
  });
  const reported = new Set(reportedSiteIds.map(String));

  return sites.map((site) => {
    const plain = site.toObject();
    plain.hasInterventions = reported.has(String(site._id));
    return plain;
  });
}

function create(siteData) {
  return Site.create(siteData).then((site) =>
    site.populate("secteur", "code libelle isActive"),
  );
}

function findById(siteId) {
  return Site.findById(siteId).populate("secteur", "code libelle isActive");
}

function hasInterventions(siteId) {
  return Intervention.exists({ site: siteId });
}

function updateById(siteId, updates) {
  return Site.findByIdAndUpdate(siteId, { $set: updates }, {
    new: true,
    runValidators: true,
  }).populate("secteur", "code libelle isActive");
}

const siteRepository = { findByClient, create, findById, hasInterventions, updateById };

export default siteRepository;
