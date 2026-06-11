import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { formatApiError } from "@/lib/api";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const u = await login(email, password);
      toast.success("Welcome back");
      if (u.role === "admin") nav("/admin", { replace: true });
      else nav(location.state?.from || "/", { replace: true });
    } catch (e) { setErr(formatApiError(e)); }
    finally { setBusy(false); }
  };

  return (
    <div data-testid="login-page" className="bg-[#FAFAFA] min-h-screen flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-sm p-8">
        <h1 className="font-display text-2xl font-bold text-gray-900">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">Sign in to your account</p>

        {err && <div data-testid="login-error" className="bg-red-50 border border-red-200 text-[#E53935] text-sm rounded-md p-3 mt-5">{err}</div>}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-gray-700">Email</span>
            <input data-testid="login-email-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" autoComplete="email" />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-gray-700">Password</span>
            <input data-testid="login-password-input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" autoComplete="current-password" />
          </label>
          <button data-testid="login-submit-button" disabled={busy} type="submit" className="w-full bg-[#E53935] text-white py-3 rounded-md font-semibold hover:bg-[#C62828] disabled:opacity-40">
            {busy ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div className="text-sm text-gray-600 mt-6 text-center">
          New here? <Link data-testid="login-register-link" to="/register" className="text-[#E53935] font-medium hover:underline">Create an account</Link>
        </div>
        <div className="mt-6 pt-6 border-t border-gray-100 text-xs text-gray-500 text-center">
          Demo admin: <span className="font-mono">admin@speedzone.in</span> / <span className="font-mono">Admin@123</span>
        </div>
      </div>
    </div>
  );
}
