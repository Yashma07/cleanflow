import { prisma } from "@/lib/db";
import { AdminEventsClient } from "@/components/features/AdminEventsClient";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await prisma.cleaningEvent.findMany({
    orderBy: { eventDate: "desc" },
    include: {
      registrations: {
        where: { attendanceStatus: { not: "CANCELLED" } },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { registeredAt: "asc" },
      },
    },
  });

  const serialized = events.map((ev) => ({
    ...ev,
    eventDate: ev.eventDate.toISOString(),
    createdAt: ev.createdAt.toISOString(),
    updatedAt: ev.updatedAt.toISOString(),
    registrations: ev.registrations.map((r) => ({
      id: r.id,
      attendanceStatus: r.attendanceStatus,
      hoursContributed: r.hoursContributed,
      user: r.user,
    })),
  }));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-forest-950">
          Cleaning Events &amp; Before/After Publishing
        </h2>
        <p className="text-sm text-forest-700">
          Create physical cleanup drives, confirm volunteer attendance, record actual
          waste collected (kg), and publish verified before-and-after transformations.
        </p>
      </div>

      <AdminEventsClient initialEvents={serialized} />
    </div>
  );
}
