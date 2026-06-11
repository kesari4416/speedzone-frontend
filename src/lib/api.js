import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem("sc_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export function formatApiError(err) {
  const d = err?.response?.data?.detail;
  if (!d) return err?.message || "Something went wrong.";
  if (typeof d === "string") return d;
  if (Array.isArray(d))
    return d.map((e) => (e?.msg ? e.msg : JSON.stringify(e))).join(" ");
  if (d?.msg) return d.msg;
  return String(d);
}

export function formatINR(n) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
}

// Returns { price, mrp, offerPct } where `price` is the effective (discounted) price.
// If product has no active offer, `mrp === price` and `offerPct === 0`.
export function getPricing(product) {
  const mrp = Number(product?.price) || 0;
  const pct = product?.offer_active && product?.offer_percent > 0 ? Number(product.offer_percent) : 0;
  const price = pct > 0 ? Math.round(mrp * (1 - pct / 100) * 100) / 100 : mrp;
  return { price, mrp, offerPct: pct };
}
