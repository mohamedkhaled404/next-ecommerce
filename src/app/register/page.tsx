'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const { data } = await api.post('/auth/register', form);
      setMessage(data.message || 'Account created. You can sign in now.');
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Could not create account. Make sure the API is running.');
    }
  };

  return (
    <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Join MarketLane</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Create an account</h1>
        <p className="mt-4 max-w-md text-slate-600">Register as a customer now. Seller onboarding is available from the seller dashboard after sign-in.</p>
      </section>
      <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.keys(form).map((key) => (
            <label key={key} className={key === 'email' || key === 'password' ? 'sm:col-span-2' : ''}>
              <span className="text-sm font-semibold capitalize text-slate-700">{key}</span>
              <input
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                type={key === 'password' ? 'password' : 'text'}
                value={(form as any)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </label>
          ))}
        </div>
        {message ? <p className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">{message}</p> : null}
        <button className="mt-6 w-full rounded-md bg-slate-950 py-3 text-sm font-semibold text-white hover:bg-slate-800">Create account</button>
        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account? <Link href="/login" className="font-semibold text-teal-700">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
