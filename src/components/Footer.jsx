import React from "react";
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="bg-white inline-block rounded-md p-2 mb-3">
            <BrandLogo size="md" linked={false} />
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">India's trusted destination for premium bike & car accessories. Authentic products, fair prices, fast delivery.</p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="w-8 h-8 border border-gray-700 rounded-full flex items-center justify-center hover:border-[#E53935] hover:text-[#E53935]"><Instagram className="w-4 h-4" /></a>
            <a href="#" className="w-8 h-8 border border-gray-700 rounded-full flex items-center justify-center hover:border-[#E53935] hover:text-[#E53935]"><Facebook className="w-4 h-4" /></a>
            <a href="#" className="w-8 h-8 border border-gray-700 rounded-full flex items-center justify-center hover:border-[#E53935] hover:text-[#E53935]"><Twitter className="w-4 h-4" /></a>
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Shop</div>
          <ul className="space-y-2 text-sm">
            <li>Bike Accessories</li>
            <li>Car Accessories</li>
            <li>Body Covers</li>
            <li>Best Sellers</li>
            <li>New Arrivals</li>
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Help</div>
          <ul className="space-y-2 text-sm">
            <li>Shipping & Delivery</li>
            <li>Returns & Refunds</li>
            <li>Track Order</li>
            <li>FAQs</li>
            <li>Contact Us</li>
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-white mb-3">Contact</div>
          <ul className="space-y-2 text-sm text-gray-400">
            <li className="flex items-start gap-2"><Mail className="w-4 h-4 mt-0.5 shrink-0" /> care@speedzone.in</li>
            <li className="flex items-start gap-2"><Phone className="w-4 h-4 mt-0.5 shrink-0" /> +91 98765 43210</li>
            <li className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 shrink-0" /> Bengaluru, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 px-4 sm:px-6 lg:px-8 text-center text-xs text-gray-500">
        © 2026 Road Breakerz Speed Zone. Made in India. All rights reserved.
      </div>
    </footer>
  );
}
