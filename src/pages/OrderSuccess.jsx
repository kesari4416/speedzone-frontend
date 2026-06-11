import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Package } from "lucide-react";
import { api, formatINR } from "@/lib/api";

export default function OrderSuccess() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => { api.get(`/orders/${orderId}`).then(({ data }) => setOrder(data)).catch(() => {}); }, [orderId]);

  return (
    <div data-testid="order-success-page" className="bg-[#FAFAFA] min-h-screen flex items-start justify-center px-4 py-16">
      <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-xl shadow-sm p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-green-50 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="font-display text-3xl font-bold text-gray-900 mt-5">Order Confirmed!</h1>
        <p className="text-gray-500 mt-2">Thanks for your order. We're prepping your gear for dispatch.</p>

        {order && (
          <div className="mt-8 bg-gray-50 rounded-lg p-5 text-left">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200">
              <div className="text-xs text-gray-500">Order Number</div>
              <div data-testid="success-order-id" className="font-mono text-sm font-semibold text-gray-900">#{order.id.slice(0, 8).toUpperCase()}</div>
            </div>
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs text-gray-500">Total Paid</div>
              <div className="text-lg font-bold text-[#E53935]">{formatINR(order.total)}</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">Status</div>
              <span className="bg-blue-50 text-blue-700 text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded">{order.status}</span>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-3">
          <Link to="/orders" data-testid="success-view-orders" className="bg-[#E53935] text-white px-6 py-3 rounded-md font-semibold hover:bg-[#C62828] inline-flex items-center gap-2"><Package className="w-4 h-4" /> View Orders</Link>
          <Link to="/shop" className="border border-gray-200 text-gray-700 px-6 py-3 rounded-md font-semibold hover:border-gray-400">Keep Shopping</Link>
        </div>
      </div>
    </div>
  );
}
