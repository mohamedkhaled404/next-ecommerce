import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeader } from '@/components/SectionHeader';
import { demoProducts } from '@/lib/demoCatalog';

export default function Home() {
  const featured = demoProducts.slice(0, 4);

  return (
    <main>
      <section className="bg-white">
        <div className="mx-auto grid min-h-[520px] max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Curated marketplace</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
              MarketLane
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Shop practical goods from independent sellers, manage orders, and keep admin operations in one clean starter.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="rounded-md bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800">
                Browse products
              </Link>
              <Link href="/register" className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                Create account
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1400&q=80"
              alt="Curated products displayed in a modern shop"
              className="h-full min-h-[360px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeader
            eyebrow="Fresh picks"
            title="Ready-to-demo storefront"
            copy="These products appear automatically when the API is offline, so the app still feels alive while you wire real inventory."
          />
          <Link href="/products" className="text-sm font-semibold text-teal-700 hover:text-teal-900">View all products</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            ['Seller-ready', 'Vendor registration, order views, and earnings summary are wired into the API.'],
            ['Checkout flow', 'Guest orders can use local cart items while server carts still work for persisted sessions.'],
            ['Admin basics', 'User moderation and revenue stats are available behind admin authorization.'],
          ].map(([title, copy]) => (
            <div key={title}>
              <h3 className="text-base font-bold text-slate-950">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
