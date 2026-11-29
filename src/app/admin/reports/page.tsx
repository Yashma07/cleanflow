import { prisma } from "@/lib/db";
import { AdminReportsClient } from "@/components/features/AdminReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const reports = await prisma.pollutionReport.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      cleaningEvent: {
        select: { id: true, title: true },
      },
    },
  });

  const serialized = reports.map((r) => ({
    ...r,
    trackingCode: r.trackingCode ?? null,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-forest-950">
          Pollution Report Management
        </h2>
        <p className="text-sm text-forest-700">
          Review incoming citizen reports, verify hazards, and dispatch physical cleanup
          events directly from verified pins.
        </p>
      </div>

      <AdminReportsClient initialReports={serialized} />
    </div>
  );
}
