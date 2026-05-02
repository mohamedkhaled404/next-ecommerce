import { Seller, type ISeller } from '@/lib/db/models';
import { ApiError } from './ApiError';
import type { JwtUser } from './tokens';

export async function getSellerForUser(user: JwtUser): Promise<ISeller | null> {
  return Seller.findOne({ user: user.sub });
}

export async function requireSellerOrAdmin(user: JwtUser): Promise<ISeller | undefined> {
  if (user.role === 'admin') return undefined;
  const seller = await getSellerForUser(user);
  if (!seller) throw new ApiError(404, 'Seller profile not found');
  if (seller.status === 'pending') {
    throw new ApiError(403, 'Seller account is awaiting admin approval');
  }
  if (seller.status === 'suspended' || seller.status === 'rejected') {
    throw new ApiError(403, 'Seller account is not active');
  }
  if (seller.status !== 'approved') {
    throw new ApiError(403, 'Seller account is not active');
  }
  return seller;
}
