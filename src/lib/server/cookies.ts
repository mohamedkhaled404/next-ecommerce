import type { NextResponse } from 'next/server';

const REFRESH = 'refreshToken';

export function refreshCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  };
}

export function setRefreshCookie(res: NextResponse, token: string) {
  res.cookies.set(REFRESH, token, refreshCookieOptions());
}

export function clearRefreshCookie(res: NextResponse) {
  res.cookies.set(REFRESH, '', { ...refreshCookieOptions(), maxAge: 0 });
}

export function getRefreshFromRequest(req: Request): string | undefined {
  const raw = req.headers.get('cookie');
  if (!raw) return undefined;
  const parts = raw.split(';').map((s) => s.trim());
  for (const p of parts) {
    if (p.startsWith(`${REFRESH}=`)) return decodeURIComponent(p.slice(REFRESH.length + 1));
  }
  return undefined;
}
