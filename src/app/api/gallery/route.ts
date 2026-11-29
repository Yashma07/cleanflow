import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/rbac";
import { saveUploadedImage } from "@/lib/storage";
import { galleryCreateSchema } from "@/lib/validators/schemas";

export async function GET() {
  try {
    const items = await prisma.galleryTransformation.findMany({
      orderBy: { cleanedDate: "desc" },
      include: {
        event: {
          select: { id: true, title: true, eventDate: true },
        },
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Gallery fetch error:", error);
    return NextResponse.json(
      { error: "Unable to load before-and-after gallery." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await req.formData();
    const beforeFile = formData.get("beforeImage");
    const afterFile = formData.get("afterImage");

    if (!(beforeFile instanceof File) || !(afterFile instanceof File)) {
      return NextResponse.json(
        { error: "Both Before and After photos are required." },
        { status: 400 }
      );
    }

    const parsed = galleryCreateSchema.safeParse({
      title: String(formData.get("title") ?? ""),
      riverName: String(formData.get("riverName") ?? ""),
      locationLabel: String(formData.get("locationLabel") ?? ""),
      summary: String(formData.get("summary") ?? ""),
      wasteRemovedKg: formData.get("wasteRemovedKg"),
      cleanedDate: String(formData.get("cleanedDate") ?? ""),
      eventId: String(formData.get("eventId") ?? ""),
      reportId: String(formData.get("reportId") ?? ""),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid gallery item data" },
        { status: 400 }
      );
    }

    let beforeImageUrl: string;
    let afterImageUrl: string;
    try {
      [beforeImageUrl, afterImageUrl] = await Promise.all([
        saveUploadedImage(beforeFile),
        saveUploadedImage(afterFile),
      ]);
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
    const created = await prisma.galleryTransformation.create({
      data: {
        title: data.title,
        riverName: data.riverName,
        locationLabel: data.locationLabel,
        summary: data.summary,
        beforeImageUrl,
        afterImageUrl,
        wasteRemovedKg: data.wasteRemovedKg,
        cleanedDate: new Date(data.cleanedDate),
        eventId: data.eventId || null,
        reportId: data.reportId || null,
        isSample: false,
      },
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error("Create gallery error:", error);
    return NextResponse.json(
      { error: "Unable to publish transformation." },
      { status: 500 }
    );
  }
}
