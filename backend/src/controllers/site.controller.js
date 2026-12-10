import asyncHandler from "../utils/asyncHandler.js";
import siteService from "../services/site.service.js";

async function getMySitesHandler(req, res) {
  const sites = await siteService.listClientSites(req.auth.userId);
  res.status(200).json({ success: true, sites });
}

const handleGetMySites = asyncHandler(getMySitesHandler);

async function createMySiteHandler(req, res) {
  const site = await siteService.createClientSite(
    req.auth.userId,
    req.validatedBody,
  );
  res.status(201).json({ success: true, site });
}

const handleCreateMySite = asyncHandler(createMySiteHandler);

function getMySites(req, res, next) {
  return handleGetMySites(req, res, next);
}

function createMySite(req, res, next) {
  return handleCreateMySite(req, res, next);
}

export { createMySite, getMySites };
