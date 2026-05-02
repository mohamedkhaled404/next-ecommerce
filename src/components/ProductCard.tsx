import Link from 'next/link';
import type { Product } from '@/types/product';
import { formatMoney } from '@/lib/money';

export function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0]?.url;

  return (
    <Link href={`/products/${product.slug}`} className="group block overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="aspect-[4/3] overflow-hidden bg-slate-100">
        {image ? (
          <img src={image} alt={product.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">No image</div>
        )}
      </div>
      <div className="space-y-3 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">{product.category?.name ?? 'Featured'}</p>
          <h3 className="mt-1 min-h-12 text-base font-semibold text-slate-950">{product.title}</h3>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-lg font-bold text-slate-950">{formatMoney(product.price, product.currency)}</p>
            {product.compareAtPrice ? <p className="text-sm text-slate-500 line-through">{formatMoney(product.compareAtPrice, product.currency)}</p> : null}
          </div>
          <p className="text-sm font-medium text-amber-700">{product.ratingAvg?.toFixed(1) ?? 'New'} star</p>
        </div>
      </div>
    </Link>
  );
}
