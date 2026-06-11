import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { formatApiError } from "@/lib/api";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      await register(name, email, password);
      toast.success("Account created");
      nav("/", { replace: true });
    } catch (e) { setErr(formatApiError(e)); }
    finally { setBusy(false); }
  };

  return (
    <div data-testid="register-page" className="bg-[#FAFAFA] min-h-screen flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-sm p-8">
        <h1 className="font-display text-2xl font-bold text-gray-900">Create your account</h1>
        <p className="text-sm text-gray-500 mt-1">Join Speed Zone. Get WELCOME10 for 10% off your first order.</p>

        {err && <div data-testid="register-error" className="bg-red-50 border border-red-200 text-[#E53935] text-sm rounded-md p-3 mt-5">{err}</div>}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-gray-700">Full Name</span>
            <input data-testid="register-name-input" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-gray-700">Email</span>
            <input data-testid="register-email-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-gray-700">Password</span>
            <input data-testid="register-password-input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-[#E53935]" />
          </label>
          <button data-testid="register-submit-button" disabled={busy} type="submit" className="w-full bg-[#E53935] text-white py-3 rounded-md font-semibold hover:bg-[#C62828] disabled:opacity-40">
            {busy ? "Creating…" : "Create Account"}
          </button>
        </form>

        <div className="text-sm text-gray-600 mt-6 text-center">
          Already have one? <Link data-testid="register-login-link" to="/login" className="text-[#E53935] font-medium hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
