import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Truck, RotateCcw, HeadsetIcon, Shield, IndianRupee } from "lucide-react";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

const CATEGORY_TILES = [
  { name: "Helmets", to: "/shop?category=Helmet", img: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400&auto=format&fit=crop" },
  { name: "Tyres", to: "/shop?category=Tyre", img: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?q=80&w=400&auto=format&fit=crop" },
  { name: "Body Covers", to: "/shop?category=Cover", img: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=400&auto=format&fit=crop" },
  { name: "Lighting", to: "/shop?category=Lighting", img: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=400&auto=format&fit=crop" },
  { name: "Electronics", to: "/shop?category=Electronics", img: "https://images.unsplash.com/photo-1574169208507-84376144848b?q=80&w=400&auto=format&fit=crop" },
  { name: "Exhausts", to: "/shop?category=Exhaust", img: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=400&auto=format&fit=crop" },
  { name: "Interior", to: "/shop?category=Interior", img: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?q=80&w=400&auto=format&fit=crop" },
  { name: "Gear", to: "/shop?category=Gear", img: "https://images.unsplash.com/photo-1605659408010-69b80ee049ff?q=80&w=400&auto=format&fit=crop" },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [carProducts, setCarProducts] = useState([]);
  const [bikeProducts, setBikeProducts] = useState([]);

  useEffect(() => {
    api.get("/products", { params: { sort: "rating", page: 1, page_size: 8 } }).then(({ data }) => setProducts(data.items || []));
    api.get("/products", { params: { vehicle_type: "car", sort: "newest", page: 1, page_size: 4 } }).then(({ data }) => setCarProducts(data.items || []));
    api.get("/products", { params: { vehicle_type: "bike", sort: "newest", page: 1, page_size: 4 } }).then(({ data }) => setBikeProducts(data.items || []));
  }, []);

  return (
    <div data-testid="home-page" className="bg-[#FAFAFA]">
      {/* HERO */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Main hero banner */}
            <div className="lg:col-span-2 relative rounded-xl overflow-hidden bg-gradient-to-br from-gray-900 to-gray-700 min-h-[320px] md:min-h-[400px]">
              <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1600&auto=format&fit=crop" alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
              <div className="relative p-8 md:p-12 h-full flex flex-col justify-center max-w-md">
                <span className="inline-block bg-[#E53935] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-4">Festive Sale</span>
                <h1 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight tracking-tight">Premium Gear for Every Ride.</h1>
                <p className="text-gray-200 mt-3 text-sm md:text-base">Bike & car accessories from India's most trusted brands. Up to 40% off.</p>
                <Link data-testid="hero-shop-now" to="/shop" className="mt-6 inline-flex items-center gap-2 bg-white text-gray-900 hover:bg-[#E53935] hover:text-white font-semibold px-6 py-3 rounded-md transition-colors w-fit">
                  Shop Now <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            {/* Side banners */}
            <div className="grid grid-cols-1 gap-4">
              <Link data-testid="hero-card-bike" to="/shop?vehicle_type=bike" className="relative rounded-xl overflow-hidden bg-gray-900 min-h-[152px] md:min-h-[192px] group">
                <img src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=800&auto=format&fit=crop" alt="" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
                <div className="relative p-5 h-full flex flex-col justify-end">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#E53935]">Bike</span>
                  <div className="font-display font-bold text-white text-xl md:text-2xl">Two-Wheel Gear</div>
                </div>
              </Link>
              <Link data-testid="hero-card-car" to="/shop?vehicle_type=car" className="relative rounded-xl overflow-hidden bg-gray-900 min-h-[152px] md:min-h-[192px] group">
                <img src="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=800&auto=format&fit=crop" alt="" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
                <div className="relative p-5 h-full flex flex-col justify-end">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#E53935]">Car</span>
                  <div className="font-display font-bold text-white text-xl md:text-2xl">Four-Wheel Essentials</div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BADGES */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Truck, title: "Free Shipping", text: "On orders over ₹999" },
            { icon: RotateCcw, title: "Easy Returns", text: "7-day return policy" },
            { icon: Award, title: "Authentic Brands", text: "100% genuine products" },
            { icon: IndianRupee, title: "COD Available", text: "Pay on delivery" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#E53935]" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">{title}</div>
                <div className="text-xs text-gray-500">{text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Shop by Category</h2>
            <p className="text-sm text-gray-500 mt-1">Find the perfect accessories to upgrade your ride.</p>
          </div>
          <Link to="/shop" data-testid="cats-view-all" className="text-sm font-medium text-[#E53935] hover:text-[#C62828] hidden sm:inline-flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-4 md:gap-6">
          {CATEGORY_TILES.map((c) => (
            <Link key={c.name} to={c.to} data-testid={`category-tile-${c.name.toLowerCase()}`} className="flex flex-col items-center gap-2 group">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-transparent group-hover:border-[#E53935] transition-all duration-300 shadow-sm bg-white">
                <img src={c.img} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-gray-900 text-center group-hover:text-[#E53935]">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#E53935] mb-1">Best Sellers</div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-gray-900">Trending Now</h2>
            </div>
            <Link to="/shop?sort=rating" className="text-sm font-medium text-[#E53935] hover:text-[#C62828] hidden sm:inline-flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* CAR SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#E53935] mb-1">For your car</div>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-gray-900">New in Car Accessories</h2>
          </div>
          <Link to="/shop?vehicle_type=car" className="text-sm font-medium text-[#E53935] hover:text-[#C62828] hidden sm:inline-flex items-center gap-1">Shop all <ArrowRight className="w-3 h-3" /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {carProducts.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* BIKE SECTION */}
      <section className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#E53935] mb-1">For your bike</div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-gray-900">New in Bike Gear</h2>
            </div>
            <Link to="/shop?vehicle_type=bike" className="text-sm font-medium text-[#E53935] hover:text-[#C62828] hidden sm:inline-flex items-center gap-1">Shop all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {bikeProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* PROMO STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-xl bg-gradient-to-r from-[#E53935] to-[#C62828] p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2">Save Extra</div>
            <h3 className="font-display text-2xl md:text-3xl font-bold">Use code WELCOME10 — 10% off your first order</h3>
            <p className="opacity-90 mt-2 text-sm">Plus free shipping on orders above ₹999.</p>
          </div>
          <Link to="/shop" className="bg-white text-[#E53935] font-semibold px-6 py-3 rounded-md hover:bg-gray-100 shrink-0">Start Shopping</Link>
        </div>
      </section>
    </div>
  );
}
