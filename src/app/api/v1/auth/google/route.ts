import { NextResponse } from 'next/server';
import { ApiError } from '@/lib/server/ApiError';
import { jsonError } from '@/lib/server/http';

export async function GET() {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    if (!clientId) throw new ApiError(503, 'Google sign-in is not configured');
    const redirectUri = `${base}/api/v1/auth/google/callback`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
    });
    return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  } catch (e) {
    return jsonError(e);
  }
}
