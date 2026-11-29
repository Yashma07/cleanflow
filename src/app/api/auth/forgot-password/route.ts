import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validators/schemas";
import { isEmailServiceConfigured, sendEmailIfConfigured } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const emailConfigured = isEmailServiceConfigured();
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, email: true, name: true, isActive: true },
    });

    let devResetUrl: string | undefined;

    if (user && user.isActive) {
      const rawToken = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(rawToken).digest("hex");
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      const appOrigin =
        process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
      const resetUrl = `${appOrigin}/reset-password?token=${rawToken}`;

      if (emailConfigured) {
        const result = await sendEmailIfConfigured({
          to: user.email,
          subject: "CLEANFLOW Password Reset",
          text: `Hello ${user.name},\n\nReset your CLEANFLOW password using this link (valid for 1 hour): ${resetUrl}\n`,
        });

        if (!result.sent) {
          return NextResponse.json(
            {
              error:
                "Email provider is configured but failed to send the reset message. Please verify email provider credentials.",
            },
            { status: 502 }
          );
        }
      } else if (process.env.NODE_ENV !== "production") {
        // Local development fallback so reset flow can be tested without SMTP
        devResetUrl = `/reset-password?token=${rawToken}`;
      }
    }

    return NextResponse.json({
      ok: true,
      emailConfigured,
      message: emailConfigured
        ? "If an active account exists for that email, a password reset link has been sent."
        : "No external email provider is connected yet, so no email was sent. In production, configure RESEND_API_KEY and EMAIL_FROM.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
