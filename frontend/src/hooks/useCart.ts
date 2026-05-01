import { useMemo } from 'react';
import { useAppDispatch } from './useAppDispatch';
import { useAppSelector } from './useAppSelector';
import { addItem, clear, removeItem, setQuantity, setPromo, type CartItem } from '@/store/cartSlice';

export function useCart() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart);

  const itemCount = useMemo(
    () => cart.items.reduce((total, item) => total + item.quantity, 0),
    [cart.items],
  );

  const subtotal = useMemo(
    () => cart.items.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart.items],
  );

  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5;
  const tax = +(subtotal * 0.1).toFixed(2);
  const total = subtotal + shipping + tax;

  return {
    ...cart,
    itemCount,
    subtotal,
    shipping,
    tax,
    total,
    addItem: (item: CartItem) => dispatch(addItem(item)),
    clearCart: () => dispatch(clear()),
    removeItem: (productId: string) => dispatch(removeItem(productId)),
    setItemQuantity: (productId: string, quantity: number) => dispatch(setQuantity({ productId, quantity })),
    setPromoCode: (promoCode?: string) => dispatch(setPromo(promoCode)),
  };
}
