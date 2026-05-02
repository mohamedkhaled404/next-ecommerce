'use client';

import Link from 'next/link';
import { useAuth, useCart } from '@/hooks';

export function Header() {
  const { itemCount } = useCart();
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-bold tracking-tight text-slate-950">
          MarketLane
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link className="hover:text-slate-950" href="/products">Products</Link>
          <Link className="hover:text-slate-950" href="/seller">Seller</Link>
          <Link className="hover:text-slate-950" href="/admin">Admin</Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/account/orders" className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                {user.name}
              </Link>
              <button onClick={signOut} className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                Sign out
              </button>
            </>
          ) : (
            <Link href="/login" className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
              Sign in
            </Link>
          )}
          <Link href="/cart" className="rounded-md bg-slate-950 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            Cart {itemCount ? `(${itemCount})` : ''}
          </Link>
        </div>
      </div>
    </header>
  );
}
