
import Intervention from "../models/intervention.model.js";

function create(interventionData) {
  return Intervention.create(interventionData);
}

const interventionRepository = { create };

export default interventionRepository;
