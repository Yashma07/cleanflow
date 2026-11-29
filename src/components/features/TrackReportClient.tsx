"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import {
  REPORT_STATUS_STYLES,
  SEVERITY_STYLES,
  WASTE_TYPE_LABELS,
  formatDateTime,
} from "@/lib/formatters";

interface TrackedReport {
  id: string;
  trackingCode: string | null;
  title: string;
  description: string;
  riverName: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  wasteType: string;
  severity: string;
  status: string;
  rejectionReason: string | null;
  imageUrl: string;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
  cleaningEvent: {
    id: string;
    title: string;
    eventDate: string;
    meetingPoint: string;
    status: string;
    actualWasteCollectedKg: number;
  } | null;
}

const TIMELINE_STEPS = [
  { key: "PENDING", label: "Pending" },
  { key: "VERIFIED", label: "Under Review" },
  { key: "SCHEDULED", label: "Action Planned" },
  { key: "CLEANED", label: "Resolved" },
];

export function TrackReportClient({
  initialCode,
  sampleHints,
}: {
  initialCode?: string;
  sampleHints: Array<{ code: string; title: string }>;
}) {
  const [code, setCode] = useState(initialCode ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<TrackedReport | null>(null);

  const performLookup = useCallback(async (lookupCode: string) => {
    const trimmed = lookupCode.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `/api/reports/track?code=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setReport(null);
        setError(data.error || "Report not found.");
        return;
      }
      setReport(data.report);
    } catch {
      setError("Network error while looking up report status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      performLookup(initialCode);
    }
  }, [initialCode, performLookup]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    performLookup(code);
  }

  const currentStepIndex = report
    ? TIMELINE_STEPS.findIndex((s) => s.key === report.status)
    : -1;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="surface-card flex flex-col gap-3 p-5 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-forest-400" />
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Tracking Code (e.g. CF-2026-A1B2C3) or Report ID"
            className="input-field pl-10 font-mono text-sm"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary px-6">
          {loading ? "Checking..." : "Track Status"}
        </button>
      </form>

      {sampleHints.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-forest-700">
          <span className="font-semibold">Try sample tracking codes:</span>
          {sampleHints.map((hint) => (
            <button
              key={hint.code}
              type="button"
              onClick={() => {
                setCode(hint.code);
                performLookup(hint.code);
              }}
              className="rounded-full border border-forest-200 bg-white px-3 py-1 font-mono font-semibold text-forest-800 hover:bg-forest-50"
            >
              {hint.code}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {report && (
        <div className="surface-card space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-forest-100 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-forest-900 px-2.5 py-1 font-mono text-xs font-bold text-limeflow-300">
                  {report.trackingCode || report.id}
                </span>
                <SampleDataBadge isSample={report.isSample} />
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    (
                      REPORT_STATUS_STYLES[report.status] ??
                      REPORT_STATUS_STYLES.PENDING
                    ).badge
                  }`}
                >
                  {(
                    REPORT_STATUS_STYLES[report.status] ??
                    REPORT_STATUS_STYLES.PENDING
                  ).label}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    (SEVERITY_STYLES[report.severity] ?? SEVERITY_STYLES.MEDIUM)
                      .badge
                  }`}
                >
                  {(SEVERITY_STYLES[report.severity] ?? SEVERITY_STYLES.MEDIUM).label}
                </span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold text-forest-950">
                {report.title}
              </h2>
              <p className="mt-1 text-xs text-forest-600">
                {report.riverName} · {report.locationLabel} · Submitted{" "}
                {formatDateTime(report.createdAt)}
              </p>
            </div>
          </div>

          {/* Status Lifecycle Stepper */}
          {report.status === "REJECTED" ? (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <p className="font-bold">Report Rejected</p>
                <p className="mt-1 text-xs">
                  {report.rejectionReason ||
                    "Coordinators could not verify this report."}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-4">
              {TIMELINE_STEPS.map((step, idx) => {
                const completed = currentStepIndex >= idx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-2xl border p-3.5 transition ${
                      completed
                        ? "border-forest-300 bg-forest-50 text-forest-950"
                        : "border-forest-100 bg-white text-forest-400"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>0{idx + 1}</span>
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          completed ? "text-limeflow-600" : "text-forest-200"
                        }`}
                      />
                    </div>
                    <p className="mt-2 text-sm font-bold">{step.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={report.imageUrl}
              alt={report.title}
              className="h-64 w-full rounded-2xl border border-forest-100 object-cover"
            />
            <div className="space-y-3 text-sm text-forest-700">
              <p className="leading-relaxed">{report.description}</p>
              <p className="text-xs">
                <strong>Category:</strong>{" "}
                {WASTE_TYPE_LABELS[report.wasteType] ?? report.wasteType}
              </p>
              <p className="flex items-center gap-1.5 font-mono text-xs text-forest-600">
                <MapPin className="h-3.5 w-3.5" />
                {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
              </p>

              {report.cleaningEvent && (
                <div className="mt-3 rounded-2xl border border-limeflow-300 bg-limeflow-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-900">
                    Assigned Cleanup Event
                  </p>
                  <p className="mt-1 font-bold text-forest-950">
                    {report.cleaningEvent.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-forest-700">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDateTime(report.cleaningEvent.eventDate)} ·{" "}
                    {report.cleaningEvent.meetingPoint}
                  </p>
                  <Link
                    href={`/events/${report.cleaningEvent.id}`}
                    className="btn-primary mt-3 !py-1.5 !px-3.5 !text-xs"
                  >
                    View Cleanup Event
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
