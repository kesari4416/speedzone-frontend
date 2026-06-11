import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) { setIds(new Set()); return; }
    setLoading(true);
    try {
      const { data } = await api.get("/wishlist/ids");
      setIds(new Set(data.ids));
    } catch (_) {
      setIds(new Set());
    } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const has = (productId) => ids.has(productId);

  const toggle = async (productId) => {
    if (!user) return { needsLogin: true };
    if (ids.has(productId)) {
      await api.delete(`/wishlist/${productId}`);
      setIds((prev) => { const n = new Set(prev); n.delete(productId); return n; });
      return { removed: true };
    } else {
      await api.post(`/wishlist`, { product_id: productId });
      setIds((prev) => new Set(prev).add(productId));
      return { added: true };
    }
  };

  return (
    <WishlistContext.Provider value={{ ids, has, toggle, refresh, loading }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
