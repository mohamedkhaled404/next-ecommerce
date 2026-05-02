'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

function VerifyForm() {
  const params = useSearchParams();
  const tokenFromUrl = params.get('token') || '';
  const [token, setToken] = useState(tokenFromUrl);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const { data } = await api.post('/auth/verify-email', { token });
      setMessage(data.message || 'Email verified.');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setError(msg || 'Verification failed.');
    }
  };

  return (
    <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-lg px-4 py-16">
      <div>
        <h1 className="text-3xl font-bold text-slate-950">Verify email</h1>
        <p className="mt-2 text-sm text-slate-600">Paste the token from your email or open the link directly.</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Token</span>
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="w-full rounded-md bg-slate-950 py-3 text-sm font-semibold text-white">
            Verify
          </button>
        </form>
        {message ? (
          <p className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {message}{' '}
            <Link href="/login" className="font-semibold underline">
              Sign in
            </Link>
          </p>
        ) : null}
        {error ? (
          <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>
        ) : null}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className="p-16 text-center text-slate-600">Loading…</main>}>
      <VerifyForm />
    </Suspense>
  );
}
