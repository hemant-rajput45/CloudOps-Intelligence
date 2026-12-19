import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const rounds = 12;
const issueToken = (user) => jwt.sign({ sub: user.id, role: user.role, tokenVersion: user.tokenVersion }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN, algorithm: 'HS256' });
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });

export async function register({ name, email, password }, { UserModel = User, hash = bcrypt.hash } = {}) {
  const normalizedEmail = email.toLowerCase();
  if (await UserModel.exists({ email: normalizedEmail })) throw new ApiError(409, 'An account with this email already exists');
  const passwordHash = await hash(password, rounds);
  try {
    const user = await UserModel.create({ name, email: normalizedEmail, passwordHash });
    return { user: publicUser(user), token: issueToken(user) };
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'An account with this email already exists');
    throw error;
  }
}

export async function login({ email, password }, { UserModel = User, compare = bcrypt.compare } = {}) {
  const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const valid = user ? await compare(password, user.passwordHash) : false;
  if (!valid) throw new ApiError(401, 'Email or password is incorrect');
  return { user: publicUser(user), token: issueToken(user) };
}

export async function logout(user) {
  user.tokenVersion += 1;
  await user.save();
}

export async function updateProfile(userId, updates) {
  try {
    const user = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true });
    if (!user) throw new ApiError(404, 'User not found');
    return publicUser(user);
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'An account with this email already exists');
    throw error;
  }
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new ApiError(404, 'User not found');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new ApiError(400, 'Current password is incorrect');
  if (currentPassword === newPassword) throw new ApiError(400, 'Choose a different password');
  user.passwordHash = await bcrypt.hash(newPassword, rounds);
  user.tokenVersion += 1;
  await user.save();
  return { user: publicUser(user), token: issueToken(user) };
}
