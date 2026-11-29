import { prisma } from "@/lib/db";

export interface AnalyticsSummary {
  includeSample: boolean;
  totals: {
    totalReports: number;
    verifiedOrCleanedReports: number;
    cleanedReports: number;
    totalEvents: number;
    completedEvents: number;
    upcomingEvents: number;
    activeVolunteers: number;
    totalWasteCollectedKg: number;
    totalVolunteerHours: number;
  };
  sampleCounts: {
    reports: number;
    events: number;
    transformations: number;
  };
  reportsByStatus: Array<{ status: string; count: number }>;
  reportsByWasteType: Array<{ wasteType: string; count: number }>;
  wasteByRiver: Array<{ riverName: string; wasteKg: number; eventsCount: number }>;
  monthlyProgress: Array<{ month: string; wasteKg: number; eventsCompleted: number }>;
}

export async function getCleaningAnalytics(
  includeSample = false
): Promise<AnalyticsSummary> {
  const sampleFilter = includeSample ? {} : { isSample: false };

  const [
    reports,
    events,
    activeVolunteers,
    attendedRegistrations,
    sampleReportsCount,
    sampleEventsCount,
    sampleGalleryCount,
  ] = await Promise.all([
    prisma.pollutionReport.findMany({
      where: sampleFilter,
      select: { id: true, status: true, wasteType: true, riverName: true },
    }),
    prisma.cleaningEvent.findMany({
      where: sampleFilter,
      select: {
        id: true,
        status: true,
        riverName: true,
        actualWasteCollectedKg: true,
        eventDate: true,
      },
    }),
    prisma.user.count({
      where: {
        role: "VOLUNTEER",
        isActive: true,
      },
    }),
    prisma.eventRegistration.findMany({
      where: {
        attendanceStatus: "ATTENDED",
        event: sampleFilter,
      },
      select: { hoursContributed: true },
    }),
    prisma.pollutionReport.count({ where: { isSample: true } }),
    prisma.cleaningEvent.count({ where: { isSample: true } }),
    prisma.galleryTransformation.count({ where: { isSample: true } }),
  ]);

  const statusCounts = new Map<string, number>();
  const wasteTypeCounts = new Map<string, number>();

  for (const r of reports) {
    statusCounts.set(r.status, (statusCounts.get(r.status) ?? 0) + 1);
    wasteTypeCounts.set(r.wasteType, (wasteTypeCounts.get(r.wasteType) ?? 0) + 1);
  }

  const riverMap = new Map<string, { wasteKg: number; eventsCount: number }>();
  const monthMap = new Map<string, { wasteKg: number; eventsCompleted: number }>();

  let totalWasteCollectedKg = 0;
  let completedEvents = 0;
  let upcomingEvents = 0;

  for (const ev of events) {
    if (ev.status === "COMPLETED") {
      completedEvents += 1;
      totalWasteCollectedKg += ev.actualWasteCollectedKg;

      const riverEntry = riverMap.get(ev.riverName) ?? { wasteKg: 0, eventsCount: 0 };
      riverEntry.wasteKg += ev.actualWasteCollectedKg;
      riverEntry.eventsCount += 1;
      riverMap.set(ev.riverName, riverEntry);

      const monthKey = new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
      }).format(ev.eventDate);
      const monthEntry = monthMap.get(monthKey) ?? { wasteKg: 0, eventsCompleted: 0 };
      monthEntry.wasteKg += ev.actualWasteCollectedKg;
      monthEntry.eventsCompleted += 1;
      monthMap.set(monthKey, monthEntry);
    } else if (ev.status === "UPCOMING" || ev.status === "ONGOING") {
      upcomingEvents += 1;
    }
  }

  const totalVolunteerHours = attendedRegistrations.reduce(
    (sum, item) => sum + item.hoursContributed,
    0
  );

  return {
    includeSample,
    totals: {
      totalReports: reports.length,
      verifiedOrCleanedReports: reports.filter((r) =>
        ["VERIFIED", "SCHEDULED", "CLEANED"].includes(r.status)
      ).length,
      cleanedReports: reports.filter((r) => r.status === "CLEANED").length,
      totalEvents: events.length,
      completedEvents,
      upcomingEvents,
      activeVolunteers,
      totalWasteCollectedKg: Math.round(totalWasteCollectedKg * 10) / 10,
      totalVolunteerHours: Math.round(totalVolunteerHours * 10) / 10,
    },
    sampleCounts: {
      reports: sampleReportsCount,
      events: sampleEventsCount,
      transformations: sampleGalleryCount,
    },
    reportsByStatus: Array.from(statusCounts.entries()).map(([status, count]) => ({
      status,
      count,
    })),
    reportsByWasteType: Array.from(wasteTypeCounts.entries()).map(
      ([wasteType, count]) => ({
        wasteType,
        count,
      })
    ),
    wasteByRiver: Array.from(riverMap.entries()).map(([riverName, stats]) => ({
      riverName,
      wasteKg: Math.round(stats.wasteKg * 10) / 10,
      eventsCount: stats.eventsCount,
    })),
    monthlyProgress: Array.from(monthMap.entries()).map(([month, stats]) => ({
      month,
      wasteKg: Math.round(stats.wasteKg * 10) / 10,
      eventsCompleted: stats.eventsCompleted,
    })),
  };
}
