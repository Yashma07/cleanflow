import { NextResponse } from "next/server";
import { getCurrentUser, type SafeUser } from "@/lib/auth";
import type { UserRole } from "@prisma/client";

type AuthResult =
  | { user: SafeUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse };

/**
 * Verifies the user is authenticated and holds one of the allowed roles.
 * Returns either the active user or a ready-to-return 401/403 JSON response.
 */
export async function requireRole(allowedRoles?: UserRole[]): Promise<AuthResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please sign in to continue." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      errorResponse: NextResponse.json(
        { error: "You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }

  return { user };
}

export async function requireAdmin(): Promise<AuthResult> {
  return requireRole(["ADMIN"]);
}

export async function requireVolunteerOrAdmin(): Promise<AuthResult> {
  return requireRole(["VOLUNTEER", "ADMIN"]);
}
