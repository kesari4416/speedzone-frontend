import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Upload, ChevronLeft, ChevronRight, Tag } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError, formatINR } from "@/lib/api";

const EMPTY = {
  name: "", description: "", price: 0, brand: "", category: "",
  vehicle_type: "bike", image_url: "", stock: 0, rating: 4.5,
  offer_percent: 0, offer_active: false,
};
const PAGE_SIZE = 20;
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const resolveImg = (url) => (url?.startsWith("/api/") ? `${BACKEND_URL}${url}` : url);

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async (p = page) => {
    const { data } = await api.get("/products", { params: { page: p, page_size: PAGE_SIZE, sort: "newest" } });
    setProducts(data.items || []);
    setTotal(data.total || 0);
  };

  useEffect(() => { load(page); }, [page]);

  const save = async (form) => {
    setBusy(true);
    try {
      if (form.id) {
        const { id, ...payload } = form;
        await api.put(`/admin/products/${id}`, payload);
        toast.success("Product updated");
      } else {
        await api.post(`/admin/products`, form);
        toast.success("Product created");
      }
      setEditing(null);
      load();
    } catch (e) { toast.error(formatApiError(e)); }
    finally { setBusy(false); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try { await api.delete(`/admin/products/${id}`); toast.success("Deleted"); load(); }
    catch (e) { toast.error(formatApiError(e)); }
  };

  const toggleOffer = async (p) => {
    try {
      const { data } = await api.put(`/admin/products/${p.id}/toggle-offer`);
      setProducts((prev) => prev.map((x) => x.id === p.id ? { ...x, offer_active: data.offer_active } : x));
      toast.success(data.offer_active ? "Offer enabled" : "Offer disabled");
    } catch (e) { toast.error(formatApiError(e)); }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div data-testid="admin-products-page">
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#E53935] mb-1">Inventory</div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Products</h1>
          <div className="text-xs text-gray-500 mt-1">{total} total · page {page} of {totalPages}</div>
        </div>
        <button data-testid="admin-product-new" onClick={() => setEditing({ ...EMPTY })} className="inline-flex items-center gap-2 bg-[#E53935] text-white px-4 py-2.5 rounded-md text-sm font-semibold hover:bg-[#C62828]">
          <Plus className="w-4 h-4" /> New Product
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
              <th className="p-3">Image</th><th className="p-3">Name</th><th className="p-3">Type</th>
              <th className="p-3">Category</th><th className="p-3">Brand</th>
              <th className="p-3 text-right">Price</th><th className="p-3 text-right">Stock</th>
              <th className="p-3">Offer</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const pct = Number(p.offer_percent) || 0;
              const active = !!p.offer_active && pct > 0;
              const effective = active ? Math.round(p.price * (1 - pct / 100)) : p.price;
              return (
                <tr key={p.id} data-testid={`admin-product-row-${p.id}`} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="p-3"><img src={resolveImg(p.image_url)} alt="" className="w-12 h-12 object-cover rounded bg-gray-50" /></td>
                  <td className="p-3 max-w-xs truncate text-gray-900 font-medium">{p.name}</td>
                  <td className="p-3"><span className="px-2 py-0.5 bg-red-50 text-[#E53935] text-[10px] font-semibold uppercase tracking-wider rounded">{p.vehicle_type}</span></td>
                  <td className="p-3 text-gray-700">{p.category}</td>
                  <td className="p-3 text-gray-700">{p.brand}</td>
                  <td className="p-3 text-right">
                    {active ? (
                      <div>
                        <div className="font-semibold text-[#E53935]">{formatINR(effective)}</div>
                        <div className="text-[11px] text-gray-400 line-through">{formatINR(p.price)}</div>
                      </div>
                    ) : (
                      <div className="font-semibold text-gray-900">{formatINR(p.price)}</div>
                    )}
                  </td>
                  <td className="p-3 text-right text-gray-900">{p.stock}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span
                        data-testid={`admin-offer-badge-${p.id}`}
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded ${pct > 0 ? (active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500") : "bg-gray-50 text-gray-400"}`}
                      >
                        {pct > 0 ? `${pct}% OFF` : "None"}
                      </span>
                      <button
                        data-testid={`admin-offer-toggle-${p.id}`}
                        onClick={() => toggleOffer(p)}
                        disabled={pct <= 0}
                        title={pct <= 0 ? "Set an offer % in Edit first" : (active ? "Click to disable offer" : "Click to enable offer")}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${active ? "bg-green-500" : "bg-gray-300"} ${pct <= 0 ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
                        aria-label="Toggle offer"
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${active ? "translate-x-4" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <button data-testid={`admin-edit-${p.id}`} onClick={() => setEditing(p)} className="inline-flex p-2 text-gray-600 hover:text-[#E53935]"><Pencil className="w-4 h-4" /></button>
                    <button data-testid={`admin-delete-${p.id}`} onClick={() => del(p.id)} className="inline-flex p-2 text-gray-600 hover:text-[#E53935]"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && <tr><td colSpan="9" className="p-8 text-center text-gray-500">No products.</td></tr>}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div data-testid="admin-products-pagination" className="flex items-center justify-center gap-2 mt-6">
          <button data-testid="admin-products-page-prev" disabled={page <= 1} onClick={() => setPage(page - 1)} className="bg-white border border-gray-200 rounded-md p-2 hover:border-[#E53935] disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-medium px-3">{page} / {totalPages}</span>
          <button data-testid="admin-products-page-next" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="bg-white border border-gray-200 rounded-md p-2 hover:border-[#E53935] disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
        </div>
      )}

      {editing && <ProductFormModal initial={editing} busy={busy} onCancel={() => setEditing(null)} onSave={save} />}
    </div>
  );
}

function ProductFormModal({ initial, busy, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const isEdit = !!form.id;
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const uploadImage = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/admin/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      update("image_url", data.url);
      toast.success("Image uploaded");
    } catch (e) { toast.error(formatApiError(e)); }
    finally { setUploading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center overflow-y-auto p-4" onClick={onCancel}>
      <div data-testid="admin-product-modal" className="bg-white rounded-xl shadow-2xl max-w-2xl w-full my-10" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <div className="font-display text-lg font-semibold text-gray-900">{isEdit ? "Edit Product" : "New Product"}</div>
          <button onClick={onCancel} data-testid="admin-product-modal-close" className="p-1 text-gray-500 hover:text-[#E53935]"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Name" testid="admin-product-name" value={form.name} onChange={(v) => update("name", v)} className="md:col-span-2" />

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-gray-700">Image</label>
            <div className="mt-1 flex gap-3 items-start">
              {form.image_url && (
                <img src={resolveImg(form.image_url)} alt="" className="w-20 h-20 object-cover rounded border border-gray-200 bg-gray-50" />
              )}
              <div className="flex-1 space-y-2">
                <input data-testid="admin-product-image-url" value={form.image_url} onChange={(e) => update("image_url", e.target.value)} placeholder="https://… or /api/files/…" className="w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
                <label className="inline-flex items-center gap-2 border border-gray-200 rounded-md px-3 py-2 text-xs font-medium text-gray-700 cursor-pointer hover:border-[#E53935] hover:text-[#E53935]">
                  <Upload className="w-3 h-3" /> {uploading ? "Uploading…" : "Upload File"}
                  <input data-testid="admin-product-image-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => uploadImage(e.target.files?.[0])} />
                </label>
              </div>
            </div>
          </div>

          <Field label="Brand" testid="admin-product-brand" value={form.brand} onChange={(v) => update("brand", v)} />
          <Field label="Category" testid="admin-product-category" value={form.category} onChange={(v) => update("category", v)} />
          <div>
            <label className="text-xs font-medium text-gray-700">Vehicle Type</label>
            <select data-testid="admin-product-vehicle" value={form.vehicle_type} onChange={(e) => update("vehicle_type", e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935] bg-white">
              <option value="bike">bike</option><option value="car">car</option>
            </select>
          </div>
          <Field label="Price (₹)" type="number" testid="admin-product-price" value={form.price} onChange={(v) => update("price", parseFloat(v) || 0)} />
          <Field label="Stock" type="number" testid="admin-product-stock" value={form.stock} onChange={(v) => update("stock", parseInt(v) || 0)} />
          <Field label="Rating" type="number" step="0.1" testid="admin-product-rating" value={form.rating} onChange={(v) => update("rating", parseFloat(v) || 0)} />

          {/* Offer block */}
          <div className="md:col-span-2 mt-1 rounded-md border border-dashed border-gray-200 p-3 bg-red-50/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#E53935]" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#E53935]">Offer / Discount</div>
                  <div className="text-[11px] text-gray-500">When enabled, customers see the discounted price.</div>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="text-xs font-medium text-gray-700">{form.offer_active ? "Enabled" : "Disabled"}</span>
                <button
                  type="button"
                  data-testid="admin-product-offer-active"
                  onClick={() => update("offer_active", !form.offer_active)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${form.offer_active ? "bg-green-500" : "bg-gray-300"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.offer_active ? "translate-x-4" : "translate-x-0.5"}`} />
                </button>
              </label>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 items-end">
              <Field label="Offer %" type="number" step="1" testid="admin-product-offer-percent" value={form.offer_percent} onChange={(v) => update("offer_percent", Math.min(95, Math.max(0, parseFloat(v) || 0)))} />
              <div className="text-xs text-gray-700 pb-2">
                {form.offer_active && form.offer_percent > 0 ? (
                  <>Customer pays <span className="font-bold text-[#E53935]">{formatINR(Math.round((form.price || 0) * (1 - form.offer_percent / 100)))}</span> <span className="line-through text-gray-400">{formatINR(form.price || 0)}</span></>
                ) : (
                  <span className="text-gray-400">No active offer</span>
                )}
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-gray-700">Description</label>
            <textarea data-testid="admin-product-description" value={form.description} onChange={(e) => update("description", e.target.value)} rows={3} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 p-5 border-t border-gray-200 bg-gray-50">
          <button onClick={onCancel} className="border border-gray-200 px-4 py-2 rounded-md text-sm font-medium bg-white text-gray-700 hover:border-gray-400">Cancel</button>
          <button data-testid="admin-product-save" disabled={busy || uploading} onClick={() => onSave(form)} className="bg-[#E53935] text-white px-5 py-2 rounded-md text-sm font-semibold hover:bg-[#C62828] disabled:opacity-40">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, testid, type = "text", step, className = "" }) => (
  <div className={className}>
    <label className="text-xs font-medium text-gray-700">{label}</label>
    <input data-testid={testid} type={type} step={step} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
  </div>
);
