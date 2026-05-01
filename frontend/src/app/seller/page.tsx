'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export default function SellerDashboard() {
  const { data: orders, isError: ordersError } = useQuery({
    queryKey: ['seller-orders'],
    queryFn: async () => (await api.get('/sellers/orders')).data.orders,
    retry: 1,
  });
  const { data: earnings } = useQuery({
    queryKey: ['seller-earnings'],
    queryFn: async () => (await api.get('/sellers/earnings')).data.earnings,
    retry: 1,
  });
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Vendor tools</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Seller Dashboard</h1>
      </div>
      {ordersError ? <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Sign in as a seller and make sure the API is running to view live seller data.</p> : null}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-sm font-semibold text-slate-500">Total earnings</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">${earnings?.total ?? 0}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-sm font-semibold text-slate-500">Pending payout</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">${earnings?.pending ?? 0}</p>
        </div>
      </div>
      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold text-slate-950">Orders</h2>
        <div className="mt-4 divide-y divide-slate-200">
          {orders?.length ? orders.map((o: any) => (
            <div key={o._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="font-semibold text-slate-950">{o.orderNumber}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-700">{o.status}</span>
            </div>
          )) : <p className="text-sm text-slate-600">No seller orders yet.</p>}
        </div>
      </section>
    </main>
  );
}
