'use client';
import Link from 'next/link';
import { formatMoney } from '@/lib/money';
import { useCart } from '@/hooks';

export default function CartPage() {
  const { items, subtotal, shipping, tax, total, removeItem, setItemQuantity } = useCart();

  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">Cart</h1>
        {items.length === 0 ? (
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-8">
            <p className="text-slate-600">Your cart is empty.</p>
            <Link href="/products" className="mt-5 inline-block rounded-md bg-slate-950 px-5 py-3 text-sm font-semibold text-white">
              Browse products
            </Link>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {items.map(i => (
              <div key={i.productId} className="grid gap-4 p-4 sm:grid-cols-[96px_1fr_auto] sm:items-center">
                <div className="h-24 w-24 overflow-hidden rounded-md bg-slate-100">
                  {i.image ? <img src={i.image} alt={i.title} className="h-full w-full object-cover" /> : null}
                </div>
                <div>
                  <p className="font-semibold text-slate-950">{i.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{formatMoney(i.price)} each</p>
                  <label className="mt-3 inline-flex items-center gap-2 text-sm text-slate-600">
                    Qty
                    <input type="number" min={1} value={i.quantity}
                      onChange={(e) => setItemQuantity(i.productId, Math.max(1, +e.target.value))}
                      className="w-20 rounded-md border border-slate-300 px-3 py-2" />
                  </label>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-bold text-slate-950">{formatMoney(i.price * i.quantity)}</p>
                  <button onClick={() => removeItem(i.productId)} className="mt-2 text-sm font-semibold text-rose-700">Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold text-slate-950">Order summary</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold">{formatMoney(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Shipping</dt><dd className="font-semibold">{shipping ? formatMoney(shipping) : 'Free'}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Tax estimate</dt><dd className="font-semibold">{formatMoney(tax)}</dd></div>
          <div className="border-t border-slate-200 pt-3">
            <div className="flex justify-between text-base"><dt className="font-bold">Total</dt><dd className="font-bold">{formatMoney(total)}</dd></div>
          </div>
        </dl>
        <Link href="/checkout" className={`mt-6 block rounded-md px-5 py-3 text-center text-sm font-semibold ${items.length ? 'bg-slate-950 text-white hover:bg-slate-800' : 'pointer-events-none bg-slate-200 text-slate-500'}`}>
          Checkout
        </Link>
      </aside>
    </main>
  );
}
