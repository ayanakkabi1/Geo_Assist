import Sector from "../models/sector.model.js";

function findSectors() {
  return Sector.find().sort({ libelle: 1 });
}

function findActiveSectors() {
  return Sector.find({ isActive: true }).sort({ libelle: 1 });
}

function findActiveSectorById(id) {
  return Sector.findOne({ _id: id, isActive: true });
}

const sectorRepository = {
  findSectors,
  findActiveSectors,
  findActiveSectorById,
};

export default sectorRepository;
