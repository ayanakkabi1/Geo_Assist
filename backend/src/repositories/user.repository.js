import User from "../models/user.model.js";

const findByEmail = (email, { includePassword = false } = {}) => {
  const query = User.findOne({ email });
  return includePassword ? query.select("+passwordHash") : query;
};

const findById = (id) => User.findById(id);

const userRepository = {
  findByEmail,
  findById,
};

export default userRepository;