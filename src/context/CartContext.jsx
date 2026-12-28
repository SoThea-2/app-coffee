import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const CartContext = createContext(null);
const CART_KEY = 'bb_cart_items';
const DISCOUNT_KEY = 'bb_cart_discount';

const round = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedDiscount, setAppliedDiscount] = useState(() => {
    try {
      const saved = localStorage.getItem(DISCOUNT_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (appliedDiscount) {
      localStorage.setItem(DISCOUNT_KEY, JSON.stringify(appliedDiscount));
    } else {
      localStorage.removeItem(DISCOUNT_KEY);
    }
  }, [appliedDiscount]);

  const addItem = useCallback((product, options = {}) => {
    const size = options.size || 'Medium';
    const sugarLevel = product.supportsSugar === false ? 'N/A' : options.sugarLevel || '100%';
    const iceLevel = product.supportsIce === false ? 'N/A' : options.iceLevel || 'Normal';
    const quantity = Math.max(1, Number(options.quantity) || 1);

    const sizeObj = (product.sizes || []).find((s) => s.name === size);
    const unitPrice = round(Number(product.price) + Number(sizeObj?.priceOffset || 0));
    const cartKey = `${product._id}__${size}__${sugarLevel}__${iceLevel}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.cartKey === cartKey);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product._id,
          name: product.name,
          image: product.image,
          categoryName: product.category?.name || '',
          size,
          sugarLevel,
          iceLevel,
          unitPrice,
          quantity,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((cartKey, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((cartKey) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedDiscount(null);
  }, []);

  const subtotal = useMemo(
    () => round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)),
    [items]
  );

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const discountAmount = useMemo(() => {
    if (!appliedDiscount || subtotal <= 0) return 0;
    if (subtotal < (appliedDiscount.minOrderAmount || 0)) return 0;
    let amount =
      appliedDiscount.type === 'percentage'
        ? (subtotal * appliedDiscount.value) / 100
        : appliedDiscount.value;
    if (
      appliedDiscount.type === 'percentage' &&
      appliedDiscount.maxDiscountAmount !== null &&
      appliedDiscount.maxDiscountAmount !== undefined
    ) {
      amount = Math.min(amount, appliedDiscount.maxDiscountAmount);
    }
    return round(Math.min(amount, subtotal));
  }, [appliedDiscount, subtotal]);

  const total = useMemo(() => round(Math.max(0, subtotal - discountAmount)), [subtotal, discountAmount]);

  const applyPromoCode = useCallback(
    async (code) => {
      const { data } = await api.post('/discounts/validate', {
        code: code.trim().toUpperCase(),
        subtotal,
      });
      setAppliedDiscount(data.discount);
      return data;
    },
    [subtotal]
  );

  const removePromoCode = useCallback(() => {
    setAppliedDiscount(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discountAmount,
        total,
        appliedDiscount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyPromoCode,
        removePromoCode,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
