import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingCart, Star, ChevronLeft, Shield, Truck, RotateCcw, Heart, BadgeCheck, Tag } from "lucide-react";
import { toast } from "sonner";
import { api, formatINR, getPricing } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { resolveImg } from "@/components/ProductCard";
import ProductReviews from "@/components/ProductReviews";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div data-testid="pdp-loading" className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-500">Loading…</div>;
  if (notFound || !product) return (
    <div data-testid="pdp-not-found" className="max-w-7xl mx-auto px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-bold text-gray-900">Product Not Found</h1>
      <Link to="/shop" className="inline-block mt-6 text-[#E53935] underline">Back to shop</Link>
    </div>
  );

  const displayRating = product.avg_rating ?? product.rating ?? 0;
  const reviewCount = product.review_count ?? 0;
  const { price, mrp, offerPct } = getPricing(product);
  const liked = has(product.id);
  const inStock = product.stock > 0;

  const onWishlist = async () => {
    if (!user) { toast.message("Sign in to use wishlist"); return; }
    const r = await toggle(product.id);
    if (r.added) toast.success("Saved to wishlist");
    else if (r.removed) toast("Removed from wishlist");
  };

  return (
    <div data-testid="pdp-page" className="bg-[#FAFAFA] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="text-xs text-gray-500 mb-4">
          <Link to="/" className="hover:text-[#E53935]">Home</Link> / <Link to="/shop" className="hover:text-[#E53935]">Shop</Link> / <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Gallery */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <img src={resolveImg(product.image_url)} alt={product.name} className="w-full aspect-square object-cover" />
          </div>

          {/* Info */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{product.brand}</div>
            <h1 data-testid="pdp-name" className="font-display text-2xl md:text-3xl font-bold text-gray-900 leading-tight">{product.name}</h1>

            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map((i) => (
                  <Star key={i} className={`w-4 h-4 ${i <= Math.round(displayRating) ? "fill-[#F59E0B] text-[#F59E0B]" : "text-gray-300"}`} />
                ))}
              </div>
              <span data-testid="pdp-rating" className="text-sm text-gray-700 font-medium">{Number(displayRating).toFixed(1)}</span>
              {reviewCount > 0 && (
                <a href="#reviews" data-testid="pdp-review-count" className="text-sm text-gray-500 hover:text-[#E53935]">· {reviewCount} review{reviewCount > 1 ? "s" : ""}</a>
              )}
            </div>

            <div className="flex items-baseline gap-3 mt-5">
              <span data-testid="pdp-price" className="text-3xl font-bold text-[#E53935]">{formatINR(price)}</span>
              {offerPct > 0 && <span className="text-base text-gray-400 line-through">{formatINR(mrp)}</span>}
              {offerPct > 0 && (
                <span className="bg-green-50 text-green-700 text-xs font-semibold px-2 py-1 rounded">
                  {offerPct}% OFF
                </span>
              )}
            </div>
            <div className="text-xs text-gray-500 mt-1">Inclusive of all taxes</div>

            <div className="mt-5 flex items-center gap-2 text-sm">
              <BadgeCheck className={`w-4 h-4 ${inStock ? "text-green-600" : "text-[#E53935]"}`} />
              <span className={inStock ? "text-green-700 font-medium" : "text-[#E53935] font-medium"}>
                {inStock ? `In stock · ${product.stock} units left` : "Out of stock"}
              </span>
            </div>

            <p className="text-gray-600 mt-5 leading-relaxed">{product.description}</p>

            {/* Specs */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              <SpecBox label="Brand" value={product.brand} />
              <SpecBox label="Category" value={product.category} />
              <SpecBox label="Fitment" value={product.vehicle_type === "car" ? "Car" : "Bike"} />
            </div>

            {/* Add to cart */}
            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center border border-gray-200 rounded-md bg-white">
                <button data-testid="pdp-qty-dec" onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2.5 text-gray-600 hover:text-[#E53935]">−</button>
                <span data-testid="pdp-qty" className="px-4 py-2.5 font-semibold min-w-[40px] text-center">{qty}</span>
                <button data-testid="pdp-qty-inc" onClick={() => setQty(qty + 1)} className="px-3 py-2.5 text-gray-600 hover:text-[#E53935]">+</button>
              </div>
              <button
                data-testid="pdp-add-to-cart"
                disabled={!inStock}
                onClick={() => { add(product, qty); }}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E53935] text-white py-3 px-6 rounded-md font-semibold hover:bg-[#C62828] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-4 h-4" /> Add to Cart
              </button>
              <button
                data-testid="pdp-wishlist"
                onClick={onWishlist}
                className="w-12 h-12 border border-gray-200 rounded-md flex items-center justify-center hover:border-[#E53935] hover:text-[#E53935] bg-white"
                aria-label="Save to wishlist"
              >
                <Heart className={`w-5 h-5 ${liked ? "fill-[#E53935] text-[#E53935]" : "text-gray-500"}`} />
              </button>
            </div>

            {/* Service strip */}
            <div className="mt-8 bg-white rounded-lg border border-gray-200 grid grid-cols-3 divide-x divide-gray-200">
              {[{ icon: Shield, label: "Authentic", text: "Brand-verified" }, { icon: Truck, label: "Fast Ship", text: "Free over ₹999" }, { icon: RotateCcw, label: "Easy Returns", text: "7-day window" }].map(({ icon: I, label, text }, i) => (
                <div key={i} className="p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                    <I className="w-4 h-4 text-[#E53935]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{label}</div>
                    <div className="text-xs text-gray-500">{text}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 rounded-lg p-4 flex items-center gap-3">
              <Tag className="w-5 h-5 text-[#E53935] shrink-0" />
              <div className="text-sm text-gray-700">
                <span className="font-semibold text-[#E53935]">WELCOME10</span> — Get 10% off your first order. Apply at checkout.
              </div>
            </div>
          </div>
        </div>

        <div id="reviews"><ProductReviews productId={product.id} /></div>
      </div>
    </div>
  );
}

const SpecBox = ({ label, value }) => (
  <div className="bg-white border border-gray-200 rounded-md p-3">
    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{label}</div>
    <div className="text-sm font-medium text-gray-900 mt-1 capitalize">{value}</div>
  </div>
);
