import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileWarning,
  Scale,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCleaningAnalytics } from "@/lib/analytics";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import { REPORT_STATUS_STYLES, formatDate, formatKg } from "@/lib/formatters";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [analytics, pendingReportsCount, pendingReports, upcomingEvents] =
    await Promise.all([
      getCleaningAnalytics(false),
      prisma.pollutionReport.count({
        where: { status: "PENDING", isSample: false },
      }),
      prisma.pollutionReport.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.cleaningEvent.findMany({
        where: { status: { in: ["UPCOMING", "ONGOING"] } },
        orderBy: { eventDate: "asc" },
        take: 5,
        include: {
          _count: { select: { registrations: true } },
        },
      }),
    ]);

  return (
    <div className="space-y-8">
      {/* Real Verified Metrics Overview */}
      <div className="rounded-2xl border border-forest-200 bg-forest-900 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-limeflow-300">
              Verified Real-World Metrics (Sample Data Excluded)
            </p>
            <p className="mt-1 text-xs text-forest-200">
              Counters reflect genuine community reports, events, and waste weighed on site.
            </p>
          </div>
          <Link href="/admin/analytics" className="btn-lime !py-2 !px-4 !text-xs">
            Charts &amp; Analytics
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-forest-700 bg-forest-950/60 p-4">
            <p className="flex items-center justify-between text-xs text-forest-300">
              <span>Total Pollution Reports</span>
              <FileWarning className="h-4 w-4 text-limeflow-300" />
            </p>
            <p className="mt-2 font-display text-3xl font-bold">
              {analytics.totals.totalReports}
            </p>
          </div>

          <div className="rounded-xl border border-forest-700 bg-forest-950/60 p-4">
            <p className="flex items-center justify-between text-xs text-forest-300">
              <span>Pending Reports</span>
              <Clock className="h-4 w-4 text-amber-300" />
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-amber-300">
              {pendingReportsCount}
            </p>
          </div>

          <div className="rounded-xl border border-forest-700 bg-forest-950/60 p-4">
            <p className="flex items-center justify-between text-xs text-forest-300">
              <span>Resolved Reports</span>
              <CheckCircle2 className="h-4 w-4 text-limeflow-300" />
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-limeflow-300">
              {analytics.totals.cleanedReports}
            </p>
          </div>

          <div className="rounded-xl border border-forest-700 bg-forest-950/60 p-4">
            <p className="flex items-center justify-between text-xs text-forest-300">
              <span>Registered Volunteers</span>
              <Users className="h-4 w-4 text-limeflow-300" />
            </p>
            <p className="mt-2 font-display text-3xl font-bold">
              {analytics.totals.activeVolunteers}
            </p>
          </div>

          <div className="rounded-xl border border-forest-700 bg-forest-950/60 p-4">
            <p className="flex items-center justify-between text-xs text-forest-300">
              <span>Upcoming Events</span>
              <Calendar className="h-4 w-4 text-limeflow-300" />
            </p>
            <p className="mt-2 font-display text-3xl font-bold">
              {analytics.totals.upcomingEvents}
            </p>
          </div>

          <div className="rounded-xl border border-forest-700 bg-forest-950/60 p-4">
            <p className="flex items-center justify-between text-xs text-forest-300">
              <span>Completed Cleanups</span>
              <AlertCircle className="h-4 w-4 text-limeflow-300" />
            </p>
            <p className="mt-2 font-display text-3xl font-bold">
              {analytics.totals.completedEvents}
            </p>
          </div>

          <div className="rounded-xl border border-forest-700 bg-forest-950/60 p-4 sm:col-span-2">
            <p className="flex items-center justify-between text-xs text-forest-300">
              <span>Measured Waste Collected (Actual Events Only)</span>
              <Scale className="h-4 w-4 text-limeflow-300" />
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-limeflow-300">
              {formatKg(analytics.totals.totalWasteCollectedKg)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Triage Queue */}
        <div className="surface-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-forest-950">
              Pending Pollution Reports ({pendingReports.length})
            </h2>
            <Link
              href="/admin/reports"
              className="text-xs font-bold text-forest-700 underline"
            >
              Manage All Reports
            </Link>
          </div>

          {pendingReports.length === 0 ? (
            <div className="rounded-xl border border-dashed border-forest-200 bg-forest-50/50 p-6 text-center text-sm text-forest-700">
              No pending reports waiting for review.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingReports.map((report) => {
                const st =
                  REPORT_STATUS_STYLES[report.status] ?? REPORT_STATUS_STYLES.PENDING;
                return (
                  <div
                    key={report.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-forest-100 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-forest-950">
                        {report.title}
                      </p>
                      <p className="text-xs text-forest-600">
                        {report.riverName} · {report.trackingCode || report.id} ·{" "}
                        {formatDate(report.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <SampleDataBadge isSample={report.isSample} compact />
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.badge}`}
                      >
                        {st.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming Events */}
        <div className="surface-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-forest-950">
              Active &amp; Upcoming Cleanups
            </h2>
            <Link
              href="/admin/events"
              className="text-xs font-bold text-forest-700 underline"
            >
              Create / Manage Events
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-forest-200 bg-forest-50/50 p-6 text-center text-sm text-forest-700">
              No upcoming events scheduled yet.
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-forest-100 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-forest-950">
                      {ev.title}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-forest-600">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(ev.eventDate)} · {ev._count.registrations}/
                      {ev.maxVolunteers} signed up
                    </p>
                  </div>
                  <SampleDataBadge isSample={ev.isSample} compact />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
