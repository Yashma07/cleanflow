import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/storage";
import { generateTrackingCode } from "@/lib/tracking";
import { reportCreateSchema } from "@/lib/validators/schemas";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope");
    const currentUser = await getCurrentUser();

    const isAdminScope = scope === "admin" && currentUser?.role === "ADMIN";
    const whereClause: Prisma.PollutionReportWhereInput = isAdminScope
      ? {}
      : {
          status: {
            in: ["VERIFIED", "SCHEDULED", "CLEANED"],
          },
        };

    const reports = await prisma.pollutionReport.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        reporter: {
          select: { id: true, name: true },
        },
        cleaningEvent: {
          select: { id: true, title: true, eventDate: true, status: true },
        },
      },
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error("Failed to fetch reports:", error);
    return NextResponse.json(
      { error: "Unable to load pollution reports." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    const formData = await req.formData();

    const imageFile = formData.get("image");
    if (!(imageFile instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a clear photo of the river pollution." },
        { status: 400 }
      );
    }

    const rawInput = {
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      riverName: String(formData.get("riverName") ?? ""),
      locationLabel: String(formData.get("locationLabel") ?? ""),
      latitude: formData.get("latitude"),
      longitude: formData.get("longitude"),
      wasteType: String(formData.get("wasteType") ?? "PLASTIC"),
      severity: String(formData.get("severity") ?? "MEDIUM"),
      reporterName: String(formData.get("reporterName") ?? ""),
      reporterEmail: String(formData.get("reporterEmail") ?? ""),
    };

    const parsed = reportCreateSchema.safeParse(rawInput);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid report details",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    let imageUrl: string;
    try {
      imageUrl = await saveUploadedImage(imageFile);
    } catch (uploadError) {
      return NextResponse.json(
        {
          error:
            uploadError instanceof Error
              ? uploadError.message
              : "Invalid image upload.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const trackingCode = generateTrackingCode();
    const report = await prisma.pollutionReport.create({
      data: {
        trackingCode,
        title: data.title,
        description: data.description,
        riverName: data.riverName,
        locationLabel: data.locationLabel,
        latitude: data.latitude,
        longitude: data.longitude,
        wasteType: data.wasteType,
        severity: data.severity,
        status: "PENDING",
        imageUrl,
        reporterId: currentUser?.id ?? null,
        reporterName: currentUser
          ? currentUser.name
          : data.reporterName || "Community Spotter",
        reporterEmail: currentUser ? currentUser.email : data.reporterEmail || null,
        isSample: false,
      },
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    console.error("Create report error:", error);
    return NextResponse.json(
      { error: "Failed to submit pollution report." },
      { status: 500 }
    );
  }
}
