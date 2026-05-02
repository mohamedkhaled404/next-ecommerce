'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function AdminDashboard() {
  const { data, isError } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => (await api.get('/admin/stats')).data,
    retry: 1,
  });
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Operations</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Admin Dashboard</h1>
        </div>
      </div>
      {isError ? <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Sign in as an admin and make sure the API is running to view live stats.</p> : null}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Users" value={data?.users} />
        <Stat label="Orders" value={data?.orders} />
        <Stat label="Revenue" value={`$${data?.revenue?.toFixed(2) ?? 0}`} />
      </div>
      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold text-slate-950">Admin scope</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">The backend includes protected endpoints for users, bans, soft deletes, and aggregate revenue. This page is ready to expand into user and order tables.</p>
      </section>
    </main>
  );
}
function Stat({ label, value }: { label: string; value: any }) {
  return <div className="rounded-lg border border-slate-200 bg-white p-6"><p className="text-sm font-semibold text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-slate-950">{value ?? 0}</p></div>;
}
