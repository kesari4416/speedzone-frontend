import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Star, Eye, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { formatINR, getPricing } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const resolveImg = (url) => (url?.startsWith("/api/") ? `${BACKEND_URL}${url}` : url);

export default function ProductCard({ product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();
  const displayRating = product.avg_rating ?? product.rating ?? 0;
  const liked = has(product.id);
  const { price, mrp, offerPct } = getPricing(product);

  const onHeart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.message("Sign in to use wishlist"); navigate("/login"); return; }
    const r = await toggle(product.id);
    if (r.added) toast.success("Saved to wishlist");
    else if (r.removed) toast("Removed from wishlist");
  };

  const quickAdd = (e) => { e.preventDefault(); add(product, 1); };

  return (
    <div data-testid={`product-card-${product.id}`} className="group relative bg-white rounded-lg border border-gray-100 hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Discount badge */}
      {offerPct > 0 && (
        <span className="absolute top-3 left-3 z-10 bg-[#E53935] text-white text-[10px] font-bold px-2 py-1 rounded">
          {offerPct}% OFF
        </span>
      )}
      {/* Wishlist */}
      <button
        data-testid={`wishlist-toggle-${product.id}`}
        onClick={onHeart}
        className="absolute top-3 right-3 z-10 w-9 h-9 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:border-[#E53935] hover:text-[#E53935] transition-colors shadow-sm"
        aria-label="Toggle wishlist"
      >
        <Heart className={`w-4 h-4 ${liked ? "fill-[#E53935] text-[#E53935]" : "text-gray-500"}`} />
      </button>

      <Link to={`/product/${product.id}`} className="block">
        <div className="aspect-square overflow-hidden bg-gray-50 relative">
          <img
            src={resolveImg(product.image_url)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Quick view + Add to cart overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <button
              data-testid={`quick-add-${product.id}`}
              onClick={quickAdd}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E53935] text-white text-xs font-semibold py-2.5 rounded-md hover:bg-[#C62828] shadow-md"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
            </button>
            <span className="bg-white border border-gray-200 rounded-md p-2.5 text-gray-700 shadow-md" aria-label="Quick view">
              <Eye className="w-4 h-4" />
            </span>
          </div>
        </div>
      </Link>

      <div className="p-4">
        <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">{product.brand}</div>
        <Link to={`/product/${product.id}`} className="block">
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug group-hover:text-[#E53935] transition-colors min-h-[2.5rem]">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-1 mt-2">
          <div className="flex items-center gap-0.5">
            {[1,2,3,4,5].map((i) => (
              <Star key={i} className={`w-3 h-3 ${i <= Math.round(displayRating) ? "fill-[#F59E0B] text-[#F59E0B]" : "text-gray-300"}`} />
            ))}
          </div>
          <span className="text-[11px] text-gray-500">
            {Number(displayRating).toFixed(1)}{product.review_count > 0 ? ` (${product.review_count})` : ""}
          </span>
        </div>
        <div className="flex items-baseline gap-2 mt-3">
          <span data-testid={`product-price-${product.id}`} className="text-lg font-bold text-[#E53935]">{formatINR(price)}</span>
          {offerPct > 0 && <span className="text-xs text-gray-400 line-through">{formatINR(mrp)}</span>}
        </div>
      </div>
    </div>
  );
}
