import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingCart, User, Menu, X, Search, Heart, ShieldCheck, Shield, Phone, Truck } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import BrandLogo from "@/components/BrandLogo";

const TICKER = [
  "MADE IN INDIA",
  "LOVED BY 10L+ RIDERS",
  "PREMIUM QUALITY",
  "FREE SHIPPING OVER ₹999",
  "EASY 7-DAY RETURNS",
  "COD AVAILABLE",
];

const PromoTicker = () => (
  <div className="bg-gray-900 text-white text-xs py-2 overflow-hidden">
    <div className="marquee-track">
      {[...Array(2)].map((_, i) => (
        <div key={i} className="flex items-center gap-10 pr-10">
          {TICKER.concat(TICKER).map((t, j) => (
            <span key={`${i}-${j}`} className="flex items-center gap-2 tracking-wider font-medium">
              <span className="w-1 h-1 bg-[#E53935] rounded-full" /> {t}
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);

const navLinkStyle = ({ isActive }) =>
  `text-sm font-medium transition-colors ${isActive ? "text-[#E53935]" : "text-gray-700 hover:text-[#E53935]"}`;

export default function Navbar() {
  const { count, setOpen } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");

  const onSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(search.trim())}`);
    setSearch("");
  };

  const onLogout = () => { logout(); navigate("/"); };

  return (
    <header className="sticky top-0 z-40 bg-white">
      <PromoTicker />

      <div className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top row */}
          <div className="h-16 sm:h-20 flex items-center justify-between gap-4">
            <Link to="/" data-testid="brand-link" className="flex items-center shrink-0">
              <BrandLogo size="lg" linked={false} />
            </Link>

            <form onSubmit={onSearch} className="flex-1 max-w-xl hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  data-testid="navbar-search-input"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for helmets, tyres, covers…"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-md text-sm focus:outline-none focus:border-[#E53935] focus:bg-white"
                />
              </div>
            </form>

            <div className="flex items-center gap-1 sm:gap-3">
              {user && (
                <Link to="/wishlist" data-testid="navbar-wishlist" className="p-2 text-gray-700 hover:text-[#E53935] hidden sm:inline-block">
                  <Heart className="w-5 h-5" />
                </Link>
              )}
              {user ? (
                <div className="hidden md:flex items-center gap-2">
                  <Link to="/orders" data-testid="navbar-orders" className="text-sm font-medium text-gray-700 hover:text-[#E53935]">My Orders</Link>
                  <span className="text-gray-300">|</span>
                  <button data-testid="navbar-logout" onClick={onLogout} className="text-sm font-medium text-gray-700 hover:text-[#E53935]">Logout</button>
                </div>
              ) : (
                <Link data-testid="navbar-login" to="/login" className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-[#E53935]">
                  <User className="w-4 h-4" /> Sign In
                </Link>
              )}
              <button
                data-testid="cart-toggle-button"
                onClick={() => setOpen(true)}
                className="relative p-2 text-gray-700 hover:text-[#E53935]"
                aria-label="Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {count > 0 && (
                  <span data-testid="cart-count" className="absolute -top-0.5 -right-0.5 bg-[#E53935] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {count}
                  </span>
                )}
              </button>
              <button data-testid="mobile-menu-toggle" className="md:hidden p-2 text-gray-700" onClick={() => setMenu((m) => !m)}>
                {menu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Main nav row */}
          <nav className="hidden md:flex items-center gap-8 h-11 overflow-x-auto">
            <NavLink data-testid="nav-home" to="/" end className={navLinkStyle}>Home</NavLink>
            <NavLink data-testid="nav-shop-all" to="/shop" end className={navLinkStyle}>All Products</NavLink>
            <NavLink data-testid="nav-shop-bike" to="/shop?vehicle_type=bike" className={navLinkStyle}>Bike Accessories</NavLink>
            <NavLink data-testid="nav-shop-car" to="/shop?vehicle_type=car" className={navLinkStyle}>Car Accessories</NavLink>
            <NavLink data-testid="nav-shop-tyre" to="/shop?category=Tyre" className={navLinkStyle}>Tyres</NavLink>
            <NavLink data-testid="nav-shop-cover" to="/shop?category=Cover" className={navLinkStyle}>Body Covers</NavLink>
            <NavLink data-testid="nav-shop-lighting" to="/shop?category=Lighting" className={navLinkStyle}>Lighting</NavLink>
            {user?.role === "admin" && (
              <NavLink data-testid="nav-admin" to="/admin" className={navLinkStyle}>
                <span className="inline-flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> Admin</span>
              </NavLink>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile menu */}
      {menu && (
        <div data-testid="mobile-menu" className="md:hidden border-b border-gray-200 px-4 py-4 flex flex-col gap-3 bg-white">
          <form onSubmit={onSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} type="text" placeholder="Search…" className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-md text-sm focus:outline-none focus:border-[#E53935]" />
          </form>
          <NavLink onClick={() => setMenu(false)} to="/shop" end className="text-sm font-medium text-gray-700">All Products</NavLink>
          <NavLink onClick={() => setMenu(false)} to="/shop?vehicle_type=bike" className="text-sm font-medium text-gray-700">Bike Accessories</NavLink>
          <NavLink onClick={() => setMenu(false)} to="/shop?vehicle_type=car" className="text-sm font-medium text-gray-700">Car Accessories</NavLink>
          {user && <NavLink onClick={() => setMenu(false)} to="/wishlist" className="text-sm font-medium text-gray-700">Wishlist</NavLink>}
          {user && <NavLink onClick={() => setMenu(false)} to="/orders" className="text-sm font-medium text-gray-700">My Orders</NavLink>}
          {user?.role === "admin" && <NavLink onClick={() => setMenu(false)} to="/admin" className="text-sm font-medium text-gray-700">Admin</NavLink>}
          {user ? (
            <button onClick={() => { setMenu(false); onLogout(); }} className="text-left text-sm font-medium text-[#E53935]">Logout</button>
          ) : (
            <Link onClick={() => setMenu(false)} to="/login" className="text-sm font-medium text-gray-700">Sign In</Link>
          )}
        </div>
      )}

      {/* Trust strip */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] md:text-xs text-gray-600">
          <div className="flex items-center justify-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#E53935]" /> Authentic Brands</div>
          <div className="flex items-center justify-center gap-1.5"><Truck className="w-3.5 h-3.5 text-[#E53935]" /> Pan-India Shipping</div>
          <div className="flex items-center justify-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#E53935]" /> COD Available</div>
          <div className="flex items-center justify-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#E53935]" /> 7-Day Returns</div>
        </div>
      </div>
    </header>
  );
}
