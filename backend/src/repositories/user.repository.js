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

const userRepository = {
  findByEmail,
  findById,
  updateById,
};

export default userRepository;
