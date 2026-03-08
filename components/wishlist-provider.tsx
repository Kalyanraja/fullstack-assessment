// Author: Kalyan Raja Kadari
// Feature 15: Wishlist / Favorites with localStorage persistence
// Provides a React Context that manages a Set of product SKUs the user has
// "hearted". The set is persisted in localStorage so it survives page refreshes.
// Components can call toggleWishlist(sku) and check isInWishlist(sku) to render
// filled/outlined heart icons.

'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';

interface WishlistContextValue {
  wishlist: Set<string>;
  isInWishlist: (sku: string) => boolean;
  /** Toggles the SKU in the wishlist. Returns true if added, false if removed. */
  toggleWishlist: (sku: string) => boolean;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('wishlist');
      if (stored) {
        setWishlist(new Set(JSON.parse(stored)));
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  const persist = useCallback((next: Set<string>) => {
    localStorage.setItem('wishlist', JSON.stringify([...next]));
  }, []);

  const isInWishlist = useCallback(
    (sku: string) => wishlist.has(sku),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (sku: string): boolean => {
      const isCurrentlyIn = wishlist.has(sku);
      setWishlist((prev) => {
        const next = new Set(prev);
        if (isCurrentlyIn) {
          next.delete(sku);
        } else {
          next.add(sku);
        }
        persist(next);
        return next;
      });
      return !isCurrentlyIn; // true = added, false = removed
    },
    [wishlist, persist]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isInWishlist,
        toggleWishlist,
        wishlistCount: wishlist.size,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx)
    throw new Error('useWishlist must be used within a WishlistProvider');
  return ctx;
}
