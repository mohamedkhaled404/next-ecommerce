import jwt, { type SignOptions } from 'jsonwebtoken';
import { ApiError } from './ApiError';

export type JwtUser = { sub: string; role: 'customer' | 'seller' | 'admin' };

export function signAccess(payload: JwtUser) {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new ApiError(500, 'JWT_ACCESS_SECRET is not set');
  const opts = { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' } as SignOptions;
  return jwt.sign(payload, secret, opts);
}

export function signRefresh(payload: JwtUser) {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new ApiError(500, 'JWT_REFRESH_SECRET is not set');
  const opts = { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' } as SignOptions;
  return jwt.sign(payload, secret, opts);
}

export function verifyAccess(token: string): JwtUser {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) throw new ApiError(500, 'JWT_ACCESS_SECRET is not set');
  const decoded = jwt.verify(token, secret) as JwtUser;
  return decoded;
}

export function verifyRefresh(token: string): JwtUser {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new ApiError(500, 'JWT_REFRESH_SECRET is not set');
  return jwt.verify(token, secret) as JwtUser;
}
