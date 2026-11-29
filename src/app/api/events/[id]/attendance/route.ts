import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/rbac";
import { eventAttendanceSchema } from "@/lib/validators/schemas";
import { recalculateVolunteerImpact } from "@/lib/volunteer-stats";
import { createInAppNotification } from "@/lib/notifications";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id: eventId } = await context.params;
    const body = await req.json();
    const parsed = eventAttendanceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid attendance update" },
        { status: 400 }
      );
    }

    const registration = await prisma.eventRegistration.findUnique({
      where: { id: parsed.data.registrationId },
      include: { event: true },
    });

    if (!registration || registration.eventId !== eventId) {
      return NextResponse.json(
        { error: "Registration record not found for this event." },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const reg = await tx.eventRegistration.update({
        where: { id: registration.id },
        data: {
          attendanceStatus: parsed.data.attendanceStatus,
          hoursContributed:
            parsed.data.attendanceStatus === "ATTENDED"
              ? parsed.data.hoursContributed || registration.event.durationHours
              : 0,
        },
      });

      // Recalculate verified real-world attendance stats (excluding sample events)
      await recalculateVolunteerImpact(tx, registration.userId);

      return reg;
    });

    if (parsed.data.attendanceStatus === "ATTENDED") {
      await createInAppNotification({
        userId: registration.userId,
        type: "EVENT_UPDATE",
        title: "Cleanup attendance verified",
        message: `Your participation (${updated.hoursContributed} hrs) in "${registration.event.title}" has been verified.`,
        linkUrl: "/profile",
      });
    }

    return NextResponse.json({ registration: updated });
  } catch (error) {
    console.error("Attendance update error:", error);
    return NextResponse.json(
      { error: "Unable to update volunteer attendance." },
      { status: 500 }
    );
  }
}
