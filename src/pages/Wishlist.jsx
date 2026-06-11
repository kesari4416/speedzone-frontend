import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { api, formatINR, getPricing } from "@/lib/api";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { resolveImg } from "@/components/ProductCard";

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toggle, refresh } = useWishlist();
  const { add } = useCart();

  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get("/wishlist"); setItems(data.items || []); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    await toggle(id);
    toast.success("Removed from wishlist");
    setItems((prev) => prev.filter((it) => it.product.id !== id));
    refresh();
  };

  const moveToCart = (product) => { add(product, 1); toast.success("Added to cart"); };

  return (
    <div data-testid="wishlist-page" className="bg-[#FAFAFA] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="text-xs text-gray-500 mb-4">Home / <span className="text-gray-900">Wishlist</span></nav>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Heart className="w-7 h-7 fill-[#E53935] text-[#E53935]" /> My Wishlist
        </h1>

        {loading ? (
          <div className="text-gray-500">Loading…</div>
        ) : items.length === 0 ? (
          <div data-testid="wishlist-empty" className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <p className="text-gray-500">Your wishlist is empty.</p>
            <Link to="/shop" className="inline-block mt-4 bg-[#E53935] text-white px-5 py-2.5 rounded-md font-semibold hover:bg-[#C62828]">Discover Gear</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {items.map(({ product: p }) => {
              const { price, mrp, offerPct } = getPricing(p);
              return (
                <div key={p.id} data-testid={`wishlist-item-${p.id}`} className="group bg-white border border-gray-100 rounded-lg overflow-hidden hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all">
                  <Link to={`/product/${p.id}`} className="block aspect-square bg-gray-50">
                    <img src={resolveImg(p.image_url)} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </Link>
                  <div className="p-4">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">{p.brand}</div>
                    <Link to={`/product/${p.id}`} className="block">
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-[#E53935] min-h-[2.5rem]">{p.name}</h3>
                    </Link>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-base font-bold text-[#E53935]">{formatINR(price)}</span>
                      {offerPct > 0 && <span className="text-xs text-gray-400 line-through">{formatINR(mrp)}</span>}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button data-testid={`wishlist-move-to-cart-${p.id}`} onClick={() => moveToCart(p)} className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E53935] text-white text-xs font-semibold py-2 rounded hover:bg-[#C62828]">
                        <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                      </button>
                      <button data-testid={`wishlist-remove-${p.id}`} onClick={() => remove(p.id)} className="border border-gray-200 rounded p-2 text-gray-500 hover:border-[#E53935] hover:text-[#E53935]">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
