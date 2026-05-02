import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem { productId: string; title: string; price: number; quantity: number; image?: string; }
interface CartState { items: CartItem[]; promoCode?: string; }
const initialState: CartState = { items: [] };

const slice = createSlice({
  name: 'cart', initialState,
  reducers: {
    addItem: (s, a: PayloadAction<CartItem>) => {
      const found = s.items.find(i => i.productId === a.payload.productId);
      if (found) found.quantity += a.payload.quantity;
      else s.items.push(a.payload);
    },
    removeItem: (s, a: PayloadAction<string>) => { s.items = s.items.filter(i => i.productId !== a.payload); },
    setQuantity: (s, a: PayloadAction<{ productId: string; quantity: number }>) => {
      const it = s.items.find(i => i.productId === a.payload.productId);
      if (it) it.quantity = a.payload.quantity;
    },
    clear: (s) => { s.items = []; s.promoCode = undefined; },
    hydrateCart: (_s, a: PayloadAction<CartState>) => a.payload,
    setPromo: (s, a: PayloadAction<string | undefined>) => { s.promoCode = a.payload; },
  },
});
export const { addItem, removeItem, setQuantity, clear, hydrateCart, setPromo } = slice.actions;
export default slice.reducer;
