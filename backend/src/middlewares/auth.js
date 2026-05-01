import { verifyAccess } from '../utils/tokens.js';
import ApiError from '../utils/ApiError.js';
import Seller from '../models/Seller.js';

export const authenticate = (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
    if (!token) throw new ApiError(401, 'Unauthorized');
    req.user = verifyAccess(token);
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired token'));
  }
};

export const optionalAuthenticate = (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies?.accessToken;
    if (token) req.user = verifyAccess(token);
  } catch {
    req.user = undefined;
  }
  next();
};

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role))
    return next(new ApiError(403, 'Forbidden'));
  next();
};

export const attachSeller = async (req, _res, next) => {
  try {
    if (req.user?.role === 'admin') return next();
    const seller = await Seller.findOne({ user: req.user?.sub });
    if (!seller) return next(new ApiError(404, 'Seller profile not found'));
    if (seller.status === 'suspended' || seller.status === 'rejected')
      return next(new ApiError(403, 'Seller account is not active'));
    req.seller = seller;
    next();
  } catch (err) {
    next(err);
  }
};
