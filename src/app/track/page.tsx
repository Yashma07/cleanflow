import { prisma } from "@/lib/db";
import { TrackReportClient } from "@/components/features/TrackReportClient";

export const dynamic = "force-dynamic";

export default async function TrackReportPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const sampleReports = await prisma.pollutionReport.findMany({
    where: { isSample: true, trackingCode: { not: null } },
    select: { trackingCode: true, title: true },
    take: 2,
  });

  const sampleHints = sampleReports
    .filter((r) => Boolean(r.trackingCode))
    .map((r) => ({ code: r.trackingCode as string, title: r.title }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="inline-block rounded-full bg-limeflow-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-900">
        Report Lifecycle Tracker
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
        Track Pollution Report Status
      </h1>
      <p className="mt-2 text-base text-forest-700">
        Enter your unique CLEANFLOW Report ID or tracking code to check whether a
        river site is Pending, Under Review, Action Planned, or Resolved.
      </p>

      <div className="mt-8">
        <TrackReportClient initialCode={code} sampleHints={sampleHints} />
      </div>
    </div>
  );
}
