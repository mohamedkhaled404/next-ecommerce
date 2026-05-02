'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { findDemoProduct } from '@/lib/demoCatalog';
import { formatMoney } from '@/lib/money';
import type { Product } from '@/types/product';
import { useAuth, useCart } from '@/hooks';

export default function ProductDetail() {
  const params = useParams();
  const slug = String(params?.slug ?? '');
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [wishMsg, setWishMsg] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const response = await api.get(`/products/slug/${slug}`);
      return response.data.product as Product;
    },
    enabled: Boolean(slug),
    retry: 1,
  });
  const product = data ?? findDemoProduct(slug);
  const isLiveProduct = Boolean(data);

  const { data: reviews } = useQuery({
    queryKey: ['reviews', product?._id],
    queryFn: async () => (await api.get('/reviews', { params: { productId: product!._id } })).data.reviews as Array<{
      _id: string;
      rating: number;
      comment?: string;
      user?: { name?: string };
      createdAt?: string;
    }>,
    enabled: isLiveProduct && Boolean(product?._id),
  });

  if (isLoading && !product) return <p className="p-8">Loading...</p>;
  if (!product) return <p className="p-8">Product not found.</p>;

  const image = product.images?.[0]?.url;

  const addToWishlist = async () => {
    setWishMsg('');
    try {
      await api.post('/users/me/wishlist', { productId: product._id });
      setWishMsg('Saved to your wishlist.');
    } catch {
      setWishMsg('Sign in to use your wishlist.');
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg('');
    try {
      await api.post('/reviews', {
        productId: product._id,
        rating: reviewForm.rating,
        comment: reviewForm.comment || undefined,
      });
      setReviewForm({ rating: 5, comment: '' });
      await queryClient.invalidateQueries({ queryKey: ['reviews', product._id] });
      await queryClient.invalidateQueries({ queryKey: ['product', slug] });
      setReviewMsg('Thanks — your review was posted.');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setReviewMsg(msg || 'Could not post review. Sign in, or you may have already reviewed this product.');
    }
  };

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
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-md bg-slate-950 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            onClick={() =>
              addItem({
                productId: product._id,
                title: product.title,
                price: product.price,
                quantity: 1,
                image,
              })
            }
          >
            Add to cart
          </button>
          {isLiveProduct ? (
            <button
              type="button"
              className="rounded-md border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={addToWishlist}
            >
              Wishlist
            </button>
          ) : null}
        </div>
        {wishMsg ? <p className="text-sm text-slate-600">{wishMsg}</p> : null}

        {isLiveProduct ? (
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-slate-950">Reviews</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {reviews?.length ? (
                reviews.map((r) => (
                  <li key={r._id} className="py-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {r.rating} / 5 · {r.user?.name ?? 'Customer'}
                    </p>
                    {r.comment ? <p className="mt-1 text-sm text-slate-600">{r.comment}</p> : null}
                  </li>
                ))
              ) : (
                <li className="py-3 text-sm text-slate-500">No reviews yet.</li>
              )}
            </ul>
            {isAuthenticated ? (
              <form onSubmit={submitReview} className="mt-6 space-y-3 border-t border-slate-100 pt-6">
                <p className="text-sm font-semibold text-slate-800">Write a review</p>
                <label className="block text-sm text-slate-700">
                  Rating
                  <select
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: +e.target.value })}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm text-slate-700">
                  Comment
                  <textarea
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    rows={3}
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  />
                </label>
                <button type="submit" className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                  Submit review
                </button>
                {reviewMsg ? <p className="text-sm text-slate-600">{reviewMsg}</p> : null}
              </form>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Sign in to leave a review.</p>
            )}
          </section>
        ) : null}
      </section>
    </main>
  );
}
