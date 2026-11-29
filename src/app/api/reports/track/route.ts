import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawCode = (searchParams.get("code") ?? "").trim();

    if (!rawCode) {
      return NextResponse.json(
        { error: "Please enter a Report ID or tracking code." },
        { status: 400 }
      );
    }

    const normalizedUpper = rawCode.toUpperCase();

    const report = await prisma.pollutionReport.findFirst({
      where: {
        OR: [{ trackingCode: normalizedUpper }, { id: rawCode }],
      },
      select: {
        id: true,
        trackingCode: true,
        title: true,
        description: true,
        riverName: true,
        locationLabel: true,
        latitude: true,
        longitude: true,
        wasteType: true,
        severity: true,
        status: true,
        rejectionReason: true,
        imageUrl: true,
        isSample: true,
        createdAt: true,
        updatedAt: true,
        cleaningEvent: {
          select: {
            id: true,
            title: true,
            eventDate: true,
            meetingPoint: true,
            status: true,
            actualWasteCollectedKg: true,
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: "No pollution report matched that tracking code or ID." },
        { status: 404 }
      );
    }

    return NextResponse.json({ report });
  } catch (error) {
    console.error("Track report error:", error);
    return NextResponse.json(
      { error: "Unable to look up report status right now." },
      { status: 500 }
    );
  }
}
