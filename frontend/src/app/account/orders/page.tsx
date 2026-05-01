'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatMoney } from '@/lib/money';

export default function OrdersPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => (await api.get('/orders/me')).data.orders,
    retry: 1,
  });
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-950">My orders</h1>
      {isError ? <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Sign in and make sure the API is running to view orders.</p> : null}
      <div className="mt-8 space-y-3">
        {isLoading ? Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-lg bg-slate-200" />
        )) : data?.length ? data.map((o: any) => (
          <article key={o._id} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-bold text-slate-950">{o.orderNumber}</p>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-teal-800">{o.status}</span>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
              <p><span className="font-semibold text-slate-950">{formatMoney(o.total, o.currency)}</span> total</p>
              <p>{o.items?.length ?? 0} item{o.items?.length === 1 ? '' : 's'}</p>
              <p>{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'Recent order'}</p>
            </div>
          </article>
        )) : <p className="text-slate-600">No orders yet.</p>}
      </div>
    </main>
  );
}
