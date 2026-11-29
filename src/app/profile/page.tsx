import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ProfileClient } from "@/components/features/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  const profile = await prisma.user.findUnique({
    where: { id: currentUser.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      volunteerProfile: true,
      registrations: {
        include: {
          event: {
            select: {
              id: true,
              title: true,
              riverName: true,
              meetingPoint: true,
              eventDate: true,
              status: true,
              isSample: true,
            },
          },
        },
        orderBy: { registeredAt: "desc" },
      },
      reports: {
        select: {
          id: true,
          trackingCode: true,
          title: true,
          riverName: true,
          status: true,
          severity: true,
          isSample: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
      notifications: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!profile) {
    redirect("/login");
  }

  const serialized = {
    ...profile,
    registrations: profile.registrations.map((r) => ({
      ...r,
      event: {
        ...r.event,
        eventDate: r.event.eventDate.toISOString(),
      },
    })),
    reports: profile.reports.map((rep) => ({
      ...rep,
      createdAt: rep.createdAt.toISOString(),
    })),
    notifications: profile.notifications.map((n) => ({
      ...n,
      createdAt: n.createdAt.toISOString(),
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-limeflow-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-900">
          Volunteer Hub
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-950">
          Welcome, {profile.name}
        </h1>
        <p className="mt-1 text-sm text-forest-700">
          Manage your availability, track cleanup registrations, and view verified field impact.
        </p>
      </div>

      <ProfileClient initialProfile={serialized} />
    </div>
  );
}
