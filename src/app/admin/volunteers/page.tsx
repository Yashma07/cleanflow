import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { AdminVolunteersClient } from "@/components/features/AdminVolunteersClient";

export const dynamic = "force-dynamic";

export default async function AdminVolunteersPage() {
  const [currentUser, users] = await Promise.all([
    getCurrentUser(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        volunteerProfile: true,
        _count: {
          select: {
            registrations: true,
            reports: true,
          },
        },
      },
    }),
  ]);

  const serialized = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-forest-950">
          Volunteer &amp; Member Management
        </h2>
        <p className="text-sm text-forest-700">
          Inspect active river volunteers, verified attendance hours, and manage role
          access safely.
        </p>
      </div>

      <AdminVolunteersClient
        initialVolunteers={serialized}
        currentAdminId={currentUser?.id ?? ""}
      />
    </div>
  );
}
