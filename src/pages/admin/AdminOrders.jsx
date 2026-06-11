import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, MapPin, Receipt, Package } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError, formatINR } from "@/lib/api";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
const STATUS_COLORS = {
  pending: "bg-gray-100 text-gray-700",
  processing: "bg-blue-50 text-blue-700",
  shipped: "bg-yellow-50 text-yellow-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-[#E53935]",
};
const PAGE_SIZE = 20;

function OrderDetails({ order }) {
  const addr = order.shipping_address || {};
  const pay = order.payment || {};
  return (
    <div data-testid={`admin-order-details-${order.id}`} className="bg-gray-50 px-6 py-5 border-t border-gray-100">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">
            <Package className="w-3.5 h-3.5" /> Products ({order.items?.length || 0})
          </div>
          <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
            {(order.items || []).map((it, idx) => (
              <div key={idx} data-testid={`admin-order-item-${order.id}-${idx}`} className="flex items-center gap-4 p-3">
                {it.image_url ? (
                  <img src={it.image_url} alt={it.name} className="w-14 h-14 rounded-md object-cover border border-gray-200" />
                ) : (
                  <div className="w-14 h-14 rounded-md bg-gray-100 border border-gray-200" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{it.name}</div>
                  <div className="text-xs text-gray-500 font-mono mt-0.5">SKU: {it.product_id?.slice(0, 8).toUpperCase()}</div>
                  <div className="text-xs text-gray-600 mt-1">
                    {formatINR(it.price)} × <span className="font-semibold">{it.quantity}</span>
                  </div>
                </div>
                <div className="text-sm font-semibold text-gray-900 whitespace-nowrap">{formatINR(it.line_total)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping + Summary */}
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
              <MapPin className="w-3.5 h-3.5" /> Ship To
            </div>
            <div className="text-sm text-gray-900 font-medium">{addr.full_name || "—"}</div>
            <div className="text-xs text-gray-600 mt-1 leading-relaxed">
              {addr.address_line1}
              {addr.address_line2 ? <>, {addr.address_line2}</> : null}
              <br />
              {addr.city}{addr.state ? `, ${addr.state}` : ""} {addr.pincode}
              {addr.country ? <><br />{addr.country}</> : null}
            </div>
            {addr.phone && <div className="text-xs text-gray-700 mt-2">📞 {addr.phone}</div>}
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">
              <Receipt className="w-3.5 h-3.5" /> Summary
            </div>
            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between"><dt className="text-gray-500">Subtotal</dt><dd className="text-gray-900 font-medium">{formatINR(order.subtotal || 0)}</dd></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-700"><dt>Discount {order.coupon_code ? `(${order.coupon_code})` : ""}</dt><dd className="font-medium">− {formatINR(order.discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-gray-500">Shipping</dt><dd className="text-gray-900 font-medium">{order.shipping_fee ? formatINR(order.shipping_fee) : "FREE"}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Tax (GST 18%)</dt><dd className="text-gray-900 font-medium">{formatINR(order.tax || 0)}</dd></div>
              <div className="flex justify-between pt-2 mt-2 border-t border-gray-100 text-sm">
                <dt className="font-bold text-gray-900">Total</dt><dd className="font-bold text-[#E53935]">{formatINR(order.total || 0)}</dd>
              </div>
            </dl>
            <div className="mt-3 pt-3 border-t border-gray-100 text-[11px] text-gray-500 space-y-1 font-mono break-all">
              <div>RZP Order: {pay.razorpay_order_id || "—"}</div>
              {pay.razorpay_payment_id && <div>RZP Pay: {pay.razorpay_payment_id}</div>}
              <div className={pay.paid ? "text-green-700 font-semibold" : "text-gray-500"}>
                {pay.paid ? "✓ Payment received" : "Awaiting payment"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const load = async (p = page) => {
    setLoading(true);
    const { data } = await api.get("/admin/orders", { params: { page: p, page_size: PAGE_SIZE } });
    setOrders(data.items || []);
    setTotal(data.total || 0);
    setLoading(false);
  };

  useEffect(() => { load(page); }, [page]);

  const update = async (id, status) => {
    try {
      await api.put(`/admin/orders/${id}`, { status });
      toast.success(`Order ${status}`);
      setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
    } catch (e) { toast.error(formatApiError(e)); }
  };

  const toggle = (id) => setExpanded((cur) => (cur === id ? null : id));

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div data-testid="admin-orders-page">
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#E53935] mb-1">Fulfillment</div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Orders</h1>
          <div className="text-xs text-gray-500 mt-1">{total} total · page {page} of {totalPages}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
              <th className="p-3 w-8"></th>
              <th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Items</th>
              <th className="p-3">Paid</th><th className="p-3">Date</th>
              <th className="p-3 text-right">Total</th><th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" className="p-8 text-center text-gray-500">Loading…</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan="8" className="p-8 text-center text-gray-500">No orders yet.</td></tr>
            ) : orders.map((o) => {
              const isOpen = expanded === o.id;
              return (
                <React.Fragment key={o.id}>
                  <tr
                    data-testid={`admin-order-row-${o.id}`}
                    className={`border-t border-gray-100 cursor-pointer ${isOpen ? "bg-red-50/30" : "hover:bg-gray-50"}`}
                    onClick={() => toggle(o.id)}
                  >
                    <td className="p-3">
                      <button
                        data-testid={`admin-order-toggle-${o.id}`}
                        onClick={(e) => { e.stopPropagation(); toggle(o.id); }}
                        className="text-gray-400 hover:text-[#E53935]"
                        aria-label={isOpen ? "Collapse" : "Expand"}
                      >
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="p-3 font-mono text-xs text-gray-900">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="p-3 text-gray-700">{o.user_email}</td>
                    <td className="p-3 text-gray-700">{o.items?.length || 0} items</td>
                    <td className="p-3">{o.payment?.paid ? <span className="text-green-700 font-medium text-xs">YES</span> : <span className="text-gray-400 text-xs">NO</span>}</td>
                    <td className="p-3 text-gray-700">{new Date(o.created_at).toLocaleDateString()}</td>
                    <td className="p-3 text-right font-semibold text-gray-900">{formatINR(o.total)}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        data-testid={`admin-order-status-${o.id}`}
                        value={o.status}
                        onChange={(e) => update(o.id, e.target.value)}
                        className={`px-2 py-1 border border-gray-200 rounded-md text-xs font-medium focus:outline-none focus:border-[#E53935] ${STATUS_COLORS[o.status] || "bg-white"}`}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan="8" className="p-0">
                        <OrderDetails order={o} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div data-testid="admin-orders-pagination" className="flex items-center justify-center gap-2 mt-6">
          <button data-testid="admin-orders-page-prev" disabled={page <= 1} onClick={() => setPage(page - 1)} className="bg-white border border-gray-200 rounded-md p-2 hover:border-[#E53935] disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-medium px-3">{page} / {totalPages}</span>
          <button data-testid="admin-orders-page-next" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="bg-white border border-gray-200 rounded-md p-2 hover:border-[#E53935] disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
        </div>
      )}
    </div>
  );
}
