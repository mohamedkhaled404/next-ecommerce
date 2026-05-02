'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setAccessToken } from '@/lib/api';
import { useAuth } from '@/hooks';

export default function OAuthCompletePage() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.post('/auth/refresh');
        if (cancelled) return;
        setAccessToken(data.accessToken);
        const profile = await api.get('/auth/me');
        if (cancelled) return;
        signIn(profile.data.user, data.accessToken);
        router.replace('/account/orders');
      } catch {
        if (!cancelled) setError('Could not complete Google sign-in. Try again.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, signIn]);

  if (error) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <p className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-16 text-center text-slate-600">
      <p>Finishing sign-in…</p>
    </main>
  );
}
