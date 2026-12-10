import asyncHandler from "../utils/asyncHandler.js";
import siteService from "../services/site.service.js";

async function getMySitesHandler(req, res) {
  const sites = await siteService.listClientSites(req.auth.userId);
  res.status(200).json({ success: true, sites });
}

const handleGetMySites = asyncHandler(getMySitesHandler);

function getMySites(req, res, next) {
  return handleGetMySites(req, res, next);
}

export { getMySites };
