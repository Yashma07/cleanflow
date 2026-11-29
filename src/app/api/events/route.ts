import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { requireAdmin } from "@/lib/rbac";
import { eventCreateSchema } from "@/lib/validators/schemas";
import { createInAppNotification } from "@/lib/notifications";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    const events = await prisma.cleaningEvent.findMany({
      orderBy: { eventDate: "asc" },
      include: {
        organizer: { select: { id: true, name: true } },
        report: {
          select: { id: true, title: true, severity: true, wasteType: true },
        },
        registrations: {
          where: { attendanceStatus: { not: "CANCELLED" } },
          select: { id: true, userId: true, attendanceStatus: true },
        },
      },
    });

    const formatted = events.map((ev) => ({
      ...ev,
      registeredCount: ev.registrations.length,
      isUserRegistered: currentUser
        ? ev.registrations.some((r) => r.userId === currentUser.id)
        : false,
    }));

    return NextResponse.json({ events: formatted });
  } catch (error) {
    console.error("Fetch events error:", error);
    return NextResponse.json(
      { error: "Unable to load cleaning events." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = eventCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid event details",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const reportId = data.reportId && data.reportId.length > 0 ? data.reportId : null;
    let linkedReporterId: string | null = null;
    let linkedReporterEmail: string | null = null;
    let linkedReportCode: string | null = null;

    if (reportId) {
      const linkedReport = await prisma.pollutionReport.findUnique({
        where: { id: reportId },
        include: { cleaningEvent: true },
      });
      if (!linkedReport) {
        return NextResponse.json(
          { error: "Linked pollution report was not found." },
          { status: 404 }
        );
      }
      if (linkedReport.cleaningEvent) {
        return NextResponse.json(
          { error: "A cleanup event is already scheduled for this report." },
          { status: 409 }
        );
      }
      linkedReporterId = linkedReport.reporterId;
      linkedReporterEmail = linkedReport.reporterEmail;
      linkedReportCode = linkedReport.trackingCode || linkedReport.id;
    }

    const event = await prisma.$transaction(async (tx) => {
      const created = await tx.cleaningEvent.create({
        data: {
          title: data.title,
          description: data.description,
          riverName: data.riverName,
          meetingPoint: data.meetingPoint,
          latitude: data.latitude,
          longitude: data.longitude,
          eventDate: new Date(data.eventDate),
          durationHours: data.durationHours,
          maxVolunteers: data.maxVolunteers,
          safetyNotes: data.safetyNotes || null,
          equipmentList: data.equipmentList || null,
          reportId,
          organizerId: auth.user.id,
          isSample: false,
        },
      });

      if (reportId) {
        await tx.pollutionReport.update({
          where: { id: reportId },
          data: { status: "SCHEDULED" },
        });
      }

      return created;
    });

    if (linkedReporterId && linkedReportCode) {
      await createInAppNotification({
        userId: linkedReporterId,
        type: "REPORT_STATUS",
        title: "Cleanup scheduled for your report",
        message: `Action Planned: "${event.title}" has been scheduled to clean ${event.riverName}.`,
        linkUrl: `/events/${event.id}`,
        emailRecipient: linkedReporterEmail || undefined,
      });
    }

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    console.error("Create event error:", error);
    return NextResponse.json(
      { error: "Unable to create cleaning event." },
      { status: 500 }
    );
  }
}
