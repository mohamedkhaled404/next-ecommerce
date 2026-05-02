import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/connect';
import { User } from '@/lib/db/models';
import { ApiError } from '@/lib/server/ApiError';
import { jsonError } from '@/lib/server/http';
import { issueTokens } from '@/lib/server/auth-tokens';

export async function GET(req: Request) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    if (!clientId || !clientSecret) throw new ApiError(503, 'Google sign-in is not configured');

    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    if (!code) throw new ApiError(400, 'Missing code');

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${base}/api/v1/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });
    if (!tokenRes.ok) throw new ApiError(401, 'Google token exchange failed');
    const tokens = (await tokenRes.json()) as { access_token: string };

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!profileRes.ok) throw new ApiError(401, 'Google profile fetch failed');
    const profile = (await profileRes.json()) as { sub: string; email: string; name?: string; picture?: string };

    await connectDB();
    let user = await User.findOne({ $or: [{ googleId: profile.sub }, { email: profile.email }] });
    if (!user) {
      user = await User.create({
        name: profile.name || profile.email.split('@')[0],
        email: profile.email.toLowerCase(),
        googleId: profile.sub,
        avatar: profile.picture,
        isVerified: true,
      });
    } else {
      if (!user.googleId) user.googleId = profile.sub;
      if (profile.picture) user.avatar = profile.picture;
      user.isVerified = true;
      await user.save();
    }

    if (user.isBanned || user.deletedAt) throw new ApiError(403, 'Account is not available');

    const redirect = NextResponse.redirect(new URL('/oauth/complete', base));
    await issueTokens(user, redirect);
    return redirect;
  } catch (e) {
    return jsonError(e);
  }
}
