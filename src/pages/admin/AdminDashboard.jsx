import React, { useEffect, useState } from "react";
import { Package, Users, ShoppingBag, IndianRupee, ArrowUpRight, TrendingUp } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { api, formatINR } from "@/lib/api";

const STATUS_STYLES = {
  pending: "bg-gray-100 text-gray-700",
  processing: "bg-blue-50 text-blue-700",
  shipped: "bg-yellow-50 text-yellow-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-[#E53935]",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then(({ data }) => setStats(data)).catch(() => {});
  }, []);

  if (!stats) return <div data-testid="admin-dashboard-loading" className="text-gray-500">Loading…</div>;

  const cards = [
    { label: "Revenue", value: formatINR(stats.revenue), icon: IndianRupee, accent: true },
    { label: "Orders", value: stats.total_orders, icon: ShoppingBag },
    { label: "Products", value: stats.total_products, icon: Package },
    { label: "Customers", value: stats.total_users, icon: Users },
  ];

  return (
    <div data-testid="admin-dashboard-page">
      <div className="flex items-end justify-between mb-8">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#E53935] mb-1">Control Room</div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <div data-testid={`admin-stat-${label.toLowerCase()}`} key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</span>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${accent ? "bg-red-50" : "bg-gray-50"}`}>
                <Icon className={`w-4 h-4 ${accent ? "text-[#E53935]" : "text-gray-600"}`} />
              </div>
            </div>
            <div className={`mt-3 text-2xl font-bold ${accent ? "text-[#E53935]" : "text-gray-900"}`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Last 7 Days</div>
              <div className="font-display text-lg font-semibold text-gray-900 flex items-center gap-2">
                Revenue Trend <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#E53935]" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.revenue_by_day} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#F3F4F6" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6B7280" }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 6 }} />
                <Line type="monotone" dataKey="revenue" stroke="#E53935" strokeWidth={2.5} dot={{ fill: "#E53935", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Status</div>
          <div className="font-display text-lg font-semibold text-gray-900 mb-4">Order Breakdown</div>
          <div className="space-y-2">
            {Object.entries(stats.status_breakdown).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span className={`px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLES[k]}`}>{k}</span>
                <span className="text-lg font-bold text-gray-900">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Recent</div>
          <div className="font-display text-lg font-semibold text-gray-900">Latest Orders</div>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
              <th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Status</th><th className="p-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent_orders.map((o) => (
              <tr key={o.id} className="border-t border-gray-100">
                <td className="p-3 font-mono text-xs text-gray-900">#{o.id.slice(0, 8).toUpperCase()}</td>
                <td className="p-3 text-gray-700">{o.user_email}</td>
                <td className="p-3"><span className={`px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLES[o.status]}`}>{o.status}</span></td>
                <td className="p-3 text-right font-semibold text-gray-900">{formatINR(o.total)}</td>
              </tr>
            ))}
            {stats.recent_orders.length === 0 && (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
