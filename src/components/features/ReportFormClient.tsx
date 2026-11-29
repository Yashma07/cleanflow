"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Compass,
  MapPin,
  Send,
  AlertTriangle,
} from "lucide-react";
import { LocationPickerMap } from "@/components/maps/LocationPickerMap";

export function ReportFormClient({
  isLoggedIn,
  defaultName,
  defaultEmail,
}: {
  isLoggedIn: boolean;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [riverName, setRiverName] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [wasteType, setWasteType] = useState("PLASTIC");
  const [severity, setSeverity] = useState("MEDIUM");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState(45.5152);
  const [longitude, setLongitude] = useState(-122.6784);
  const [reporterName, setReporterName] = useState(defaultName ?? "");
  const [reporterEmail, setReporterEmail] = useState(defaultEmail ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successId, setSuccessId] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setError("");
    if (!file) {
      setImageFile(null);
      setPreviewUrl(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG, and WebP images are supported.");
      e.target.value = "";
      return;
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleUseGps() {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setLocating(false);
      },
      (geoErr) => {
        if (geoErr.code === 1) {
          setError(
            "Location permission was denied. Allow GPS in browser settings or click directly on the map to pin the river location."
          );
        } else {
          setError(
            "Unable to retrieve GPS position right now. Click directly on the map to set coordinates."
          );
        }
        setLocating(false);
      },
      { timeout: 8000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!imageFile) {
      setError("Please attach a real photo of the pollution site.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("riverName", riverName);
      formData.append("locationLabel", locationLabel);
      formData.append("wasteType", wasteType);
      formData.append("severity", severity);
      formData.append("description", description);
      formData.append("latitude", String(latitude));
      formData.append("longitude", String(longitude));
      formData.append("reporterName", reporterName);
      formData.append("reporterEmail", reporterEmail);
      formData.append("image", imageFile);

      const res = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit report.");
        return;
      }

      setSuccessId(data.report.trackingCode || data.report.id);
      router.refresh();
    } catch {
      setError("Network error while uploading report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (successId) {
    return (
      <div className="surface-card p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-limeflow-200 text-forest-900">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-forest-950">
          Pollution Report Submitted
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-forest-700">
          Thank you for documenting this river site. Save your unique Report Tracking
          Code below to monitor review and cleanup progress:
        </p>
        <div className="mx-auto mt-4 inline-block rounded-xl border border-forest-200 bg-forest-50 px-5 py-2.5 font-mono text-base font-extrabold text-forest-950">
          {successId}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/track?code=${encodeURIComponent(successId)}`}
            className="btn-lime"
          >
            Track Report Status
          </Link>
          <button
            type="button"
            onClick={() => {
              setSuccessId(null);
              setTitle("");
              setDescription("");
              setLocationLabel("");
              setImageFile(null);
              setPreviewUrl(null);
            }}
            className="btn-secondary"
          >
            Submit Another Report
          </button>
          <Link href="/events" className="btn-primary">
            View Upcoming Cleanups
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card space-y-6 p-6 sm:p-8">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="title" className="label-text">
            Report Summary Title *
          </label>
          <input
            id="title"
            type="text"
            required
            minLength={5}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Heavy plastic buildup near Cedar Creek Footbridge"
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="riverName" className="label-text">
            River or Waterway Name *
          </label>
          <input
            id="riverName"
            type="text"
            required
            value={riverName}
            onChange={(e) => setRiverName(e.target.value)}
            placeholder="e.g. Willamette River"
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="locationLabel" className="label-text">
            Nearest Landmark / Access Point *
          </label>
          <input
            id="locationLabel"
            type="text"
            required
            value={locationLabel}
            onChange={(e) => setLocationLabel(e.target.value)}
            placeholder="e.g. North Dock Trailhead"
            className="input-field"
          />
        </div>

        <div>
          <label htmlFor="wasteType" className="label-text">
            Primary Pollution Type *
          </label>
          <select
            id="wasteType"
            value={wasteType}
            onChange={(e) => setWasteType(e.target.value)}
            className="input-field"
          >
            <option value="PLASTIC">Plastic &amp; Packaging</option>
            <option value="MIXED">Mixed Solid Waste</option>
            <option value="INDUSTRIAL">Industrial Runoff / Oil</option>
            <option value="SEWAGE">Sewage / Organic Discharge</option>
            <option value="OTHER">Other Debris</option>
          </select>
        </div>

        <div>
          <label htmlFor="severity" className="label-text">
            Urgency / Severity *
          </label>
          <select
            id="severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="input-field"
          >
            <option value="LOW">Low (Small scattered litter)</option>
            <option value="MEDIUM">Medium (Localized cluster)</option>
            <option value="HIGH">High (Large accumulation blocking flow)</option>
            <option value="CRITICAL">Critical (Hazardous / active runoff)</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className="label-text">
          Site Observations &amp; Access Notes *
        </label>
        <textarea
          id="description"
          rows={4}
          required
          minLength={15}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what waste is visible, riverbank slope/safety conditions, and how volunteers can reach the spot..."
          className="input-field"
        />
      </div>

      {/* Location Map Picker */}
      <div className="space-y-3 rounded-2xl border border-forest-100 bg-forest-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold text-forest-950">
              <MapPin className="h-4 w-4 text-forest-600" />
              Pin Exact River Location
            </p>
            <p className="text-xs text-forest-600">
              Click anywhere on the map or use your device GPS to set coordinates.
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseGps}
            disabled={locating}
            className="btn-secondary !py-1.5 !px-3 !text-xs"
          >
            <Compass className="h-3.5 w-3.5" />
            {locating ? "Locating..." : "Use My GPS"}
          </button>
        </div>

        <LocationPickerMap
          latitude={latitude}
          longitude={longitude}
          onSelectLocation={(lat, lng) => {
            setLatitude(lat);
            setLongitude(lng);
          }}
        />

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="label-text">Latitude</label>
            <input
              type="number"
              step="0.000001"
              min={-90}
              max={90}
              value={latitude}
              onChange={(e) => setLatitude(Number(e.target.value))}
              className="input-field !py-1.5 font-mono text-xs"
            />
          </div>
          <div>
            <label className="label-text">Longitude</label>
            <input
              type="number"
              step="0.000001"
              min={-180}
              max={180}
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value))}
              className="input-field !py-1.5 font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* Photo Upload */}
      <div>
        <label className="label-text">Upload Site Photo (JPG, PNG, WebP · Max 5 MB) *</label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest-200 bg-forest-50/40 p-6 text-center transition hover:border-forest-400 hover:bg-forest-50">
          <Camera className="h-7 w-7 text-forest-600" />
          <span className="mt-2 text-sm font-semibold text-forest-900">
            {imageFile ? imageFile.name : "Click to choose a photo from your phone or computer"}
          </span>
          <span className="mt-1 text-xs text-forest-600">
            Photos help coordinators confirm cleanup gear needed
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {previewUrl && (
          <div className="mt-3 overflow-hidden rounded-xl border border-forest-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Selected pollution report preview"
              className="max-h-56 w-full object-cover"
            />
          </div>
        )}
      </div>

      {!isLoggedIn && (
        <div className="grid gap-4 rounded-2xl border border-forest-100 bg-forest-50/40 p-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Your Name (Optional)</label>
            <input
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="Community Spotter"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Contact Email (Optional)</label>
            <input
              type="email"
              value={reporterEmail}
              onChange={(e) => setReporterEmail(e.target.value)}
              placeholder="For follow-up questions"
              className="input-field"
            />
          </div>
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn-lime w-full py-3 text-base">
        <Send className="h-4 w-4" />
        {submitting ? "Uploading Report..." : "Submit Pollution Report"}
      </button>
    </form>
  );
}
