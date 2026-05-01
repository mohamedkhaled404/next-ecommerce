'use client';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { SectionHeader } from '@/components/SectionHeader';
import { demoProducts } from '@/lib/demoCatalog';
import type { Product } from '@/types/product';

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'featured' | 'newest' | 'top-rated' | 'price-low' | 'price-high'>('featured');
  const [category, setCategory] = useState('all');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', search, sort],
    queryFn: async () => {
      const sortParam = sort === 'newest' ? '-createdAt' : sort === 'top-rated' ? '-ratingAvg' : sort === 'price-low' ? 'price' : sort === 'price-high' ? '-price' : '-createdAt';
      const response = await api.get('/products', { params: { q: search || undefined, sort: sortParam } });
      return response.data.items as Product[];
    },
    retry: 1,
  });

  const sourceProducts = data?.length ? data : demoProducts;
  const categories = useMemo(() => ['all', ...Array.from(new Set(sourceProducts.map((product) => product.category?.name).filter(Boolean)))], [sourceProducts]);
  const products = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return sourceProducts
      .filter((product) => category === 'all' || product.category?.name === category)
      .filter((product) => !normalizedSearch || `${product.title} ${product.description ?? ''}`.toLowerCase().includes(normalizedSearch))
      .sort((a, b) => {
        if (sort === 'top-rated') return (b.ratingAvg ?? 0) - (a.ratingAvg ?? 0);
        if (sort === 'price-low') return a.price - b.price;
        if (sort === 'price-high') return b.price - a.price;
        return 0;
      });
  }, [category, search, sort, sourceProducts]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeader
          eyebrow="Catalog"
          title="Products"
          copy="Browse the live API catalog. When the backend is unavailable, demo inventory is shown so the storefront remains usable."
        />
        <div className="grid gap-3 sm:grid-cols-[minmax(220px,1fr)_180px_180px] md:max-w-2xl">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500"
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
          >
            {categories.map((item) => <option key={item} value={item}>{item === 'all' ? 'All categories' : item}</option>)}
          </select>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as typeof sort)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="top-rated">Top rated</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>
      </div>

      {isError ? (
        <p className="mt-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          API is not reachable, showing demo products.
        </p>
      ) : null}

      {isLoading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-80 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.length ? products.map((product) => <ProductCard key={product._id} product={product} />) : (
            <p className="col-span-full rounded-md border border-slate-200 bg-white px-4 py-6 text-sm text-slate-600">
              No products match those filters.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
