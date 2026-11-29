import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/rbac";
import { profileUpdateSchema } from "@/lib/validators/schemas";

export async function GET() {
  const auth = await requireRole();
  if (auth.errorResponse) return auth.errorResponse;

  const user = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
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
              actualWasteCollectedKg: true,
              isSample: true,
            },
          },
        },
        orderBy: { registeredAt: "desc" },
      },
      reports: {
        select: {
          id: true,
          title: true,
          riverName: true,
          status: true,
          severity: true,
          isSample: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return NextResponse.json({ profile: user });
}

export async function PATCH(req: Request) {
  const auth = await requireRole();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    const { name, city, phone, bio, skills, availability } = parsed.data;

    // Upgrade PUBLIC_USER -> VOLUNTEER when completing volunteer profile
    const nextRole = auth.user.role === "PUBLIC_USER" ? "VOLUNTEER" : auth.user.role;

    const updated = await prisma.user.update({
      where: { id: auth.user.id },
      data: {
        name,
        role: nextRole,
        volunteerProfile: {
          upsert: {
            create: {
              city,
              phone: phone || null,
              bio: bio || null,
              skills: skills || null,
              availability,
            },
            update: {
              city,
              phone: phone || null,
              bio: bio || null,
              skills: skills || null,
              availability,
            },
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        volunteerProfile: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}
