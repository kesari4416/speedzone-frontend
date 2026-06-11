import React, { useEffect, useState } from "react";
import { Star, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const Stars = ({ value, size = 16, interactive = false, onChange, testid }) => (
  <div className="flex items-center gap-0.5" data-testid={testid}>
    {[1, 2, 3, 4, 5].map((i) => (
      <button
        key={i}
        type="button"
        data-testid={interactive ? `${testid}-star-${i}` : undefined}
        disabled={!interactive}
        onClick={() => interactive && onChange?.(i)}
        className={interactive ? "cursor-pointer" : "cursor-default"}
      >
        <Star style={{ width: size, height: size }} className={i <= value ? "fill-[#F59E0B] text-[#F59E0B]" : "text-gray-300"} />
      </button>
    ))}
  </div>
);

export default function ProductReviews({ productId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get(`/products/${productId}/reviews`); setReviews(data); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [productId]);

  const alreadyReviewed = !!user && reviews.some((r) => r.user_id === user.id);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      await api.post(`/products/${productId}/reviews`, { rating, title, comment });
      toast.success("Review submitted");
      setShowForm(false); setTitle(""); setComment(""); setRating(5);
      load();
    } catch (e) { setErr(formatApiError(e)); }
    finally { setBusy(false); }
  };

  return (
    <section data-testid="reviews-section" className="mt-12">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold text-gray-900">Customer Reviews <span className="text-gray-400 font-normal text-base">({reviews.length})</span></h2>
        </div>
        {user ? (
          !alreadyReviewed && (
            <button data-testid="reviews-write-button" onClick={() => setShowForm((v) => !v)} className="bg-[#E53935] text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-[#C62828]">
              {showForm ? "Cancel" : "Write a Review"}
            </button>
          )
        ) : (
          <Link to="/login" data-testid="reviews-login-prompt" className="border border-gray-200 px-4 py-2 rounded-md text-sm font-medium text-gray-700 hover:border-[#E53935] hover:text-[#E53935]">
            Sign in to Review
          </Link>
        )}
      </div>

      {showForm && (
        <form data-testid="review-form" onSubmit={submit} className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          {err && <div data-testid="review-error" className="bg-red-50 border border-red-200 text-[#E53935] text-sm rounded-md p-3 mb-4">{err}</div>}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium text-gray-700">Your rating</span>
            <Stars value={rating} interactive onChange={setRating} testid="review-rating" size={22} />
          </div>
          <label className="block mb-3">
            <span className="text-xs font-medium text-gray-700">Title</span>
            <input data-testid="review-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
          </label>
          <label className="block mb-3">
            <span className="text-xs font-medium text-gray-700">Comment</span>
            <textarea data-testid="review-comment" required value={comment} onChange={(e) => setComment(e.target.value)} rows={3} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
          </label>
          <button data-testid="review-submit" disabled={busy} type="submit" className="bg-[#E53935] text-white px-5 py-2.5 rounded-md font-semibold text-sm hover:bg-[#C62828] disabled:opacity-40">
            {busy ? "Submitting…" : "Submit Review"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-gray-500 text-sm">Loading…</div>
      ) : reviews.length === 0 ? (
        <div data-testid="reviews-empty" className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-500 text-sm">
          No reviews yet. Be the first to share your experience.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} data-testid={`review-${r.id}`} className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <div className="font-display font-semibold text-gray-900">{r.title}</div>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <Stars value={r.rating} />
                    <span className="text-xs text-gray-500">{r.user_name}</span>
                    {r.verified_purchase && (
                      <span className="inline-flex items-center gap-1 text-xs text-green-700 font-medium">
                        <ShieldCheck className="w-3 h-3" /> Verified Purchase
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-xs text-gray-400 whitespace-nowrap">{new Date(r.created_at).toLocaleDateString()}</div>
              </div>
              <p className="text-sm text-gray-700 mt-3 leading-relaxed">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
