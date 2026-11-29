import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { requireAdmin } from "@/lib/rbac";
import { eventUpdateSchema } from "@/lib/validators/schemas";
import { recalculateVolunteerImpact } from "@/lib/volunteer-stats";
import { createInAppNotification } from "@/lib/notifications";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();
    const isAdmin = currentUser?.role === "ADMIN";

    const event = await prisma.cleaningEvent.findUnique({
      where: { id },
      include: {
        organizer: { select: { id: true, name: true } },
        report: true,
        registrations: {
          where: isAdmin ? {} : { attendanceStatus: { not: "CANCELLED" } },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: isAdmin,
                volunteerProfile: { select: { city: true, skills: true } },
              },
            },
          },
          orderBy: { registeredAt: "asc" },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    return NextResponse.json({ event });
  } catch (error) {
    console.error("Get event error:", error);
    return NextResponse.json({ error: "Unable to load event." }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = eventUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event update" },
        { status: 400 }
      );
    }

    const existing = await prisma.cleaningEvent.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const ev = await tx.cleaningEvent.update({
        where: { id },
        data: parsed.data,
      });

      if (parsed.data.status === "COMPLETED" && ev.reportId) {
        await tx.pollutionReport.update({
          where: { id: ev.reportId },
          data: { status: "CLEANED" },
        });
      }

      if (parsed.data.actualWasteCollectedKg !== undefined) {
        const attendees = await tx.eventRegistration.findMany({
          where: { eventId: id, attendanceStatus: "ATTENDED" },
          select: { userId: true },
        });
        for (const attendee of attendees) {
          await recalculateVolunteerImpact(tx, attendee.userId);
        }
      }

      return ev;
    });

    if (
      parsed.data.status &&
      parsed.data.status !== existing.status &&
      (parsed.data.status === "COMPLETED" || parsed.data.status === "CANCELLED")
    ) {
      const participants = await prisma.eventRegistration.findMany({
        where: { eventId: id, attendanceStatus: { not: "CANCELLED" } },
        select: { userId: true, user: { select: { email: true } } },
      });

      const statusText =
        parsed.data.status === "COMPLETED"
          ? `marked Completed (${updated.actualWasteCollectedKg} kg collected)`
          : "Cancelled";

      await Promise.all(
        participants.map((p) =>
          createInAppNotification({
            userId: p.userId,
            type: "EVENT_UPDATE",
            title: `Cleanup event ${parsed.data.status === "COMPLETED" ? "completed" : "cancelled"}`,
            message: `"${updated.title}" has been ${statusText}.`,
            linkUrl: `/events/${updated.id}`,
            emailRecipient: p.user.email,
          })
        )
      );

      if (parsed.data.status === "COMPLETED" && updated.reportId) {
        const linked = await prisma.pollutionReport.findUnique({
          where: { id: updated.reportId },
          select: { reporterId: true, reporterEmail: true, trackingCode: true, id: true, title: true },
        });
        if (linked?.reporterId) {
          const code = linked.trackingCode || linked.id;
          await createInAppNotification({
            userId: linked.reporterId,
            type: "REPORT_STATUS",
            title: "Reported pollution site Resolved",
            message: `Good news! "${linked.title}" (${code}) has been physically cleaned (${updated.actualWasteCollectedKg} kg removed).`,
            linkUrl: `/track?code=${encodeURIComponent(code)}`,
            emailRecipient: linked.reporterEmail || undefined,
          });
        }
      }
    }

    return NextResponse.json({ event: updated });
  } catch (error) {
    console.error("Update event error:", error);
    return NextResponse.json({ error: "Unable to update event." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    await prisma.cleaningEvent.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
}
