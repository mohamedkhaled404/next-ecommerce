'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { signIn } = useAuth();
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      signIn(data.user, data.accessToken);
      router.push('/account/orders');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not sign in.');
    }
  };

  return (
    <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Account</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Sign in</h1>
        <p className="mt-4 max-w-md text-slate-600">Access orders, seller tools, and admin pages. Sessions use JWT access tokens with a secure HTTP-only refresh cookie.</p>
      </section>
      <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" placeholder="you@example.com"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <input className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Password" type="password"
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
        </div>
        {error ? <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p> : null}
        <button className="mt-6 w-full rounded-md bg-slate-950 py-3 text-sm font-semibold text-white hover:bg-slate-800">Sign in</button>
        <a
          href="/api/v1/auth/google"
          className="mt-3 flex w-full items-center justify-center rounded-md border border-slate-300 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Continue with Google
        </a>
        <p className="mt-4 text-center text-sm text-slate-600">
          New here? <Link href="/register" className="font-semibold text-teal-700">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
