import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getPricing } from "@/lib/api";

const CartContext = createContext(null);
const STORAGE_KEY = "sc_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const add = (product, qty = 1) => {
    const { price, mrp, offerPct } = getPricing(product);
    setItems((prev) => {
      const idx = prev.findIndex((it) => it.id === product.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
        return copy;
      }
      return [...prev, {
        id: product.id, name: product.name, price,
        mrp, offer_percent: offerPct,
        image_url: product.image_url, quantity: qty,
      }];
    });
    setOpen(true);
  };

  const updateQty = (id, qty) => {
    setItems((prev) => prev.map((it) => it.id === id ? { ...it, quantity: Math.max(1, qty) } : it));
  };

  const remove = (id) => setItems((prev) => prev.filter((it) => it.id !== id));
  const clear = () => setItems([]);

  const subtotal = useMemo(() => items.reduce((s, it) => s + it.price * it.quantity, 0), [items]);
  const count = useMemo(() => items.reduce((s, it) => s + it.quantity, 0), [items]);

  return (
    <CartContext.Provider value={{ items, add, updateQty, remove, clear, subtotal, count, open, setOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
