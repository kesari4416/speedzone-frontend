import React, { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Tag, X, CheckCircle, ShieldCheck, Lock } from "lucide-react";
import { api, formatApiError, formatINR } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { resolveImg } from "@/components/ProductCard";

export default function Checkout() {
  const { items, subtotal: itemsSubtotal, clear } = useCart();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ full_name: "", phone: "", address_line: "", city: "", state: "", pincode: "" });
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponErr, setCouponErr] = useState("");
  const [validating, setValidating] = useState(false);

  const discount = coupon?.discount || 0;
  const afterDiscount = Math.max(0, itemsSubtotal - discount);
  const shipping = afterDiscount >= 999 ? 0 : (afterDiscount > 0 ? 49 : 0);
  const tax = useMemo(() => Math.round(afterDiscount * 0.18 * 100) / 100, [afterDiscount]);
  const total = Math.round((afterDiscount + shipping + tax) * 100) / 100;

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const applyCoupon = async () => {
    setCouponErr("");
    if (!couponCode.trim()) return;
    setValidating(true);
    try {
      const { data } = await api.post("/coupons/validate", { code: couponCode.trim(), subtotal: itemsSubtotal });
      setCoupon(data);
      toast.success(`Coupon ${data.code} applied`);
    } catch (e) {
      setCoupon(null);
      setCouponErr(formatApiError(e));
    } finally { setValidating(false); }
  };

  const removeCoupon = () => { setCoupon(null); setCouponCode(""); setCouponErr(""); };

  const simulateRazorpay = async (orderResp, fail = false) => {
    if (fail) return { payment_id: "", signature: "" };
    await new Promise((r) => setTimeout(r, 1200));
    const { data } = await api.post("/payments/mock-signature", { razorpay_order_id: orderResp.razorpay_order_id });
    return { payment_id: data.razorpay_payment_id, signature: data.razorpay_signature };
  };

  const placeOrder = async (simulateFailure = false) => {
    setErr("");
    if (items.length === 0) { setErr("Cart is empty"); return; }
    for (const k of ["full_name", "phone", "address_line", "city", "state", "pincode"]) {
      if (!form[k]) { setErr("Please fill all shipping fields"); return; }
    }
    setBusy(true);
    try {
      const { data: orderResp } = await api.post("/payments/create-order", {
        items: items.map((it) => ({ product_id: it.id, quantity: it.quantity })),
        shipping: form,
        coupon_code: coupon?.code || null,
      });

      toast.message("Razorpay (mock) opening…", { description: "Simulating secure HMAC-SHA256 checkout" });
      const rp = await simulateRazorpay(orderResp, simulateFailure);

      const { data: verifyResp } = await api.post("/payments/verify", {
        order_id: orderResp.order_id,
        razorpay_order_id: orderResp.razorpay_order_id,
        razorpay_payment_id: rp.payment_id,
        razorpay_signature: rp.signature,
        simulate_failure: simulateFailure,
      });

      if (verifyResp.success) {
        toast.success("Payment successful");
        clear();
        nav(`/order/success/${orderResp.order_id}`);
      } else {
        setErr(verifyResp.message || "Payment failed");
      }
    } catch (e) { setErr(formatApiError(e)); }
    finally { setBusy(false); }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <Link to="/shop" className="inline-block mt-6 bg-[#E53935] text-white px-6 py-3 rounded-md font-semibold hover:bg-[#C62828]">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div data-testid="checkout-page" className="bg-[#FAFAFA] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="text-xs text-gray-500 mb-4">Home / <Link to="/shop" className="hover:text-[#E53935]">Shop</Link> / <span className="text-gray-900">Checkout</span></nav>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-6">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8">
            <h2 className="font-display text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
            {err && <div data-testid="checkout-error" className="bg-red-50 border border-red-200 text-[#E53935] text-sm rounded-md p-3 mb-4">{err}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Full Name" testid="checkout-full-name" value={form.full_name} onChange={(v) => update("full_name", v)} />
              <Field label="Phone Number" testid="checkout-phone" value={form.phone} onChange={(v) => update("phone", v)} />
              <div className="md:col-span-2">
                <Field label="Address" testid="checkout-address-line" value={form.address_line} onChange={(v) => update("address_line", v)} />
              </div>
              <Field label="City" testid="checkout-city" value={form.city} onChange={(v) => update("city", v)} />
              <Field label="State" testid="checkout-state" value={form.state} onChange={(v) => update("state", v)} />
              <Field label="Pincode" testid="checkout-pincode" value={form.pincode} onChange={(v) => update("pincode", v)} />
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <h2 className="font-display text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Lock className="w-4 h-4" /> Payment · Razorpay
                <span className="text-xs font-normal text-gray-500">(Mock · HMAC-SHA256)</span>
              </h2>
              <p className="text-sm text-gray-500">Pay securely. Use the Simulate Failure button to test the error flow.</p>
            </div>
          </div>

          <aside className="bg-white rounded-xl border border-gray-200 p-6 h-fit lg:sticky lg:top-32">
            <h2 className="font-display text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3 max-h-56 overflow-y-auto">
              {items.map((it) => (
                <div key={it.id} data-testid={`co-item-${it.id}`} className="flex items-center gap-3">
                  <img src={resolveImg(it.image_url)} alt="" className="w-14 h-14 object-cover rounded bg-gray-50" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-900 line-clamp-1 font-medium">{it.name}</div>
                    <div className="text-xs text-gray-500">Qty {it.quantity} · {formatINR(it.price)}</div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">{formatINR(it.price * it.quantity)}</div>
                </div>
              ))}
            </div>

            {/* COUPON */}
            <div className="border-t border-gray-200 mt-4 pt-4">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-600 flex items-center gap-1 mb-2"><Tag className="w-3 h-3" /> Coupon Code</label>
              {coupon ? (
                <div data-testid="coupon-applied" className="flex items-center justify-between bg-green-50 border border-green-200 rounded-md p-3 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <div>
                      <div className="font-semibold text-green-700">{coupon.code}</div>
                      <div className="text-xs text-gray-600">−{formatINR(coupon.discount)} applied</div>
                    </div>
                  </div>
                  <button data-testid="coupon-remove" onClick={removeCoupon} className="p-1 text-gray-500 hover:text-[#E53935]"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input data-testid="coupon-input" value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Enter code" className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#E53935]" />
                    <button data-testid="coupon-apply" disabled={validating || !couponCode.trim()} onClick={applyCoupon} className="bg-gray-900 text-white px-4 rounded-md text-sm font-semibold hover:bg-gray-800 disabled:opacity-40">
                      {validating ? "…" : "Apply"}
                    </button>
                  </div>
                  {couponErr && <div data-testid="coupon-error" className="text-[#E53935] text-xs mt-2">{couponErr}</div>}
                  <div className="text-xs text-gray-500 mt-2">Try <span className="font-mono font-semibold">WELCOME10</span> or <span className="font-mono font-semibold">RIDE500</span></div>
                </>
              )}
            </div>

            <div className="border-t border-gray-200 mt-4 pt-4 space-y-2 text-sm">
              <Row label="Subtotal" value={formatINR(itemsSubtotal)} testid="co-subtotal" />
              {discount > 0 && <Row label="Discount" value={`− ${formatINR(discount)}`} testid="co-discount" accent />}
              <Row label="Shipping" value={shipping === 0 ? <span className="text-green-700 font-semibold">FREE</span> : formatINR(shipping)} />
              <Row label="Tax (18%)" value={formatINR(tax)} />
              <div className="border-t border-gray-200 mt-3 pt-3 flex items-baseline justify-between">
                <span className="font-semibold text-gray-900">Total</span>
                <span data-testid="co-total" className="text-xl font-bold text-[#E53935]">{formatINR(total)}</span>
              </div>
            </div>

            <button
              data-testid="checkout-pay-button"
              disabled={busy}
              onClick={() => placeOrder(false)}
              className="mt-5 w-full bg-[#E53935] text-white py-3 rounded-md font-semibold hover:bg-[#C62828] disabled:opacity-40"
            >
              {busy ? "Processing…" : `Pay ${formatINR(total)}`}
            </button>
            <button
              data-testid="checkout-simulate-fail-button"
              disabled={busy}
              onClick={() => placeOrder(true)}
              className="mt-2 w-full border border-gray-200 text-gray-600 py-2.5 rounded-md text-sm hover:border-[#E53935] hover:text-[#E53935] disabled:opacity-40"
            >
              Simulate Failure
            </button>
            <div className="mt-4 text-xs text-gray-500 flex items-center gap-1 justify-center"><ShieldCheck className="w-3 h-3" /> 100% secure payment</div>
          </aside>
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, testid }) => (
  <label className="block">
    <span className="text-xs font-medium text-gray-700">{label}</span>
    <input data-testid={testid} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
  </label>
);

const Row = ({ label, value, testid, accent }) => (
  <div className="flex items-center justify-between">
    <span className="text-gray-600">{label}</span>
    <span data-testid={testid} className={accent ? "text-green-700 font-semibold" : "text-gray-900 font-medium"}>{value}</span>
  </div>
);
