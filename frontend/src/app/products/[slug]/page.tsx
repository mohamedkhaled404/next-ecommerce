'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { findDemoProduct } from '@/lib/demoCatalog';
import { formatMoney } from '@/lib/money';
import type { Product } from '@/types/product';
import { useCart } from '@/hooks';

export default function ProductDetail({ params }: { params: { slug: string } }) {
  const { addItem } = useCart();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', params.slug],
    queryFn: async () => {
      const response = await api.get(`/products/${params.slug}`);
      return response.data.product as Product;
    },
    retry: 1,
  });
  const product = data ?? findDemoProduct(params.slug);

  if (isLoading && !product) return <p className="p-8">Loading...</p>;
  if (!product) return <p className="p-8">Product not found.</p>;

  const image = product.images?.[0]?.url;

  return (
    <main className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.85fr] lg:px-8">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
        {image ? (
          <img src={image} alt={product.title} className="aspect-[4/3] h-full w-full object-cover" />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center text-slate-500">No image</div>
        )}
      </div>
      <section className="space-y-6">
        {isError ? (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            API is not reachable, showing demo product details.
          </p>
        ) : null}
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">{product.category?.name ?? 'Featured'}</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">{product.title}</h1>
          <p className="mt-3 text-sm text-slate-500">Sold by {product.seller?.storeName ?? 'MarketLane seller'}</p>
        </div>
        <div className="flex items-baseline gap-3">
          <p className="text-3xl font-bold text-slate-950">{formatMoney(product.price, product.currency)}</p>
          {product.compareAtPrice ? <p className="text-lg text-slate-500 line-through">{formatMoney(product.compareAtPrice, product.currency)}</p> : null}
        </div>
        <p className="text-base leading-8 text-slate-600">{product.description}</p>
        <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Rating</p>
            <p className="mt-1 font-bold text-slate-950">{product.ratingAvg?.toFixed(1) ?? 'New'}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Stock</p>
            <p className="mt-1 font-bold text-slate-950">{product.stock ?? 0} available</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Shipping</p>
            <p className="mt-1 font-bold text-slate-950">Free over $50</p>
          </div>
        </div>
        <button
          className="w-full rounded-md bg-slate-950 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
          onClick={() => addItem({
            productId: product._id,
            title: product.title,
            price: product.price,
            quantity: 1,
            image,
          })}
        >
          Add to cart
        </button>
      </section>
    </main>
  );
}
