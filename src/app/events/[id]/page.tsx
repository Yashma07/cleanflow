import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  ShieldAlert,
  Users,
  Wrench,
  Scale,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import { PollutionMarkersMap } from "@/components/maps/LocationPickerMap";
import { EventRegisterButton } from "@/components/features/EventRegisterButton";
import { EVENT_STATUS_STYLES, formatDateTime, formatKg } from "@/lib/formatters";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [currentUser, event] = await Promise.all([
    getCurrentUser(),
    prisma.cleaningEvent.findUnique({
      where: { id },
      include: {
        organizer: { select: { name: true } },
        report: true,
        registrations: {
          where: { attendanceStatus: { not: "CANCELLED" } },
          include: {
            user: { select: { id: true, name: true } },
          },
        },
      },
    }),
  ]);

  if (!event) {
    notFound();
  }

  const isRegistered = currentUser
    ? event.registrations.some((r) => r.userId === currentUser.id)
    : false;
  const isFull = event.registrations.length >= event.maxVolunteers;
  const statusStyle = EVENT_STATUS_STYLES[event.status] ?? EVENT_STATUS_STYLES.UPCOMING;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cleaning Events
      </Link>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <div className="surface-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle.badge}`}
              >
                {statusStyle.label}
              </span>
              <SampleDataBadge isSample={event.isSample} />
            </div>

            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-forest-600">
              {event.riverName}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-forest-950">
              {event.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-forest-700">
              {event.description}
            </p>

            <div className="mt-6 grid gap-3 rounded-2xl border border-forest-100 bg-forest-50/50 p-4 text-sm text-forest-800 sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-forest-600" />
                {formatDateTime(event.eventDate)}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-forest-600" />
                {event.durationHours} hours
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-forest-600" />
                {event.meetingPoint}
              </p>
              <p className="flex items-center gap-2">
                <Users className="h-4 w-4 text-forest-600" />
                {event.registrations.length} / {event.maxVolunteers} volunteers
              </p>
              {event.status === "COMPLETED" && (
                <p className="flex items-center gap-2 font-bold text-forest-950 sm:col-span-2">
                  <Scale className="h-4 w-4 text-limeflow-600" />
                  Actual Waste Collected: {formatKg(event.actualWasteCollectedKg)}
                </p>
              )}
            </div>

            <div className="mt-6">
              <EventRegisterButton
                eventId={event.id}
                isLoggedIn={Boolean(currentUser)}
                userRole={currentUser?.role}
                isRegistered={isRegistered}
                isFull={isFull}
                eventStatus={event.status}
              />
            </div>
          </div>

          {(event.safetyNotes || event.equipmentList) && (
            <div className="surface-card space-y-4 p-6">
              {event.safetyNotes && (
                <div>
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950">
                    <ShieldAlert className="h-5 w-5 text-amber-600" />
                    Safety Guidelines
                  </h2>
                  <p className="mt-1.5 text-sm text-forest-700">{event.safetyNotes}</p>
                </div>
              )}
              {event.equipmentList && (
                <div>
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950">
                    <Wrench className="h-5 w-5 text-forest-600" />
                    Equipment &amp; Supplies
                  </h2>
                  <p className="mt-1.5 text-sm text-forest-700">{event.equipmentList}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="surface-card p-5">
            <h2 className="mb-3 font-display text-lg font-bold text-forest-950">
              Meeting Point Map
            </h2>
            <PollutionMarkersMap
              markers={[
                {
                  id: event.id,
                  title: event.meetingPoint,
                  subtitle: event.riverName,
                  latitude: event.latitude,
                  longitude: event.longitude,
                  badge: event.status,
                  color: "lime",
                },
              ]}
              heightClass="h-64"
            />
            <p className="mt-2 font-mono text-xs text-forest-600">
              Coordinates: {event.latitude.toFixed(4)}, {event.longitude.toFixed(4)} ·
              Organizer: {event.organizer.name}
            </p>
          </div>

          {event.report && (
            <div className="surface-card p-5">
              <h2 className="font-display text-lg font-bold text-forest-950">
                Triggered From Pollution Report
              </h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={event.report.imageUrl}
                alt={event.report.title}
                className="mt-3 h-40 w-full rounded-xl object-cover"
              />
              <p className="mt-3 text-sm font-semibold text-forest-950">
                {event.report.title}
              </p>
              <p className="mt-1 text-xs text-forest-600">
                {event.report.locationLabel} · Severity: {event.report.severity}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
