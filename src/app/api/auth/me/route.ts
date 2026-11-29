import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const profile = await prisma.volunteerProfile.findUnique({
    where: { userId: currentUser.id },
  });

  return NextResponse.json({ user: currentUser, volunteerProfile: profile });
}
