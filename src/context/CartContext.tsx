import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { SamitechProduct } from '../data/productsData';

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  categoryLabel: string;
  image: string;
  studioWhiteBg?: boolean;
  pricingType: 'fixed' | 'quote';
  priceAmount: string;
  unitPriceXaf?: number;
  quantity: number;
  includeInstallation: boolean;
}

interface CartContextValue {
  items: CartItem[];
  isCartOpen: boolean;
  totalCount: number;
  fixedSubtotalXaf: number;
  quoteItemCount: number;
  installationCount: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    product: SamitechProduct,
    quantity?: number,
    includeInstallation?: boolean
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  toggleInstallation: (key: string) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'samitech_cart_v1';

function buildCartKey(productId: string, includeInstallation: boolean): string {
  return `${productId}__${includeInstallation ? 'install' : 'hardware'}`;
}

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback(
    (product: SamitechProduct, quantity = 1, includeInstallation = false) => {
      const safeQty = Math.max(1, Math.min(99, quantity));
      const key = buildCartKey(product.id, includeInstallation);

      setItems((prev) => {
        const existingIdx = prev.findIndex((item) => item.key === key);
        if (existingIdx >= 0) {
          return prev.map((item, idx) =>
            idx === existingIdx
              ? { ...item, quantity: Math.min(99, item.quantity + safeQty) }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            sku: product.sku,
            name: product.name,
            categoryLabel: product.categoryLabel,
            image: product.image,
            studioWhiteBg: product.studioWhiteBg,
            pricingType: product.pricingType,
            priceAmount: product.priceAmount,
            unitPriceXaf: product.unitPriceXaf,
            quantity: safeQty,
            includeInstallation,
          },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    const safeQty = Math.max(1, Math.min(99, quantity));
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: safeQty } : item))
    );
  }, []);

  const toggleInstallation = useCallback((key: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.key === key);
      if (!target) return prev;
      const nextInstall = !target.includeInstallation;
      const nextKey = buildCartKey(target.productId, nextInstall);
      const duplicate = prev.find((item) => item.key === nextKey);

      if (duplicate) {
        return prev
          .filter((item) => item.key !== key)
          .map((item) =>
            item.key === nextKey
              ? { ...item, quantity: Math.min(99, item.quantity + target.quantity) }
              : item
          );
      }

      return prev.map((item) =>
        item.key === key
          ? { ...item, key: nextKey, includeInstallation: nextInstall }
          : item
      );
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    let totalCount = 0;
    let fixedSubtotalXaf = 0;
    let quoteItemCount = 0;
    let installationCount = 0;

    for (const item of items) {
      totalCount += item.quantity;
      if (item.pricingType === 'fixed' && item.unitPriceXaf) {
        fixedSubtotalXaf += item.unitPriceXaf * item.quantity;
      } else {
        quoteItemCount += item.quantity;
      }
      if (item.includeInstallation) {
        installationCount += item.quantity;
      }
    }

    return {
      totalCount,
      fixedSubtotalXaf,
      quoteItemCount,
      installationCount,
    };
  }, [items]);

  const value: CartContextValue = {
    items,
    isCartOpen,
    totalCount: totals.totalCount,
    fixedSubtotalXaf: totals.fixedSubtotalXaf,
    quoteItemCount: totals.quoteItemCount,
    installationCount: totals.installationCount,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    toggleInstallation,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
