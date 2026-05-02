import { NextResponse } from 'next/server';
import { User, type IUser } from '@/lib/db/models';
import { signAccess, signRefresh, type JwtUser } from './tokens';
import { setRefreshCookie } from './cookies';

export async function issueTokens(user: IUser, res: NextResponse) {
  const payload: JwtUser = { sub: user._id.toString(), role: user.role };
  const accessToken = signAccess(payload);
  const refreshToken = signRefresh(payload);
  user.refreshTokens.push({ token: refreshToken, createdAt: new Date() });
  await user.save();
  setRefreshCookie(res, refreshToken);
  return { accessToken };
}

export function userPublic(user: IUser) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    avatar: user.avatar,
  };
}
