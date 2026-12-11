import User from "../models/user.model.js";

const findByEmail = (email, { includePassword = false } = {}) => {
  const query = User.findOne({ email });
  return includePassword ? query.select("+passwordHash") : query;
};

const findById = (id) => User.findById(id);

const updateById = (id, updates) =>
  User.findByIdAndUpdate(id, { $set: updates }, {
    new: true,
    runValidators: true,
  });

const claimAssignment = (id) =>
  User.findOneAndUpdate(
    { _id: id, role: "TECHNICIEN", isAvailable: true, assignmentLock: { $ne: true } },
    { $set: { assignmentLock: true } },
    { new: true },
  ).lean();

const releaseAssignment = (id) =>
  User.findByIdAndUpdate(id, { $set: { assignmentLock: false } });

const userRepository = {
  findByEmail,
  findById,
  updateById,
  claimAssignment,
  releaseAssignment,
};

export default userRepository;
