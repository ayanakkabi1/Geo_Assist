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

async function updateMySiteHandler(req, res) {
  const site = await siteService.updateClientSite(
    req.auth.userId,
    req.params.id,
    req.validatedBody,
  );
  res.status(200).json({ success: true, site });
}

const handleUpdateMySite = asyncHandler(updateMySiteHandler);

function getMySites(req, res, next) {
  return handleGetMySites(req, res, next);
}

function createMySite(req, res, next) {
  return handleCreateMySite(req, res, next);
}

function updateMySite(req, res, next) {
  return handleUpdateMySite(req, res, next);
}

export { createMySite, getMySites, updateMySite };
