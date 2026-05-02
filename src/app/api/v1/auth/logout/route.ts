import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { jsonError, jsonOk } from '@/lib/server/http';
import { verifyRefresh } from '@/lib/server/tokens';
import { clearRefreshCookie, getRefreshFromRequest } from '@/lib/server/cookies';

export async function POST(req: Request) {
  try {
    await connectDB();
    const token = getRefreshFromRequest(req);
    const res = NextResponse.json({ success: true });
    clearRefreshCookie(res);
    if (token) {
      try {
        const payload = verifyRefresh(token);
        await User.updateOne({ _id: payload.sub }, { $pull: { refreshTokens: { token } } });
      } catch {
        /* ignore */
      }
    }
    return res;
  } catch (e) {
    return jsonError(e);
  }
}
