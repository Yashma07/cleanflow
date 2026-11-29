import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ReportFormClient } from "@/components/features/ReportFormClient";
import { PollutionMarkersMap } from "@/components/maps/LocationPickerMap";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import { REPORT_STATUS_STYLES, SEVERITY_STYLES, formatDate } from "@/lib/formatters";

export const dynamic = "force-dynamic";

export default async function ReportPollutionPage() {
  const [currentUser, verifiedReports] = await Promise.all([
    getCurrentUser(),
    prisma.pollutionReport.findMany({
      where: {
        status: { in: ["VERIFIED", "SCHEDULED", "CLEANED"] },
      },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  const mapMarkers = verifiedReports.map((r) => {
    const st = REPORT_STATUS_STYLES[r.status] ?? REPORT_STATUS_STYLES.VERIFIED;
    const code = r.trackingCode || r.id;
    return {
      id: r.id,
      title: r.title,
      subtitle: `${r.riverName} · ${r.locationLabel}`,
      latitude: r.latitude,
      longitude: r.longitude,
      badge: `${st.label} (${code})`,
      href: `/track?code=${encodeURIComponent(code)}`,
      color: st.markerColor,
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-limeflow-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-900">
            Community Reporting
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            Report River Pollution
          </h1>
          <p className="mt-2 text-base text-forest-700">
            Spotted plastic buildup, illegal dumping, or polluted runoff? Upload a photo
            and pin the exact location so coordinators can dispatch a physical cleanup team.
          </p>
        </div>

        <Link href="/track" className="btn-secondary !text-xs">
          Already Submitted? Track Report ID
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <ReportFormClient
            isLoggedIn={Boolean(currentUser)}
            defaultName={currentUser?.name}
            defaultEmail={currentUser?.email}
          />
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="surface-card p-5">
            <h2 className="font-display text-lg font-bold text-forest-950">
              Reported River Locations Map
            </h2>
            <p className="mb-3 text-xs text-forest-600">
              Click any pin to view report status and tracking link. Pending submissions
              appear here after coordinator review.
            </p>
            <PollutionMarkersMap markers={mapMarkers} heightClass="h-64" />
            <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold text-forest-700">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1896a3]" />
                Under Review
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7ac618]" />
                Action Planned
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1c593c]" />
                Resolved
              </span>
            </div>
          </div>

          <div className="surface-card p-5">
            <h2 className="mb-3 font-display text-lg font-bold text-forest-950">
              Recent Verified &amp; Resolved Reports
            </h2>
            {verifiedReports.length === 0 ? (
              <p className="text-sm text-forest-600">
                No verified reports yet. Submit the first report on the left!
              </p>
            ) : (
              <div className="space-y-3">
                {verifiedReports.slice(0, 5).map((report) => {
                  const statusStyle =
                    REPORT_STATUS_STYLES[report.status] ??
                    REPORT_STATUS_STYLES.VERIFIED;
                  const sevStyle =
                    SEVERITY_STYLES[report.severity] ?? SEVERITY_STYLES.MEDIUM;
                  const code = report.trackingCode || report.id;
                  return (
                    <Link
                      key={report.id}
                      href={`/track?code=${encodeURIComponent(code)}`}
                      className="flex gap-3 rounded-xl border border-forest-100 p-3 transition hover:border-forest-300 hover:bg-forest-50/40"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={report.imageUrl}
                        alt={report.title}
                        className="h-16 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <SampleDataBadge isSample={report.isSample} compact />
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyle.badge}`}
                          >
                            {statusStyle.label}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${sevStyle.badge}`}
                          >
                            {sevStyle.label}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold text-forest-950">
                          {report.title}
                        </p>
                        <p className="text-xs text-forest-600">
                          {report.riverName} · {code} · {formatDate(report.createdAt)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
