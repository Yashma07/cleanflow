import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVolunteerOrAdmin } from "@/lib/rbac";
import { createInAppNotification } from "@/lib/notifications";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireVolunteerOrAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id: eventId } = await context.params;

    const event = await prisma.cleaningEvent.findUnique({
      where: { id: eventId },
      include: {
        registrations: {
          where: { attendanceStatus: { not: "CANCELLED" } },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    if (event.status !== "UPCOMING" && event.status !== "ONGOING") {
      return NextResponse.json(
        { error: "Registration is closed for completed or cancelled events." },
        { status: 400 }
      );
    }

    const existingReg = await prisma.eventRegistration.findUnique({
      where: {
        userId_eventId: {
          userId: auth.user.id,
          eventId,
        },
      },
    });

    if (existingReg && existingReg.attendanceStatus !== "CANCELLED") {
      return NextResponse.json(
        { error: "You are already registered for this cleanup event." },
        { status: 409 }
      );
    }

    if (event.registrations.length >= event.maxVolunteers) {
      return NextResponse.json(
        { error: "This cleanup event has reached volunteer capacity." },
        { status: 409 }
      );
    }

    const registration = await prisma.eventRegistration.upsert({
      where: {
        userId_eventId: {
          userId: auth.user.id,
          eventId,
        },
      },
      create: {
        userId: auth.user.id,
        eventId,
        attendanceStatus: "REGISTERED",
      },
      update: {
        attendanceStatus: "REGISTERED",
      },
    });

    await Promise.all([
      createInAppNotification({
        userId: auth.user.id,
        type: "EVENT_REGISTRATION",
        title: "Cleanup spot confirmed",
        message: `You are registered for "${event.title}" at ${event.meetingPoint}.`,
        linkUrl: `/events/${event.id}`,
        emailRecipient: auth.user.email,
      }),
      event.organizerId !== auth.user.id
        ? createInAppNotification({
            userId: event.organizerId,
            type: "EVENT_REGISTRATION",
            title: "New volunteer registered",
            message: `${auth.user.name} joined "${event.title}".`,
            linkUrl: `/admin/events`,
          })
        : Promise.resolve(),
    ]);

    return NextResponse.json({ registration }, { status: 201 });
  } catch (error) {
    console.error("Event registration error:", error);
    return NextResponse.json(
      { error: "Unable to register for event." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireVolunteerOrAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id: eventId } = await context.params;

    const existing = await prisma.eventRegistration.findUnique({
      where: {
        userId_eventId: {
          userId: auth.user.id,
          eventId,
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "You are not registered for this event." },
        { status: 404 }
      );
    }

    if (existing.attendanceStatus === "ATTENDED") {
      return NextResponse.json(
        { error: "Verified attendance cannot be cancelled." },
        { status: 400 }
      );
    }

    await prisma.eventRegistration.update({
      where: { id: existing.id },
      data: { attendanceStatus: "CANCELLED" },
    });

    const eventInfo = await prisma.cleaningEvent.findUnique({
      where: { id: eventId },
      select: { title: true },
    });

    await createInAppNotification({
      userId: auth.user.id,
      type: "EVENT_REGISTRATION",
      title: "Cleanup registration cancelled",
      message: `Your registration for "${eventInfo?.title ?? "cleanup event"}" has been cancelled.`,
      linkUrl: `/events/${eventId}`,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Cancel registration error:", error);
    return NextResponse.json(
      { error: "Unable to cancel registration." },
      { status: 500 }
    );
  }
}
