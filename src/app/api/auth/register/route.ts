import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validators/schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid registration details",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, password, accountType, city, phone, availability, skills } =
      parsed.data;

    if (accountType === "VOLUNTEER" && (!city || city.trim().length < 2)) {
      return NextResponse.json(
        { error: "City is required when registering as a Volunteer." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    // Public registration is strictly limited to PUBLIC_USER or VOLUNTEER (never ADMIN)
    const role = accountType === "VOLUNTEER" ? "VOLUNTEER" : "PUBLIC_USER";

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        ...(role === "VOLUNTEER"
          ? {
              volunteerProfile: {
                create: {
                  city: city!.trim(),
                  phone: phone || null,
                  availability,
                  skills: skills || null,
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
