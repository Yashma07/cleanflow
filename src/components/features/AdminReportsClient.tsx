"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, CalendarPlus, X, CheckCircle2, Trash2, Search } from "lucide-react";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import {
  REPORT_STATUS_STYLES,
  SEVERITY_STYLES,
  WASTE_TYPE_LABELS,
  formatDate,
} from "@/lib/formatters";

export interface AdminReportItem {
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
  reporterName: string | null;
  isSample: boolean;
  createdAt: string;
  cleaningEvent: { id: string; title: string } | null;
}

const SEVERITY_RANK: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

const STATUS_TABS = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "VERIFIED", label: "Under Review" },
  { key: "SCHEDULED", label: "Action Planned" },
  { key: "CLEANED", label: "Resolved" },
  { key: "REJECTED", label: "Rejected" },
];

export function AdminReportsClient({
  initialReports,
}: {
  initialReports: AdminReportItem[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "severity">("newest");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [schedulingReport, setSchedulingReport] = useState<AdminReportItem | null>(
    null
  );
  const [eventForm, setEventForm] = useState({
    title: "",
    meetingPoint: "",
    eventDate: "",
    maxVolunteers: 25,
    safetyNotes: "Wear closed-toe waterproof boots and sturdy gloves.",
  });
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const q = search.trim().toLowerCase();
  const filtered = initialReports
    .filter((r) => (filter === "ALL" ? true : r.status === filter))
    .filter((r) =>
      severityFilter === "ALL" ? true : r.severity === severityFilter
    )
    .filter((r) =>
      q
        ? r.title.toLowerCase().includes(q) ||
          r.riverName.toLowerCase().includes(q) ||
          r.locationLabel.toLowerCase().includes(q) ||
          (r.trackingCode ?? r.id).toLowerCase().includes(q)
        : true
    )
    .sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === "severity") {
        return (SEVERITY_RANK[b.severity] ?? 0) - (SEVERITY_RANK[a.severity] ?? 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  async function updateStatus(id: string, status: string, rejectionReason?: string) {
    setBusyId(id);
    setFeedback("");
    setError("");
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update report status.");
        return;
      }
      const label = REPORT_STATUS_STYLES[status]?.label ?? status;
      setFeedback(`Report updated to ${label}.`);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function deleteReport(id: string) {
    setBusyId(id);
    setFeedback("");
    setError("");
    try {
      const res = await fetch(`/api/reports/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to delete report.");
        return;
      }
      setConfirmDeleteId(null);
      setFeedback("Report deleted.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  function openScheduleModal(report: AdminReportItem) {
    setSchedulingReport(report);
    const defaultDate = new Date(Date.now() + 1000 * 60 * 60 * 24 * 5)
      .toISOString()
      .slice(0, 16);
    setEventForm({
      title: `Cleanup: ${report.riverName} — ${report.locationLabel}`,
      meetingPoint: report.locationLabel,
      eventDate: defaultDate,
      maxVolunteers: 25,
      safetyNotes: "Wear closed-toe waterproof boots, gloves, and bring water.",
    });
  }

  async function handleCreateEventFromReport(e: React.FormEvent) {
    e.preventDefault();
    if (!schedulingReport) return;
    setBusyId(schedulingReport.id);
    setFeedback("");
    setError("");

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: eventForm.title,
          description: `Physical river cleanup responding to verified pollution report: ${schedulingReport.description}`,
          riverName: schedulingReport.riverName,
          meetingPoint: eventForm.meetingPoint,
          latitude: schedulingReport.latitude,
          longitude: schedulingReport.longitude,
          eventDate: eventForm.eventDate,
          durationHours: 3,
          maxVolunteers: eventForm.maxVolunteers,
          safetyNotes: eventForm.safetyNotes,
          equipmentList: "Trash grabbers, sorting bags, heavy-duty gloves, first-aid kit",
          reportId: schedulingReport.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to schedule event.");
        return;
      }
      setSchedulingReport(null);
      setFeedback("Cleanup event scheduled and report marked Action Planned!");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Search, Filter & Sort Controls */}
      <div className="surface-card space-y-4 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, river, location, or tracking code..."
              className="input-field pl-10"
            />
          </div>
          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="input-field"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
          <select
            aria-label="Sort reports"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "newest" | "oldest" | "severity")
            }
            className="input-field"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="severity">Sort: Highest Severity</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  filter === tab.key
                    ? "bg-forest-800 text-white"
                    : "border border-forest-200 bg-white text-forest-700 hover:bg-forest-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {feedback && (
            <span className="rounded-lg bg-limeflow-100 px-3 py-1.5 text-xs font-semibold text-forest-900">
              {feedback}
            </span>
          )}
          {error && (
            <span className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800">
              {error}
            </span>
          )}
        </div>
      </div>

      {schedulingReport && (
        <form
          onSubmit={handleCreateEventFromReport}
          className="surface-card space-y-4 border-limeflow-400 bg-limeflow-50/40 p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-forest-950">
              Schedule Cleanup Event for Report ({schedulingReport.trackingCode || schedulingReport.id})
            </h3>
            <button
              type="button"
              onClick={() => setSchedulingReport(null)}
              className="text-xs font-semibold text-forest-600 hover:text-forest-950"
            >
              Close
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text">Event Title</label>
              <input
                type="text"
                required
                minLength={5}
                value={eventForm.title}
                onChange={(e) =>
                  setEventForm({ ...eventForm, title: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Meeting Point</label>
              <input
                type="text"
                required
                value={eventForm.meetingPoint}
                onChange={(e) =>
                  setEventForm({ ...eventForm, meetingPoint: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Date &amp; Time</label>
              <input
                type="datetime-local"
                required
                value={eventForm.eventDate}
                onChange={(e) =>
                  setEventForm({ ...eventForm, eventDate: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Max Volunteers</label>
              <input
                type="number"
                min={2}
                max={500}
                value={eventForm.maxVolunteers}
                onChange={(e) =>
                  setEventForm({
                    ...eventForm,
                    maxVolunteers: Number(e.target.value),
                  })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Safety Notes</label>
              <input
                type="text"
                value={eventForm.safetyNotes}
                onChange={(e) =>
                  setEventForm({ ...eventForm, safetyNotes: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" disabled={busyId !== null} className="btn-primary">
            <CalendarPlus className="h-4 w-4" />
            Create Cleanup Event
          </button>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-forest-700">
          No reports match your current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((report) => {
            const stStyle =
              REPORT_STATUS_STYLES[report.status] ?? REPORT_STATUS_STYLES.PENDING;
            const sevStyle =
              SEVERITY_STYLES[report.severity] ?? SEVERITY_STYLES.MEDIUM;

            return (
              <div
                key={report.id}
                className="surface-card flex flex-col gap-5 p-5 sm:flex-row"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.imageUrl}
                  alt={report.title}
                  className="h-40 w-full shrink-0 rounded-xl object-cover sm:w-52"
                />

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-forest-900 px-2 py-0.5 font-mono text-[11px] font-bold text-limeflow-300">
                      {report.trackingCode || report.id}
                    </span>
                    <SampleDataBadge isSample={report.isSample} compact />
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stStyle.badge}`}
                    >
                      {stStyle.label}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${sevStyle.badge}`}
                    >
                      {sevStyle.label} Severity
                    </span>
                    <span className="text-xs font-medium text-forest-600">
                      {WASTE_TYPE_LABELS[report.wasteType] ?? report.wasteType}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-forest-950">
                    {report.title}
                  </h3>
                  <p className="text-sm text-forest-700">{report.description}</p>
                  <p className="text-xs text-forest-600">
                    <strong>{report.riverName}</strong> · {report.locationLabel} (
                    {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}) ·
                    Reported {formatDate(report.createdAt)} by{" "}
                    {report.reporterName || "Spotter"}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {report.status === "PENDING" && (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => updateStatus(report.id, "VERIFIED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-forest-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Move to Under Review
                      </button>
                    )}

                    {(report.status === "PENDING" || report.status === "VERIFIED") &&
                      !report.cleaningEvent && (
                        <button
                          type="button"
                          onClick={() => openScheduleModal(report)}
                          className="inline-flex items-center gap-1 rounded-lg bg-limeflow-400 px-3 py-1.5 text-xs font-bold text-forest-950 hover:bg-limeflow-300"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          Plan Cleanup Event
                        </button>
                      )}

                    {report.status !== "CLEANED" && report.status !== "REJECTED" && (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => updateStatus(report.id, "CLEANED")}
                        className="inline-flex items-center gap-1 rounded-lg border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Resolved
                      </button>
                    )}

                    {report.status === "PENDING" && (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() =>
                          updateStatus(
                            report.id,
                            "REJECTED",
                            "Duplicate or insufficient site details."
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    )}

                    {confirmDeleteId === report.id ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs">
                        <span className="font-semibold text-rose-900">Delete?</span>
                        <button
                          type="button"
                          disabled={busyId === report.id}
                          onClick={() => deleteReport(report.id)}
                          className="font-bold text-rose-700 underline"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-forest-700"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => setConfirmDeleteId(report.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
