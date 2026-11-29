"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, UserPlus, XCircle } from "lucide-react";

interface EventRegisterButtonProps {
  eventId: string;
  isLoggedIn: boolean;
  userRole?: string;
  isRegistered: boolean;
  isFull: boolean;
  eventStatus: string;
}

export function EventRegisterButton({
  eventId,
  isLoggedIn,
  userRole,
  isRegistered,
  isFull,
  eventStatus,
}: EventRegisterButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (eventStatus !== "UPCOMING" && eventStatus !== "ONGOING") {
    return (
      <div className="rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-xs font-semibold text-forest-700">
        Registration is closed because this event is {eventStatus.toLowerCase()}.
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="space-y-2 rounded-xl border border-limeflow-300 bg-limeflow-50 p-4">
        <p className="text-xs font-semibold text-forest-900">
          Sign in or register as a volunteer to reserve your spot on the river team.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/login" className="btn-primary !py-2 !px-4 !text-xs">
            Sign In
          </Link>
          <Link href="/register" className="btn-lime !py-2 !px-4 !text-xs">
            Register as Volunteer
          </Link>
        </div>
      </div>
    );
  }

  if (userRole === "PUBLIC_USER") {
    return (
      <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-xs font-semibold text-amber-900">
          Complete your Volunteer Profile (city &amp; availability) to join physical cleanups.
        </p>
        <Link href="/profile" className="btn-primary !py-2 !px-4 !text-xs">
          Complete Volunteer Profile
        </Link>
      </div>
    );
  }

  async function handleToggleRegistration() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/events/${eventId}/register`, {
        method: isRegistered ? "DELETE" : "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update registration.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while updating registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          {error}
        </p>
      )}
      {isRegistered ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-forest-200 bg-forest-50 px-4 py-2.5 text-sm font-semibold text-forest-800">
            <CheckCircle2 className="h-4 w-4 text-limeflow-600" />
            You are registered
          </span>
          <button
            type="button"
            onClick={handleToggleRegistration}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
          >
            <XCircle className="h-4 w-4" />
            {loading ? "Cancelling..." : "Cancel Spot"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleToggleRegistration}
          disabled={loading || isFull}
          className="btn-lime w-full sm:w-auto"
        >
          <UserPlus className="h-4 w-4" />
          {isFull
            ? "Event at Full Capacity"
            : loading
              ? "Registering..."
              : "Join Physical Cleanup"}
        </button>
      )}
    </div>
  );
}
