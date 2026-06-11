import React from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, LogOut, ExternalLink, Tag } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import BrandLogo from "@/components/BrandLogo";

const navStyle = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-md transition-colors ${
    isActive
      ? "bg-red-50 text-[#E53935]"
      : "text-gray-700 hover:bg-gray-100"
  }`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const onLogout = () => { logout(); nav("/"); };

  return (
    <div data-testid="admin-layout" className="min-h-screen grid grid-cols-1 lg:grid-cols-[260px_1fr] bg-[#FAFAFA]">
      <aside className="border-r border-gray-200 bg-white lg:sticky lg:top-0 lg:h-screen flex flex-col">
        <div className="p-5 border-b border-gray-200">
          <Link to="/" className="flex items-center">
            <BrandLogo size="md" linked={false} />
          </Link>
          <div className="text-[10px] uppercase tracking-widest text-gray-400 mt-2 font-semibold">Admin Console</div>
        </div>
        <nav className="p-3 flex-1 space-y-1">
          <NavLink end to="/admin" className={navStyle} data-testid="admin-nav-dashboard">
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </NavLink>
          <NavLink to="/admin/products" className={navStyle} data-testid="admin-nav-products">
            <Package className="w-4 h-4" /> Products
          </NavLink>
          <NavLink to="/admin/orders" className={navStyle} data-testid="admin-nav-orders">
            <ShoppingBag className="w-4 h-4" /> Orders
          </NavLink>
          <NavLink to="/admin/coupons" className={navStyle} data-testid="admin-nav-coupons">
            <Tag className="w-4 h-4" /> Coupons
          </NavLink>
        </nav>

        <div className="border-t border-gray-200 p-4">
          <div className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Signed in as</div>
          <div className="text-sm font-medium text-gray-900 truncate mt-0.5">{user?.email}</div>
          <div className="flex gap-2 mt-3">
            <Link to="/" className="flex-1 inline-flex items-center justify-center gap-1 border border-gray-200 rounded-md py-2 text-xs font-medium text-gray-700 hover:border-[#E53935] hover:text-[#E53935]">
              <ExternalLink className="w-3 h-3" /> Store
            </Link>
            <button data-testid="admin-logout-button" onClick={onLogout} className="flex-1 inline-flex items-center justify-center gap-1 border border-gray-200 rounded-md py-2 text-xs font-medium text-gray-700 hover:border-[#E53935] hover:text-[#E53935]">
              <LogOut className="w-3 h-3" /> Logout
            </button>
          </div>
        </div>
      </aside>
      <main className="min-h-screen p-6 md:p-10 bg-[#FAFAFA]">
        <Outlet />
      </main>
    </div>
  );
}
