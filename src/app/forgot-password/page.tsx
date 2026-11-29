"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    message: string;
    emailConfigured: boolean;
    devResetUrl?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit reset request.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while requesting password reset.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="surface-card p-8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700 hover:text-forest-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-limeflow-300">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-forest-950">
              Reset Password
            </h1>
            <p className="text-xs text-forest-600">
              Generate a one-hour password reset token for your account.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-5 space-y-3 rounded-xl border border-forest-200 bg-forest-50 p-4 text-xs text-forest-800">
            <p className="font-semibold text-forest-950">{result.message}</p>
            {result.devResetUrl && (
              <div className="rounded-lg border border-limeflow-300 bg-limeflow-50 p-3">
                <p className="font-bold text-forest-950">
                  Local Development Reset Link (no SMTP connected):
                </p>
                <Link
                  href={result.devResetUrl}
                  className="mt-1 inline-block break-all font-mono text-[11px] font-bold text-forest-800 underline"
                >
                  Open Password Reset Page →
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="label-text">
              Account Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-400" />
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "Generating Reset Link..." : "Request Password Reset"}
          </button>
        </form>
      </div>
    </div>
  );
}
