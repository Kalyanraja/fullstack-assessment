// Author: Kalyan Raja Kadari
// Feature 22: Shopping Cart with localStorage persistence
// Manages a list of CartItems (sku, title, price, imageUrl, quantity).
// Provides addToCart, removeFromCart, updateQuantity, clearCart helpers and
// computed cartCount / cartTotal values. State is persisted in localStorage.

'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';

export interface CartItem {
  sku: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeFromCart: (sku: string) => void;
  updateQuantity: (sku: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  isInCart: (sku: string) => boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('cart');
      if (stored) setItems(JSON.parse(stored));
    } catch {
      // Ignore parse errors
    }
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(next));
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'quantity'>, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.sku === item.sku);
        let next: CartItem[];
        if (existing) {
          next = prev.map((i) =>
            i.sku === item.sku
              ? { ...i, quantity: i.quantity + quantity }
              : i
          );
        } else {
          next = [...prev, { ...item, quantity }];
        }
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const removeFromCart = useCallback(
    (sku: string) => {
      setItems((prev) => {
        const next = prev.filter((i) => i.sku !== sku);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const updateQuantity = useCallback(
    (sku: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(sku);
        return;
      }
      setItems((prev) => {
        const next = prev.map((i) =>
          i.sku === sku ? { ...i, quantity } : i
        );
        persist(next);
        return next;
      });
    },
    [persist, removeFromCart]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem('cart');
  }, []);

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const isInCart = useCallback(
    (sku: string) => items.some((i) => i.sku === sku),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
