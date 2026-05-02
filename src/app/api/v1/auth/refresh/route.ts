import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { ApiError } from '@/lib/server/ApiError';
import { jsonError, jsonOk } from '@/lib/server/http';
import { verifyRefresh } from '@/lib/server/tokens';
import { getRefreshFromRequest } from '@/lib/server/cookies';
import { issueTokens, userPublic } from '@/lib/server/auth-tokens';

export async function POST(req: Request) {
  try {
    await connectDB();
    const token = getRefreshFromRequest(req);
    if (!token) throw new ApiError(401, 'Missing refresh token');
    const payload = verifyRefresh(token);
    const user = await User.findById(payload.sub);
    if (!user || !user.refreshTokens.some((rt) => rt.token === token)) {
      throw new ApiError(401, 'Invalid refresh token');
    }
    user.refreshTokens = user.refreshTokens.filter((rt) => rt.token !== token);
    await user.save();
    const cookieRes = new NextResponse(null);
    const { accessToken } = await issueTokens(user, cookieRes);
    return NextResponse.json(
      { success: true, accessToken, user: userPublic(user) },
      { headers: cookieRes.headers },
    );
  } catch (e) {
    return jsonError(e);
  }
}
