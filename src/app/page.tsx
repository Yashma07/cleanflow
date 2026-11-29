import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Droplets,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCleaningAnalytics } from "@/lib/analytics";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import { BeforeAfterSlider } from "@/components/features/BeforeAfterSlider";
import { formatDateTime, formatKg } from "@/lib/formatters";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [analytics, upcomingEvents, featuredTransformations] = await Promise.all([
    getCleaningAnalytics(false),
    prisma.cleaningEvent.findMany({
      where: { status: { in: ["UPCOMING", "ONGOING"] } },
      orderBy: { eventDate: "asc" },
      take: 3,
      include: {
        registrations: {
          where: { attendanceStatus: { not: "CANCELLED" } },
          select: { id: true },
        },
      },
    }),
    prisma.galleryTransformation.findMany({
      orderBy: { cleanedDate: "desc" },
      take: 2,
    }),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(152,223,54,0.18),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(53,141,95,0.28),transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="animate-fade-up lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-forest-700 bg-forest-900/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-limeflow-300">
                <Droplets className="h-3.5 w-3.5" />
                Physical River Cleaning First · Digital Coordination
              </span>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Restore Real Rivers Through{" "}
                <span className="text-limeflow-400">Community Action.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-forest-100 sm:text-lg">
                CLEANFLOW connects people on the riverbank. Report polluted
                waterways with GPS pins and photos, mobilize local volunteer teams,
                and document real physical restoration—without inflated numbers.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link href="/report" className="btn-lime px-6 py-3.5 text-sm">
                  <Camera className="h-4 w-4" />
                  Report River Pollution
                </Link>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 rounded-xl border border-forest-600 bg-forest-900/70 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-limeflow-400 hover:bg-forest-800"
                >
                  Join a Physical Cleanup
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/track"
                  className="inline-flex items-center gap-2 rounded-xl border border-forest-700 bg-forest-950/50 px-5 py-3.5 text-sm font-semibold text-forest-100 transition hover:border-forest-500 hover:text-white"
                >
                  Track Report Status
                </Link>
              </div>
            </div>

            {/* Verified Real-World Impact Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-forest-700/80 bg-forest-900/80 p-6 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-limeflow-300">
                    <ShieldCheck className="h-4 w-4" />
                    Verified Real Impact
                  </span>
                  <span className="rounded-full border border-forest-700 bg-forest-950 px-2.5 py-0.5 text-[11px] text-forest-200">
                    Sample data excluded
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3.5">
                  <div className="rounded-2xl border border-forest-800 bg-forest-950/70 p-4">
                    <p className="text-xs text-forest-300">Waste Removed</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">
                      {formatKg(analytics.totals.totalWasteCollectedKg)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-forest-800 bg-forest-950/70 p-4">
                    <p className="text-xs text-forest-300">Real Cleanups</p>
                    <p className="mt-1 font-display text-2xl font-bold text-limeflow-300">
                      {analytics.totals.completedEvents}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-forest-800 bg-forest-950/70 p-4">
                    <p className="text-xs text-forest-300">Active Volunteers</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">
                      {analytics.totals.activeVolunteers}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-forest-800 bg-forest-950/70 p-4">
                    <p className="text-xs text-forest-300">Real Reports</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">
                      {analytics.totals.totalReports}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-forest-300">
                  We never display fake real-world numbers. Currently{" "}
                  <strong>{analytics.sampleCounts.reports}</strong> sample reports
                  and <strong>{analytics.sampleCounts.events}</strong> sample
                  events exist separately for previewing the platform.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How CLEANFLOW Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
            Field-First Workflow
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-forest-950">
            How Digital Tools Support Real River Cleaning
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: "01",
              title: "Spot & Report",
              desc: "Anyone along a river uploads a photo and pins the exact coordinates on our map.",
              icon: MapPin,
            },
            {
              step: "02",
              title: "Coordinator Triage",
              desc: "Admins verify hazards, confirm gear needs, and convert reports into scheduled cleanups.",
              icon: ShieldCheck,
            },
            {
              step: "03",
              title: "Physical Cleanup",
              desc: "Volunteers register, meet on site, and physically remove and sort waste from the river.",
              icon: Users,
            },
            {
              step: "04",
              title: "Weigh & Document",
              desc: "Real kg removed, volunteer attendance, and Before/After photos are published transparently.",
              icon: Scale,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="surface-card p-6 hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-limeflow-600">
                    STEP {item.step}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-forest-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-700">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upcoming Cleanups */}
      <section className="border-y border-forest-100 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
                Get Into The Field
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-forest-950">
                Upcoming River Cleaning Events
              </h2>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-600"
            >
              View All Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="surface-card mt-8 p-8 text-center text-sm text-forest-700">
              No upcoming events scheduled yet. Submit a pollution report to help
              launch the next cleanup!
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {upcomingEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="surface-card flex flex-col justify-between p-6 hover:border-forest-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
                        {ev.riverName}
                      </span>
                      <SampleDataBadge isSample={ev.isSample} compact />
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-forest-950">
                      {ev.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-forest-700">
                      {ev.description}
                    </p>
                    <div className="mt-4 space-y-1.5 text-xs text-forest-600">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDateTime(ev.eventDate)}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {ev.meetingPoint}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        {ev.registrations.length}/{ev.maxVolunteers} volunteers
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/events/${ev.id}`}
                    className="btn-secondary mt-5 w-full !py-2 text-xs"
                  >
                    Inspect &amp; Join Event
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Before & After */}
      {featuredTransformations.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-forest-600">
                <Sparkles className="h-3.5 w-3.5 text-limeflow-600" />
                Restoration Evidence
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-forest-950">
                Before &amp; After River Transformations
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-600"
            >
              Explore Full Gallery
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-7 md:grid-cols-2">
            {featuredTransformations.map((item) => (
              <BeforeAfterSlider
                key={item.id}
                item={{
                  ...item,
                  cleanedDate: item.cleanedDate.toISOString(),
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-forest-900 px-6 py-12 text-white sm:px-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Ready to turn river awareness into physical cleanup action?
              </h2>
              <p className="mt-2 text-sm text-forest-200 sm:text-base">
                Join local watershed volunteers or flag a polluted stretch of river
                today.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-limeflow-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Free open reporting
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Verified volunteer hours
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Honest cleanup metrics
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className="btn-lime">
                Become a Volunteer
              </Link>
              <Link href="/awareness" className="btn-secondary">
                Safety &amp; Awareness Guide
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
