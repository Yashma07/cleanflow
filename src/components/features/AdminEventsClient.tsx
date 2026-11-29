"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Ban,
  CalendarPlus,
  CheckCircle2,
  Camera,
  PlayCircle,
  Scale,
  Search,
  Trash2,
  UserCheck,
} from "lucide-react";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import { LocationPickerMap } from "@/components/maps/LocationPickerMap";
import { EVENT_STATUS_STYLES, formatDateTime, formatKg } from "@/lib/formatters";

export interface AdminEventItem {
  id: string;
  title: string;
  description: string;
  riverName: string;
  meetingPoint: string;
  latitude: number;
  longitude: number;
  eventDate: string;
  durationHours: number;
  maxVolunteers: number;
  status: string;
  actualWasteCollectedKg: number;
  isSample: boolean;
  registrations: Array<{
    id: string;
    attendanceStatus: string;
    hoursContributed: number;
    user: {
      id: string;
      name: string;
      email: string;
    };
  }>;
}

export function AdminEventsClient({
  initialEvents,
}: {
  initialEvents: AdminEventItem[];
}) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [showGalleryForm, setShowGalleryForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "waste_desc">(
    "date_desc"
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [newEvent, setNewEvent] = useState({
    title: "",
    riverName: "",
    meetingPoint: "",
    description: "",
    latitude: 45.5152,
    longitude: -122.6784,
    eventDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
      .toISOString()
      .slice(0, 16),
    durationHours: 3,
    maxVolunteers: 25,
    safetyNotes: "Wear closed-toe waterproof boots and heavy-duty gloves.",
    equipmentList: "Trash grabbers, heavy bags, sorting bins, first-aid kit",
  });

  const [wasteInputs, setWasteInputs] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const ev of initialEvents) {
      map[ev.id] = ev.actualWasteCollectedKg;
    }
    return map;
  });

  const [galleryForm, setGalleryForm] = useState({
    title: "",
    riverName: "",
    locationLabel: "",
    summary: "",
    wasteRemovedKg: 0,
    cleanedDate: new Date().toISOString().slice(0, 10),
    eventId: "",
  });
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);

  const q = search.trim().toLowerCase();
  const filteredEvents = initialEvents
    .filter((ev) => (statusFilter === "ALL" ? true : ev.status === statusFilter))
    .filter((ev) =>
      q
        ? ev.title.toLowerCase().includes(q) ||
          ev.riverName.toLowerCase().includes(q) ||
          ev.meetingPoint.toLowerCase().includes(q)
        : true
    )
    .sort((a, b) => {
      if (sortBy === "date_asc") {
        return new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
      }
      if (sortBy === "waste_desc") {
        return b.actualWasteCollectedKg - a.actualWasteCollectedKg;
      }
      return new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime();
    });

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFeedback("");

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create event.");
        return;
      }
      setShowCreate(false);
      setNewEvent({
        ...newEvent,
        title: "",
        riverName: "",
        meetingPoint: "",
        description: "",
      });
      setFeedback("New physical cleanup event created!");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateEventStatus(eventId: string, status: string) {
    setBusy(true);
    setError("");
    setFeedback("");

    try {
      const rawWaste = wasteInputs[eventId];
      const safeWasteKg =
        typeof rawWaste === "number" && Number.isFinite(rawWaste) && rawWaste >= 0
          ? rawWaste
          : 0;
      const res = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          actualWasteCollectedKg: safeWasteKg,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update event.");
        return;
      }
      setFeedback(`Event updated to ${status}.`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteEvent(eventId: string) {
    setBusy(true);
    setError("");
    setFeedback("");

    try {
      const res = await fetch(`/api/events/${eventId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not delete event.");
        return;
      }
      setConfirmDeleteId(null);
      setFeedback("Cleaning event deleted.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkAttendance(
    eventId: string,
    registrationId: string,
    attendanceStatus: string,
    hoursContributed: number
  ) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/events/${eventId}/attendance`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId,
          attendanceStatus,
          hoursContributed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update attendance.");
        return;
      }
      setFeedback("Volunteer attendance & verified stats updated.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishGallery(e: React.FormEvent) {
    e.preventDefault();
    if (!beforeFile || !afterFile) {
      setError("Both Before and After photos are required.");
      return;
    }
    setBusy(true);
    setError("");
    setFeedback("");

    try {
      const fd = new FormData();
      fd.append("title", galleryForm.title);
      fd.append("riverName", galleryForm.riverName);
      fd.append("locationLabel", galleryForm.locationLabel);
      fd.append("summary", galleryForm.summary);
      fd.append("wasteRemovedKg", String(galleryForm.wasteRemovedKg));
      fd.append("cleanedDate", galleryForm.cleanedDate);
      fd.append("eventId", galleryForm.eventId);
      fd.append("beforeImage", beforeFile);
      fd.append("afterImage", afterFile);

      const res = await fetch("/api/gallery", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to publish transformation.");
        return;
      }
      setShowGalleryForm(false);
      setGalleryForm({
        ...galleryForm,
        title: "",
        riverName: "",
        locationLabel: "",
        summary: "",
        wasteRemovedKg: 0,
        eventId: "",
      });
      setBeforeFile(null);
      setAfterFile(null);
      setFeedback("Published Before & After transformation to the public gallery!");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setShowCreate((prev) => !prev);
            setShowGalleryForm(false);
          }}
          className="btn-lime"
        >
          <CalendarPlus className="h-4 w-4" />
          {showCreate ? "Hide Event Form" : "Create Cleaning Event"}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowGalleryForm((prev) => !prev);
            setShowCreate(false);
          }}
          className="btn-secondary"
        >
          <Camera className="h-4 w-4" />
          {showGalleryForm ? "Hide Gallery Form" : "Publish Before & After"}
        </button>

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

      {/* Search, Filter & Sort */}
      <div className="surface-card grid gap-3 p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-forest-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title, river, or meeting point..."
            className="input-field pl-10"
          />
        </div>
        <select
          aria-label="Filter events by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field"
        >
          <option value="ALL">All Statuses</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="ONGOING">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <select
          aria-label="Sort events"
          value={sortBy}
          onChange={(e) =>
            setSortBy(
              e.target.value as "date_desc" | "date_asc" | "waste_desc"
            )
          }
          className="input-field"
        >
          <option value="date_desc">Sort: Latest Date</option>
          <option value="date_asc">Sort: Earliest Date</option>
          <option value="waste_desc">Sort: Most Waste (kg)</option>
        </select>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateEvent} className="surface-card space-y-4 p-6">
          <h3 className="font-display text-xl font-bold text-forest-950">
            Schedule New Physical Cleaning Event
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text">Event Title *</label>
              <input
                type="text"
                required
                minLength={5}
                value={newEvent.title}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, title: e.target.value })
                }
                placeholder="e.g. Saturday Cedar Creek Riverbank Cleanup"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">River Name *</label>
              <input
                type="text"
                required
                value={newEvent.riverName}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, riverName: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Meeting Point *</label>
              <input
                type="text"
                required
                value={newEvent.meetingPoint}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, meetingPoint: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Event Date &amp; Time *</label>
              <input
                type="datetime-local"
                required
                value={newEvent.eventDate}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, eventDate: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Duration (hrs)</label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  value={newEvent.durationHours}
                  onChange={(e) =>
                    setNewEvent({
                      ...newEvent,
                      durationHours: Number(e.target.value),
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Max Volunteers</label>
                <input
                  type="number"
                  min={2}
                  value={newEvent.maxVolunteers}
                  onChange={(e) =>
                    setNewEvent({
                      ...newEvent,
                      maxVolunteers: Number(e.target.value),
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Description &amp; Cleanup Plan *</label>
              <textarea
                rows={3}
                required
                minLength={15}
                value={newEvent.description}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, description: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Safety Notes</label>
              <input
                type="text"
                value={newEvent.safetyNotes}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, safetyNotes: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Equipment Provided</label>
              <input
                type="text"
                value={newEvent.equipmentList}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, equipmentList: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Pin Meeting Point on Map</label>
              <LocationPickerMap
                latitude={newEvent.latitude}
                longitude={newEvent.longitude}
                onSelectLocation={(lat, lng) =>
                  setNewEvent({ ...newEvent, latitude: lat, longitude: lng })
                }
                heightClass="h-56"
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-primary">
            Publish Cleaning Event
          </button>
        </form>
      )}

      {showGalleryForm && (
        <form onSubmit={handlePublishGallery} className="surface-card space-y-4 p-6">
          <h3 className="font-display text-xl font-bold text-forest-950">
            Publish Verified Before &amp; After Restoration
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Title *</label>
              <input
                type="text"
                required
                value={galleryForm.title}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, title: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">River Name *</label>
              <input
                type="text"
                required
                value={galleryForm.riverName}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, riverName: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Location *</label>
              <input
                type="text"
                required
                value={galleryForm.locationLabel}
                onChange={(e) =>
                  setGalleryForm({
                    ...galleryForm,
                    locationLabel: e.target.value,
                  })
                }
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Waste Removed (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  required
                  value={galleryForm.wasteRemovedKg}
                  onChange={(e) =>
                    setGalleryForm({
                      ...galleryForm,
                      wasteRemovedKg: Number(e.target.value),
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Cleaned Date</label>
                <input
                  type="date"
                  required
                  value={galleryForm.cleanedDate}
                  onChange={(e) =>
                    setGalleryForm({
                      ...galleryForm,
                      cleanedDate: e.target.value,
                    })
                  }
                  className="input-field"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Linked Cleanup Event (Optional)</label>
              <select
                value={galleryForm.eventId}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, eventId: e.target.value })
                }
                className="input-field"
              >
                <option value="">Standalone restoration transformation</option>
                {initialEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({ev.riverName})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Summary *</label>
              <textarea
                rows={2}
                required
                value={galleryForm.summary}
                onChange={(e) =>
                  setGalleryForm({ ...galleryForm, summary: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Before Photo (JPG/PNG/WebP) *</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setBeforeFile(e.target.files?.[0] ?? null)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">After Photo (JPG/PNG/WebP) *</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setAfterFile(e.target.files?.[0] ?? null)}
                className="input-field"
              />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn-primary">
            Publish Transformation
          </button>
        </form>
      )}

      {/* Existing Events Management List */}
      <div className="space-y-4">
        {filteredEvents.length === 0 ? (
          <div className="surface-card p-8 text-center text-sm text-forest-700">
            No cleaning events match your current filters.
          </div>
        ) : (
          filteredEvents.map((ev) => {
            const st = EVENT_STATUS_STYLES[ev.status] ?? EVENT_STATUS_STYLES.UPCOMING;
            return (
              <div key={ev.id} className="surface-card space-y-4 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <SampleDataBadge isSample={ev.isSample} compact />
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.badge}`}
                      >
                        {st.label}
                      </span>
                      <span className="text-xs font-semibold text-forest-600">
                        {ev.riverName}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-forest-950">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-forest-600">
                      {formatDateTime(ev.eventDate)} · {ev.meetingPoint} ·{" "}
                      {ev.registrations.length}/{ev.maxVolunteers} registered
                    </p>
                  </div>

                  {/* Waste Logging, Status & Delete Controls */}
                  <div className="flex flex-wrap items-end gap-2 rounded-xl border border-forest-100 bg-forest-50/60 p-3">
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-forest-700">
                        <Scale className="h-3 w-3" />
                        Actual Waste (kg)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={wasteInputs[ev.id] ?? 0}
                        onChange={(e) =>
                          setWasteInputs({
                            ...wasteInputs,
                            [ev.id]: Number(e.target.value),
                          })
                        }
                        className="input-field !w-28 !py-1.5 text-xs"
                      />
                    </div>

                    {ev.status === "UPCOMING" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleUpdateEventStatus(ev.id, "ONGOING")}
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Start
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleUpdateEventStatus(ev.id, "COMPLETED")}
                      className="btn-primary !py-2 !px-3 !text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Completed
                    </button>

                    {ev.status !== "CANCELLED" && ev.status !== "COMPLETED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleUpdateEventStatus(ev.id, "CANCELLED")}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}

                    {confirmDeleteId === ev.id ? (
                      <span className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs">
                        <span className="font-bold text-rose-900">Delete event?</span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteEvent(ev.id)}
                          className="font-bold text-rose-700 underline"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-forest-700"
                        >
                          Keep
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmDeleteId(ev.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {/* Volunteer Attendance Roster */}
                <div className="border-t border-forest-100 pt-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-forest-700">
                    Registered Volunteers &amp; Field Attendance ({ev.registrations.length})
                  </p>
                  {ev.registrations.length === 0 ? (
                    <p className="text-xs text-forest-500">
                      No volunteers registered for this cleanup yet.
                    </p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {ev.registrations.map((reg) => (
                        <div
                          key={reg.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-forest-100 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-forest-950">
                              {reg.user.name}
                            </p>
                            <p className="truncate text-[11px] text-forest-600">
                              {reg.attendanceStatus} · {reg.hoursContributed}h ·{" "}
                              {formatKg(ev.actualWasteCollectedKg)} team total
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleMarkAttendance(
                                  ev.id,
                                  reg.id,
                                  "ATTENDED",
                                  ev.durationHours
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-limeflow-200 px-2.5 py-1 font-bold text-forest-950 hover:bg-limeflow-300"
                            >
                              <UserCheck className="h-3 w-3" />
                              Attended
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleMarkAttendance(ev.id, reg.id, "NO_SHOW", 0)
                              }
                              className="rounded-lg border border-forest-200 px-2 py-1 font-medium text-forest-700 hover:bg-forest-50"
                            >
                              No-show
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
