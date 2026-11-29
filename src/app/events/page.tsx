import Link from "next/link";
import { Calendar, Clock, MapPin, Users, ArrowRight, Scale } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import { PollutionMarkersMap } from "@/components/maps/LocationPickerMap";
import { EVENT_STATUS_STYLES, formatDateTime, formatKg } from "@/lib/formatters";

export const dynamic = "force-dynamic";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeFilter =
    status && ["UPCOMING", "COMPLETED"].includes(status) ? status : "ALL";

  const [currentUser, events] = await Promise.all([
    getCurrentUser(),
    prisma.cleaningEvent.findMany({
      where:
        activeFilter === "ALL"
          ? {}
          : activeFilter === "UPCOMING"
            ? { status: { in: ["UPCOMING", "ONGOING"] } }
            : { status: "COMPLETED" },
      orderBy: { eventDate: "asc" },
      include: {
        registrations: {
          where: { attendanceStatus: { not: "CANCELLED" } },
          select: { id: true, userId: true },
        },
      },
    }),
  ]);

  const upcomingEvents = events.filter(
    (e) => e.status === "UPCOMING" || e.status === "ONGOING"
  );
  const completedOrPastEvents = events.filter(
    (e) => e.status === "COMPLETED" || e.status === "CANCELLED"
  );

  const markers = events.map((ev) => ({
    id: ev.id,
    title: ev.title,
    subtitle: `${ev.riverName} · ${ev.meetingPoint}`,
    latitude: ev.latitude,
    longitude: ev.longitude,
    badge: EVENT_STATUS_STYLES[ev.status]?.label ?? ev.status,
    href: `/events/${ev.id}`,
    color:
      ev.status === "COMPLETED"
        ? ("forest" as const)
        : ev.status === "CANCELLED"
          ? ("rose" as const)
          : ("lime" as const),
  }));

  function renderEventGrid(list: typeof events) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {list.map((ev) => {
          const spotsTaken = ev.registrations.length;
          const isRegistered = currentUser
            ? ev.registrations.some((r) => r.userId === currentUser.id)
            : false;
          const statusStyle =
            EVENT_STATUS_STYLES[ev.status] ?? EVENT_STATUS_STYLES.UPCOMING;

          return (
            <article
              key={ev.id}
              className="surface-card flex flex-col justify-between p-6 hover:border-forest-300"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle.badge}`}
                  >
                    {statusStyle.label}
                  </span>
                  <SampleDataBadge isSample={ev.isSample} compact />
                </div>

                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-forest-600">
                  {ev.riverName}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-forest-950">
                  {ev.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm text-forest-700">
                  {ev.description}
                </p>

                <div className="mt-4 space-y-2 border-t border-forest-100 pt-4 text-xs text-forest-700">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-forest-500" />
                    {formatDateTime(ev.eventDate)}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-forest-500" />
                    {ev.meetingPoint}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-forest-500" />
                    Duration: {ev.durationHours} hours
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-forest-500" />
                    {spotsTaken} / {ev.maxVolunteers} volunteers registered
                  </p>
                  {ev.status === "COMPLETED" && (
                    <p className="flex items-center gap-2 font-semibold text-forest-900">
                      <Scale className="h-3.5 w-3.5 text-limeflow-600" />
                      {formatKg(ev.actualWasteCollectedKg)} collected
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-forest-100 pt-4">
                {isRegistered ? (
                  <span className="text-xs font-bold text-forest-700">
                    Registered
                  </span>
                ) : (
                  <span className="text-xs text-forest-500">
                    {Math.max(0, ev.maxVolunteers - spotsTaken)} spots left
                  </span>
                )}
                <Link
                  href={`/events/${ev.id}`}
                  className="inline-flex items-center gap-1 text-sm font-bold text-forest-800 hover:text-forest-600"
                >
                  Details &amp; Join
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-limeflow-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-900">
            Field Operations
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            Physical River Cleaning Events
          </h1>
          <p className="mt-2 max-w-2xl text-base text-forest-700">
            Planned cleanups are clearly separated from completed restoration drives.
            Join an upcoming team or inspect completed results.
          </p>
        </div>

        <div className="flex rounded-xl border border-forest-200 bg-white p-1 text-xs font-semibold">
          {[
            { key: "ALL", label: "All Events" },
            { key: "UPCOMING", label: "Upcoming" },
            { key: "COMPLETED", label: "Completed" },
          ].map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === "ALL" ? "/events" : `/events?status=${tab.key}`}
              className={`rounded-lg px-3.5 py-2 transition ${
                activeFilter === tab.key
                  ? "bg-forest-800 text-white"
                  : "text-forest-700 hover:bg-forest-50"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {markers.length > 0 && (
        <div className="surface-card mt-8 p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-forest-700">
            Cleanup Meeting Points Map
          </p>
          <PollutionMarkersMap markers={markers} heightClass="h-64" />
        </div>
      )}

      {events.length === 0 ? (
        <div className="surface-card mt-8 p-10 text-center">
          <p className="text-base font-semibold text-forest-900">
            No cleanup events found for this filter.
          </p>
          <p className="mt-1 text-sm text-forest-600">
            Check back soon or report a polluted riverbank so coordinators can schedule a
            new cleanup.
          </p>
          <Link href="/report" className="btn-primary mt-5">
            Report Pollution
          </Link>
        </div>
      ) : activeFilter === "ALL" ? (
        <div className="mt-10 space-y-12">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-forest-950">
                Planned &amp; Upcoming Cleaning Drives ({upcomingEvents.length})
              </h2>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-forest-200 bg-white p-6 text-sm text-forest-600">
                No upcoming cleanup drives scheduled right now.
              </p>
            ) : (
              renderEventGrid(upcomingEvents)
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-forest-950">
                Completed &amp; Past Cleaning Drives ({completedOrPastEvents.length})
              </h2>
            </div>
            {completedOrPastEvents.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-forest-200 bg-white p-6 text-sm text-forest-600">
                No completed cleanup drives recorded yet.
              </p>
            ) : (
              renderEventGrid(completedOrPastEvents)
            )}
          </section>
        </div>
      ) : (
        <div className="mt-8">{renderEventGrid(events)}</div>
      )}
    </div>
  );
}
