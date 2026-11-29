import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/rbac";
import { reportAdminUpdateSchema } from "@/lib/validators/schemas";
import { createInAppNotification } from "@/lib/notifications";
import { REPORT_STATUS_STYLES } from "@/lib/formatters";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = reportAdminUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid status update" },
        { status: 400 }
      );
    }

    const existing = await prisma.pollutionReport.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    const updated = await prisma.pollutionReport.update({
      where: { id },
      data: {
        status: parsed.data.status,
        rejectionReason:
          parsed.data.status === "REJECTED"
            ? parsed.data.rejectionReason || "Does not meet verification guidelines."
            : null,
      },
    });

    if (existing.reporterId && existing.status !== updated.status) {
      const statusLabel =
        REPORT_STATUS_STYLES[updated.status]?.label ?? updated.status;
      const code = updated.trackingCode || updated.id;
      await createInAppNotification({
        userId: existing.reporterId,
        type: "REPORT_STATUS",
        title: `Report status updated: ${statusLabel}`,
        message: `Your report "${updated.title}" (${code}) on ${updated.riverName} is now ${statusLabel}.`,
        linkUrl: `/track?code=${encodeURIComponent(code)}`,
        emailRecipient: existing.reporterEmail || undefined,
      });
    }

    return NextResponse.json({ report: updated });
  } catch (error) {
    console.error("Update report error:", error);
    return NextResponse.json(
      { error: "Unable to update pollution report." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    await prisma.pollutionReport.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }
}
