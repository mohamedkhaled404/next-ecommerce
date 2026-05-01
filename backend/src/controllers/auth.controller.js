import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signAccess, signRefresh, verifyRefresh } from '../utils/tokens.js';
import { sendVerificationEmail } from '../services/email.service.js';
import crypto from 'crypto';

const cookieOpts = {
  httpOnly: true, secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000,
};

const issueTokens = async (user, res) => {
  const payload = { sub: user._id.toString(), role: user.role };
  const accessToken = signAccess(payload);
  const refreshToken = signRefresh(payload);
  user.refreshTokens.push({ token: refreshToken });
  await user.save();
  res.cookie('refreshToken', refreshToken, cookieOpts);
  return { accessToken };
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'Email already in use');
  const user = await User.create({ name, email, password, phone });
  const verifyToken = crypto.randomBytes(24).toString('hex');
  // store token + send (omitted: hash + expiry)
  await sendVerificationEmail(user.email, verifyToken);
  res.status(201).json({ success: true, message: 'Registered. Check your email.' });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, isBanned: false, deletedAt: null }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid credentials');
  const { accessToken } = await issueTokens(user, res);
  res.json({ success: true, accessToken, user: { id: user._id, name: user.name, role: user.role } });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, 'Missing refresh token');
  const payload = verifyRefresh(token);
  const user = await User.findById(payload.sub);
  if (!user || !user.refreshTokens.some(rt => rt.token === token))
    throw new ApiError(401, 'Invalid refresh token');
  // rotate
  user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== token);
  const { accessToken } = await issueTokens(user, res);
  res.json({ success: true, accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    try {
      const payload = verifyRefresh(token);
      await User.updateOne({ _id: payload.sub }, { $pull: { refreshTokens: { token } } });
    } catch {
      // A stale or tampered refresh cookie should not prevent the browser from clearing it.
    }
  }
  res.clearCookie('refreshToken');
  res.json({ success: true });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.sub);
  res.json({ success: true, user });
});
