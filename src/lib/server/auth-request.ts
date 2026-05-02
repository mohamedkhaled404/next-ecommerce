import { ApiError } from './ApiError';
import { verifyAccess, type JwtUser } from './tokens';

export function getBearerToken(req: Request): string | null {
  const h = req.headers.get('authorization');
  if (h?.startsWith('Bearer ')) return h.slice(7);
  return null;
}

export function getOptionalUser(req: Request): JwtUser | undefined {
  const token = getBearerToken(req);
  if (!token) return undefined;
  try {
    return verifyAccess(token);
  } catch {
    return undefined;
  }
}

export function requireUser(req: Request): JwtUser {
  const token = getBearerToken(req);
  if (!token) throw new ApiError(401, 'Unauthorized');
  try {
    return verifyAccess(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
}

export function requireRoles(user: JwtUser, ...roles: JwtUser['role'][]) {
  if (!roles.includes(user.role)) throw new ApiError(403, 'Forbidden');
}
