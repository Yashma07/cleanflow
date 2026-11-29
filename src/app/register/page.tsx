"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UserPlus, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    accountType: "VOLUNTEER" as "VOLUNTEER" | "PUBLIC_USER",
    city: "",
    phone: "",
    availability: "WEEKENDS" as "WEEKDAYS" | "WEEKENDS" | "FLEXIBLE",
    skills: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }

      router.push("/profile");
      router.refresh();
    } catch {
      setError("Network error while registering. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="surface-card p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-limeflow-400 text-forest-950">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-forest-950">
              Join the CLEANFLOW Community
            </h1>
            <p className="text-xs text-forest-600">
              Sign up to join physical river cleanups or track pollution reports you submit.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label-text">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jordan Rivera"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="email" className="label-text">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jordan@example.com"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="label-text">
                Password (min 8 chars)
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a strong password"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="accountType" className="label-text">
                How will you participate?
              </label>
              <select
                id="accountType"
                value={form.accountType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    accountType: e.target.value as "VOLUNTEER" | "PUBLIC_USER",
                  })
                }
                className="input-field"
              >
                <option value="VOLUNTEER">Cleanup Volunteer (Join Events)</option>
                <option value="PUBLIC_USER">Public Reporter (Track Reports)</option>
              </select>
            </div>
          </div>

          {form.accountType === "VOLUNTEER" && (
            <div className="space-y-4 rounded-2xl border border-forest-100 bg-forest-50/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-forest-800">
                Volunteer Field Profile
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="city" className="label-text">
                    City / Watershed Area *
                  </label>
                  <input
                    id="city"
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Portland"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="availability" className="label-text">
                    Availability
                  </label>
                  <select
                    id="availability"
                    value={form.availability}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        availability: e.target.value as
                          | "WEEKDAYS"
                          | "WEEKENDS"
                          | "FLEXIBLE",
                      })
                    }
                    className="input-field"
                  >
                    <option value="WEEKENDS">Weekends</option>
                    <option value="WEEKDAYS">Weekdays</option>
                    <option value="FLEXIBLE">Flexible</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="label-text">
                    Phone (Optional)
                  </label>
                  <input
                    id="phone"
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1-555-0100"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="skills" className="label-text">
                    Relevant Skills (Optional)
                  </label>
                  <input
                    id="skills"
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    placeholder="Sorting, Kayaking, First Aid"
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-lime w-full py-3">
            {loading ? "Creating Account..." : "Create Account"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-forest-700">
          Already registered?{" "}
          <Link href="/login" className="font-bold text-forest-800 underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
