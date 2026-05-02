'use client';
import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store, type RootState } from '@/store';
import { queryClient } from '@/lib/queryClient';
import { api, setAccessToken } from '@/lib/api';
import { hydrateCart } from '@/store/cartSlice';
import { setCredentials, logout } from '@/store/authSlice';

const CART_STORAGE_KEY = 'marketlane-cart';

function AppBootstrap({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    try {
      let guestId = window.localStorage.getItem('guestId');
      if (!guestId) {
        guestId = crypto.randomUUID();
        window.localStorage.setItem('guestId', guestId);
      }
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) store.dispatch(hydrateCart(JSON.parse(savedCart)));
    } catch {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }

    const unsubscribe = store.subscribe(() => {
      const { cart } = store.getState() as RootState;
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    });

    const restoreSession = async () => {
      try {
        const refreshed = await api.post('/auth/refresh');
        setAccessToken(refreshed.data.accessToken);
        const profile = await api.get('/auth/me');
        store.dispatch(setCredentials({ user: profile.data.user, accessToken: refreshed.data.accessToken }));
      } catch {
        setAccessToken(null);
        store.dispatch(logout());
      }
    };

    restoreSession();
    return unsubscribe;
  }, []);

  return children;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppBootstrap>{children}</AppBootstrap>
      </QueryClientProvider>
    </Provider>
  );
}
