"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Award, Bell, Calendar, CheckCircle2, Clock, MapPin, Scale, Save } from "lucide-react";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import {
  EVENT_STATUS_STYLES,
  REPORT_STATUS_STYLES,
  formatDate,
  formatKg,
} from "@/lib/formatters";

interface ProfileData {
  id: string;
  name: string;
  email: string;
  role: string;
  volunteerProfile: {
    city: string;
    phone: string | null;
    bio: string | null;
    skills: string | null;
    availability: "WEEKDAYS" | "WEEKENDS" | "FLEXIBLE";
    eventsAttended: number;
    totalHours: number;
    totalWasteKg: number;
  } | null;
  registrations: Array<{
    id: string;
    attendanceStatus: string;
    hoursContributed: number;
    event: {
      id: string;
      title: string;
      riverName: string;
      meetingPoint: string;
      eventDate: string;
      status: string;
      isSample: boolean;
    };
  }>;
  reports: Array<{
    id: string;
    trackingCode: string | null;
    title: string;
    riverName: string;
    status: string;
    severity: string;
    isSample: boolean;
    createdAt: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    linkUrl: string | null;
    isRead: boolean;
    createdAt: string;
  }>;
}

export function ProfileClient({ initialProfile }: { initialProfile: ProfileData }) {
  const router = useRouter();
  const [name, setName] = useState(initialProfile.name);
  const [city, setCity] = useState(initialProfile.volunteerProfile?.city ?? "");
  const [phone, setPhone] = useState(initialProfile.volunteerProfile?.phone ?? "");
  const [skills, setSkills] = useState(initialProfile.volunteerProfile?.skills ?? "");
  const [bio, setBio] = useState(initialProfile.volunteerProfile?.bio ?? "");
  const [availability, setAvailability] = useState<"WEEKDAYS" | "WEEKENDS" | "FLEXIBLE">(
    initialProfile.volunteerProfile?.availability ?? "WEEKENDS"
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, city, phone, bio, skills, availability }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update profile.");
        return;
      }
      setMessage("Profile saved! You are ready to register for physical river cleanups.");
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  const vp = initialProfile.volunteerProfile;

  return (
    <div className="space-y-8">
      {/* Verified Personal Field Impact */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-600">
            <span>Verified Cleanups Attended</span>
            <Award className="h-4 w-4 text-limeflow-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-forest-950">
            {vp?.eventsAttended ?? 0}
          </p>
          <p className="mt-1 text-xs text-forest-600">Real non-sample attendance</p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-600">
            <span>Field Hours Contributed</span>
            <Clock className="h-4 w-4 text-forest-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-forest-950">
            {vp?.totalHours ?? 0} hrs
          </p>
          <p className="mt-1 text-xs text-forest-600">Confirmed by event coordinators</p>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-600">
            <span>Est. Waste Share Cleared</span>
            <Scale className="h-4 w-4 text-river-500" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-forest-950">
            {formatKg(vp?.totalWasteKg ?? 0)}
          </p>
          <p className="mt-1 text-xs text-forest-600">Calculated from real events</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Editable Profile Form */}
        <form onSubmit={handleSave} className="surface-card min-w-0 space-y-4 p-6 lg:col-span-2">
          <div>
            <h2 className="font-display text-xl font-bold text-forest-950">
              Volunteer Details
            </h2>
            <p className="text-xs text-forest-600">
              Role: <span className="font-semibold">{initialProfile.role}</span> ·{" "}
              {initialProfile.email}
            </p>
          </div>

          {message && (
            <div className="flex items-start gap-2 rounded-xl border border-forest-200 bg-forest-50 p-3 text-xs text-forest-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label className="label-text">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">City / Watershed *</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Portland"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Availability</label>
            <select
              value={availability}
              onChange={(e) =>
                setAvailability(
                  e.target.value as "WEEKDAYS" | "WEEKENDS" | "FLEXIBLE"
                )
              }
              className="input-field"
            >
              <option value="WEEKENDS">Weekends</option>
              <option value="WEEKDAYS">Weekdays</option>
              <option value="FLEXIBLE">Flexible</option>
            </select>
          </div>

          <div>
            <label className="label-text">Phone (Optional)</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Skills</label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Kayaking, Waste sorting, First aid"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Short Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Why river restoration matters to you..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Volunteer Profile"}
          </button>
        </form>

        {/* Registered Events & Submitted Reports */}
        <div className="min-w-0 space-y-6 lg:col-span-3">
          <div className="surface-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-forest-950">
                My Cleanup Registrations
              </h2>
              <Link href="/events" className="text-xs font-bold text-forest-700 underline">
                Browse Events
              </Link>
            </div>
            {initialProfile.registrations.length === 0 ? (
              <p className="rounded-xl border border-dashed border-forest-200 bg-forest-50/50 p-5 text-sm text-forest-700">
                You haven&apos;t registered for any river cleanups yet.{" "}
                <Link href="/events" className="font-bold underline">
                  Find an upcoming event
                </Link>{" "}
                to get into the field!
              </p>
            ) : (
              <div className="space-y-3">
                {initialProfile.registrations.map((reg) => {
                  const statusStyle =
                    EVENT_STATUS_STYLES[reg.event.status] ??
                    EVENT_STATUS_STYLES.UPCOMING;
                  return (
                    <Link
                      key={reg.id}
                      href={`/events/${reg.event.id}`}
                      className="block rounded-xl border border-forest-100 p-4 transition hover:border-forest-300 hover:bg-forest-50/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-forest-950">
                          {reg.event.title}
                        </span>
                        <div className="flex items-center gap-2">
                          <SampleDataBadge isSample={reg.event.isSample} compact />
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle.badge}`}
                          >
                            {reg.attendanceStatus}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-forest-600">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(reg.event.eventDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {reg.event.riverName} · {reg.event.meetingPoint}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="surface-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-forest-950">
                My Submitted Pollution Reports
              </h2>
              <div className="flex gap-3 text-xs font-bold text-forest-700">
                <Link href="/track" className="underline">
                  Track by ID
                </Link>
                <Link href="/report" className="underline">
                  Submit Report
                </Link>
              </div>
            </div>
            {initialProfile.reports.length === 0 ? (
              <p className="rounded-xl border border-dashed border-forest-200 bg-forest-50/50 p-5 text-sm text-forest-700">
                No pollution reports submitted under your account yet.
              </p>
            ) : (
              <div className="space-y-3">
                {initialProfile.reports.map((report) => {
                  const style =
                    REPORT_STATUS_STYLES[report.status] ??
                    REPORT_STATUS_STYLES.PENDING;
                  const code = report.trackingCode || report.id;
                  return (
                    <Link
                      key={report.id}
                      href={`/track?code=${encodeURIComponent(code)}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-forest-100 p-3.5 transition hover:border-forest-300 hover:bg-forest-50/40"
                    >
                      <div>
                        <p className="text-sm font-semibold text-forest-950">
                          {report.title}
                        </p>
                        <p className="text-xs text-forest-600">
                          {report.riverName} · <span className="font-mono">{code}</span> ·{" "}
                          {formatDate(report.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <SampleDataBadge isSample={report.isSample} compact />
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                        >
                          {style.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="surface-card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-forest-950">
              <Bell className="h-5 w-5 text-forest-600" />
              Recent Notifications
            </h2>
            {initialProfile.notifications.length === 0 ? (
              <p className="rounded-xl border border-dashed border-forest-200 bg-forest-50/50 p-5 text-sm text-forest-700">
                Updates about your pollution reports and cleanup events will appear here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {initialProfile.notifications.map((n) => (
                  <Link
                    key={n.id}
                    href={n.linkUrl || "/profile"}
                    className={`block rounded-xl border p-3 text-xs transition ${
                      n.isRead
                        ? "border-forest-100 bg-white text-forest-700"
                        : "border-limeflow-300 bg-limeflow-50/60 text-forest-950"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{n.title}</span>
                      <span className="text-[11px] text-forest-500">
                        {formatDate(n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-forest-600">{n.message}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
