import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Power } from "lucide-react";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";

const EMPTY = { code: "", type: "percent", value: 10, min_subtotal: 0, max_uses: 0, expires_at: "", active: true };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await api.get("/admin/coupons");
    setCoupons(data);
  };
  useEffect(() => { load(); }, []);

  const save = async (form) => {
    setBusy(true);
    try {
      const payload = { ...form };
      if (!payload.expires_at) payload.expires_at = null;
      payload.value = parseFloat(payload.value);
      payload.min_subtotal = parseFloat(payload.min_subtotal) || 0;
      payload.max_uses = parseInt(payload.max_uses) || 0;
      if (form.id) {
        const { id, used_count, created_at, ...rest } = payload;
        await api.put(`/admin/coupons/${id}`, rest);
        toast.success("Coupon updated");
      } else {
        await api.post(`/admin/coupons`, payload);
        toast.success("Coupon created");
      }
      setEditing(null);
      load();
    } catch (e) { toast.error(formatApiError(e)); }
    finally { setBusy(false); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    try { await api.delete(`/admin/coupons/${id}`); toast.success("Deleted"); load(); }
    catch (e) { toast.error(formatApiError(e)); }
  };

  const toggleActive = async (c) => {
    try { await api.put(`/admin/coupons/${c.id}`, { active: !c.active }); load(); }
    catch (e) { toast.error(formatApiError(e)); }
  };

  return (
    <div data-testid="admin-coupons-page">
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-[#E53935] mb-1">Promotions</div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900">Coupons</h1>
        </div>
        <button data-testid="admin-coupon-new" onClick={() => setEditing({ ...EMPTY })} className="inline-flex items-center gap-2 bg-[#E53935] text-white px-4 py-2.5 rounded-md text-sm font-semibold hover:bg-[#C62828]">
          <Plus className="w-4 h-4" /> New Coupon
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
              <th className="p-3">Code</th><th className="p-3">Type</th><th className="p-3 text-right">Value</th>
              <th className="p-3 text-right">Min ₹</th><th className="p-3 text-right">Uses</th>
              <th className="p-3">Active</th><th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} data-testid={`admin-coupon-row-${c.id}`} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="p-3"><span className="font-mono font-bold text-[#E53935] bg-red-50 px-2 py-1 rounded">{c.code}</span></td>
                <td className="p-3 text-gray-700 uppercase text-xs">{c.type}</td>
                <td className="p-3 text-right font-semibold text-gray-900">{c.type === "percent" ? `${c.value}%` : `₹${c.value}`}</td>
                <td className="p-3 text-right text-gray-700">{c.min_subtotal || "—"}</td>
                <td className="p-3 text-right text-gray-700">{c.used_count}/{c.max_uses || "∞"}</td>
                <td className="p-3">
                  <button data-testid={`admin-coupon-toggle-${c.id}`} onClick={() => toggleActive(c)} className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold uppercase tracking-wider ${c.active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    <Power className="w-3 h-3" /> {c.active ? "ON" : "OFF"}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button data-testid={`admin-coupon-edit-${c.id}`} onClick={() => setEditing(c)} className="p-2 text-gray-600 hover:text-[#E53935]"><Pencil className="w-4 h-4" /></button>
                  <button data-testid={`admin-coupon-delete-${c.id}`} onClick={() => del(c.id)} className="p-2 text-gray-600 hover:text-[#E53935]"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && <tr><td colSpan="7" className="p-8 text-center text-gray-500">No coupons.</td></tr>}
          </tbody>
        </table>
      </div>

      {editing && <CouponFormModal initial={editing} busy={busy} onCancel={() => setEditing(null)} onSave={save} />}
    </div>
  );
}

function CouponFormModal({ initial, busy, onCancel, onSave }) {
  const [form, setForm] = useState({ ...initial, expires_at: initial.expires_at || "" });
  const isEdit = !!form.id;
  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center overflow-y-auto p-4" onClick={onCancel}>
      <div data-testid="admin-coupon-modal" className="bg-white rounded-xl shadow-2xl max-w-xl w-full my-10" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <div className="font-display text-lg font-semibold text-gray-900">{isEdit ? "Edit Coupon" : "New Coupon"}</div>
          <button onClick={onCancel} className="p-1 text-gray-500 hover:text-[#E53935]"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Code" testid="admin-coupon-code" value={form.code} onChange={(v) => update("code", v.toUpperCase())} />
          <div>
            <label className="text-xs font-medium text-gray-700">Type</label>
            <select data-testid="admin-coupon-type" value={form.type} onChange={(e) => update("type", e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935] bg-white">
              <option value="percent">Percent</option><option value="flat">Flat ₹</option>
            </select>
          </div>
          <Field label={form.type === "percent" ? "Value (%)" : "Value (₹)"} type="number" testid="admin-coupon-value" value={form.value} onChange={(v) => update("value", v)} />
          <Field label="Min Subtotal (₹)" type="number" testid="admin-coupon-min" value={form.min_subtotal} onChange={(v) => update("min_subtotal", v)} />
          <Field label="Max Uses (0 = unlimited)" type="number" testid="admin-coupon-max" value={form.max_uses} onChange={(v) => update("max_uses", v)} />
          <Field label="Expires (YYYY-MM-DD)" testid="admin-coupon-expires" value={form.expires_at} onChange={(v) => update("expires_at", v)} />
          <label className="flex items-center gap-2 mt-6 cursor-pointer">
            <input type="checkbox" data-testid="admin-coupon-active" checked={form.active} onChange={(e) => update("active", e.target.checked)} className="rounded border-gray-300 text-[#E53935] focus:ring-[#E53935]" />
            <span className="text-sm font-medium text-gray-700">Active</span>
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 p-5 border-t border-gray-200 bg-gray-50">
          <button onClick={onCancel} className="border border-gray-200 px-4 py-2 rounded-md text-sm font-medium bg-white text-gray-700 hover:border-gray-400">Cancel</button>
          <button data-testid="admin-coupon-save" disabled={busy} onClick={() => onSave(form)} className="bg-[#E53935] text-white px-5 py-2 rounded-md text-sm font-semibold hover:bg-[#C62828] disabled:opacity-40">
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, testid, type = "text" }) => (
  <div>
    <label className="text-xs font-medium text-gray-700">{label}</label>
    <input data-testid={testid} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
  </div>
);
