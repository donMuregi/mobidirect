'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import { CartItem, Product, ProductVariation } from '@/lib/types';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  compareIds: string[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variation: ProductVariation, quantity?: number) => void;
  updateQuantity: (variationId: string, quantity: number) => void;
  removeFromCart: (variationId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  cartCount: number;
  cartSubtotal: number;
  showToast: (text: string, type?: 'success' | 'info' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_KEY = 'mobidirect_cart_v1';
const WISHLIST_KEY = 'mobidirect_wishlist_v1';
const COMPARE_KEY = 'mobidirect_compare_v1';

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage asynchronously on client mount to avoid SSR mismatch and cascading sync setState
  useEffect(() => {
    const timer = setTimeout(() => {
      setCart(safeReadStorage<CartItem[]>(CART_KEY, []));
      setWishlist(safeReadStorage<string[]>(WISHLIST_KEY, []));
      setCompareIds(safeReadStorage<string[]>(COMPARE_KEY, []));
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
    } catch {
      // ignore
    }
  }, [compareIds, hydrated]);

  const showToast = useCallback((text: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const addToCart = useCallback(
    (product: Product, variation: ProductVariation, quantity = 1) => {
      const unitPrice =
        product.isOnSale && variation.salePrice && variation.salePrice < variation.price
          ? variation.salePrice
          : variation.price;
      const originalPrice =
        product.isOnSale && variation.salePrice && variation.salePrice < variation.price
          ? variation.price
          : undefined;

      setCart((prev) => {
        const existing = prev.find((i) => i.variationId === variation.id);
        if (existing) {
          const nextQty = Math.min(variation.stock || 99, existing.quantity + quantity);
          return prev.map((i) =>
            i.variationId === variation.id ? { ...i, quantity: nextQty, unitPrice, originalPrice } : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            variationId: variation.id,
            sku: variation.sku,
            colorName: variation.colorName,
            colorHex: variation.colorHex,
            storage: variation.storage,
            ram: variation.ram,
            warranty: variation.warranty,
            image: variation.image,
            unitPrice,
            originalPrice,
            quantity,
            maxStock: variation.stock || 99,
          },
        ];
      });
      const labelParts = [
        variation.storage,
        variation.warranty ? `${variation.warranty} Warranty` : '',
        variation.colorName && variation.colorName !== 'Standard' ? variation.colorName : '',
      ].filter(Boolean);
      showToast(`Added ${product.name} (${labelParts.join(', ')}) to cart`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((variationId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.variationId !== variationId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.variationId === variationId ? { ...i, quantity: Math.min(i.maxStock, quantity) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((variationId: string) => {
    setCart((prev) => prev.filter((i) => i.variationId !== variationId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('Removed from compare list', 'info');
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 4) {
          showToast('You can compare up to 4 phones at once', 'error');
          return prev;
        }
        showToast('Added to compare list', 'info');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const contextValue = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      compareIds,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      toggleCompare,
      clearCompare,
      cartCount,
      cartSubtotal,
      showToast,
    }),
    [
      cart,
      wishlist,
      compareIds,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      toggleCompare,
      clearCompare,
      cartCount,
      cartSubtotal,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
      {/* Floating Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg transition-all ${
              toast.type === 'error'
                ? 'bg-red-600'
                : toast.type === 'info'
                ? 'bg-[#003B73]'
                : 'bg-[#111827] border-l-4 border-[#E84C0E]'
            }`}
          >
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
