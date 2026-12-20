import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartLine {
  id: string;
  name: string;
  price: number;
  variant: string;
  qty: number;
  meta?: string;
}

interface CartState {
  lines: CartLine[];
  open: boolean;
  pulse: number; // increments on every add → drives the bag bounce
  add: (l: Omit<CartLine, 'qty'>, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  setOpen: (o: boolean) => void;
}

export const FREE_SHIPPING = 999;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      pulse: 0,
      add: (l, qty = 1) =>
        set((s) => {
          const found = s.lines.find((x) => x.id === l.id);
          const lines = found ? s.lines.map((x) => (x.id === l.id ? { ...x, qty: x.qty + qty } : x)) : [...s.lines, { ...l, qty }];
          return { lines, pulse: s.pulse + 1 };
        }),
      setQty: (id, qty) => set((s) => ({ lines: qty <= 0 ? s.lines.filter((x) => x.id !== id) : s.lines.map((x) => (x.id === id ? { ...x, qty } : x)) })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((x) => x.id !== id) })),
      setOpen: (open) => set({ open }),
    }),
    { name: 'melt-cart', partialize: (s) => ({ lines: s.lines }) },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0);
export const cartTotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty * l.price, 0);
