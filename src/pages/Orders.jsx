import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { api, formatINR } from "@/lib/api";
import { resolveImg } from "@/components/ProductCard";

const STATUS_COLORS = {
  pending: "bg-gray-100 text-gray-700",
  processing: "bg-blue-50 text-blue-700",
  shipped: "bg-yellow-50 text-yellow-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-[#E53935]",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders").then(({ data }) => setOrders(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div data-testid="orders-page" className="bg-[#FAFAFA] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="text-xs text-gray-500 mb-4">Home / <span className="text-gray-900">My Orders</span></nav>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Package className="w-7 h-7 text-[#E53935]" /> My Orders
        </h1>

        {loading ? (
          <div className="text-gray-500">Loading…</div>
        ) : orders.length === 0 ? (
          <div data-testid="orders-empty" className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <p className="text-gray-500">You haven't placed any orders yet.</p>
            <Link to="/shop" className="inline-block mt-4 bg-[#E53935] text-white px-5 py-2.5 rounded-md font-semibold hover:bg-[#C62828]">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} data-testid={`order-row-${o.id}`} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <div><span className="text-gray-500">Order</span> <span className="font-mono font-semibold text-gray-900">#{o.id.slice(0, 8).toUpperCase()}</span></div>
                    <div><span className="text-gray-500">Placed</span> <span className="text-gray-900">{new Date(o.created_at).toLocaleDateString()}</span></div>
                    <div><span className="text-gray-500">Total</span> <span className="font-bold text-[#E53935]">{formatINR(o.total)}</span></div>
                  </div>
                  <span className={`px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider ${STATUS_COLORS[o.status] || "bg-gray-100 text-gray-700"}`}>{o.status}</span>
                </div>
                <div className="p-5 flex flex-wrap gap-3">
                  {o.items.map((it, i) => (
                    <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-md p-2 pr-3">
                      <img src={resolveImg(it.image_url)} alt="" className="w-12 h-12 object-cover rounded" />
                      <div>
                        <div className="text-xs font-medium text-gray-900 line-clamp-1 max-w-[200px]">{it.name}</div>
                        <div className="text-[11px] text-gray-500">Qty {it.quantity} · {formatINR(it.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
