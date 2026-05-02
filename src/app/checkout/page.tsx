'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { formatMoney } from '@/lib/money';
import { useCart } from '@/hooks';

export default function CheckoutPage() {
  const { items, subtotal, shipping, tax, total, clearCart, promoCode } = useCart();
  const [form, setForm] = useState({ email: '', name: '', line1: '', city: '', country: '', zip: '' });
  const [paymentMethod, setPaymentMethod] = useState<'stripe'|'paypal'|'cod'>('cod');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const { data } = await api.post('/orders', {
        email: form.email,
        shippingAddress: { name: form.name, line1: form.line1, city: form.city, country: form.country, zip: form.zip },
        paymentMethod,
        promoCode: promoCode || undefined,
        items,
      });
      clearCart();
      setMessage(data.clientSecret ? `Order placed: ${data.order.orderNumber}. Stripe payment is ready.` : `Order placed: ${data.order.orderNumber}`);
    } catch (err: any) {
      const canDemoOrder = items.every((item) => item.productId.startsWith('demo-'));
      if (canDemoOrder) {
        clearCart();
        setMessage(`Demo order placed: DEMO-${Date.now().toString(36).toUpperCase()}`);
      } else {
        setMessage(err.response?.data?.message || 'Could not place order. Check that the API and MongoDB are running.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">Checkout</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Object.keys(form).map((k) => (
            <label key={k} className={k === 'line1' ? 'sm:col-span-2' : ''}>
              <span className="text-sm font-semibold capitalize text-slate-700">{k}</span>
              <input placeholder={k} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                type={k === 'email' ? 'email' : 'text'}
                required
                value={(form as any)[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            </label>
          ))}
        </div>
        <label className="mt-4 block">
          <span className="text-sm font-semibold text-slate-700">Payment method</span>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2">
            <option value="stripe">Stripe</option>
            <option value="paypal">PayPal</option>
            <option value="cod">Cash on Delivery</option>
          </select>
        </label>
        <button disabled={!items.length || submitting} className="mt-6 rounded-md bg-slate-950 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300">
          {submitting ? 'Placing order...' : 'Place order'}
        </button>
        {message ? <p className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">{message}</p> : null}
      </form>

      <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-bold text-slate-950">Items</h2>
        <div className="mt-4 space-y-3">
          {items.length ? items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-4 text-sm">
              <span className="text-slate-600">{item.title} x {item.quantity}</span>
              <span className="font-semibold">{formatMoney(item.price * item.quantity)}</span>
            </div>
          )) : <p className="text-sm text-slate-500">Your cart is empty.</p>}
        </div>
        <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-semibold">{formatMoney(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Shipping</span><span className="font-semibold">{shipping ? formatMoney(shipping) : 'Free'}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Tax estimate</span><span className="font-semibold">{formatMoney(tax)}</span></div>
          <div className="flex justify-between pt-2 text-base font-bold"><span>Total</span><span>{formatMoney(total)}</span></div>
        </div>
      </aside>
    </main>
  );
}
