import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateTrackingCode } from "../src/lib/tracking";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CLEANFLOW database (preserving existing records)...");

  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@cleanflow.org";
  const adminPassword =
    process.env.ADMIN_SEED_PASSWORD || "Admin@Cleanflow123";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
  const volunteerPasswordHash = await bcrypt.hash("Volunteer@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "CLEANFLOW Coordinator",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const volunteer1 = await prisma.user.upsert({
    where: { email: "maya@cleanflow.org" },
    update: {},
    create: {
      name: "Maya Lin",
      email: "maya@cleanflow.org",
      passwordHash: volunteerPasswordHash,
      role: "VOLUNTEER",
      isActive: true,
      volunteerProfile: {
        create: {
          city: "Portland",
          phone: "+1-555-0142",
          bio: "Riverbank restoration volunteer focused on plastic sorting and watershed education.",
          skills: "Waste sorting, Kayaking, First Aid",
          availability: "WEEKENDS",
          eventsAttended: 0,
          totalHours: 0,
          totalWasteKg: 0,
        },
      },
    },
  });

  const existingSampleReport = await prisma.pollutionReport.findFirst({
    where: { isSample: true },
  });

  if (!existingSampleReport) {
    const sampleReport1 = await prisma.pollutionReport.create({
      data: {
        trackingCode: generateTrackingCode(),
        title: "[Sample] Plastic accumulation near Eastside Bend",
        description:
          "Sample demonstration report illustrating plastic bottles and packaging caught along willow roots after seasonal high water.",
        riverName: "Willamette River",
        locationLabel: "Eastside Bend Trail Marker 4",
        latitude: 45.5152,
        longitude: -122.6685,
        wasteType: "PLASTIC",
        severity: "HIGH",
        status: "CLEANED",
        imageUrl: "/images/samples/sample-before-1.svg",
        reporterId: volunteer1.id,
        isSample: true,
      },
    });

    const sampleReport2 = await prisma.pollutionReport.create({
      data: {
        trackingCode: generateTrackingCode(),
        title: "[Sample] Mixed debris along North Bridge Culvert",
        description:
          "Sample demonstration report showing mixed urban debris and tires requiring a coordinated team cleanup with heavy-duty gloves.",
        riverName: "Columbia Slough",
        locationLabel: "North Bridge Access Point",
        latitude: 45.5812,
        longitude: -122.6815,
        wasteType: "MIXED",
        severity: "MEDIUM",
        status: "SCHEDULED",
        imageUrl: "/images/samples/sample-report-2.svg",
        reporterName: "Community Spotter (Sample)",
        isSample: true,
      },
    });

    const completedSampleEvent = await prisma.cleaningEvent.create({
      data: {
        title: "[Sample] Eastside Bend Riverbank Restoration",
        description:
          "Sample completed physical cleanup demonstration. Real waste metrics are tracked separately from sample data.",
        riverName: "Willamette River",
        meetingPoint: "Eastbank Esplanade Dock B",
        latitude: 45.5152,
        longitude: -122.6685,
        eventDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
        durationHours: 3.5,
        maxVolunteers: 20,
        status: "COMPLETED",
        actualWasteCollectedKg: 145,
        safetyNotes: "Wear closed-toe waterproof boots and puncture-resistant gloves.",
        equipmentList: "Grabbers, Heavy-duty sorting sacks, Life vests, First-aid kit",
        reportId: sampleReport1.id,
        organizerId: admin.id,
        isSample: true,
      },
    });

    const futureDate = new Date(Date.now() + 1000 * 60 * 60 * 24 * 10);
    await prisma.cleaningEvent.create({
      data: {
        title: "[Sample] North Bridge Culvert Community Cleanup",
        description:
          "Sample upcoming physical river cleanup event. Volunteers will clear trapped plastics and sort recyclables on-site.",
        riverName: "Columbia Slough",
        meetingPoint: "North Bridge Parking Lot",
        latitude: 45.5812,
        longitude: -122.6815,
        eventDate: futureDate,
        durationHours: 3,
        maxVolunteers: 30,
        status: "UPCOMING",
        actualWasteCollectedKg: 0,
        safetyNotes: "Sun protection, reusable water bottle, and sturdy boots required.",
        equipmentList: "Gloves, Litter pickers, Sorting bins provided on site",
        reportId: sampleReport2.id,
        organizerId: admin.id,
        isSample: true,
      },
    });

    await prisma.galleryTransformation.create({
      data: {
        title: "[Sample] Eastside Bend Reclaimed Bank",
        riverName: "Willamette River",
        locationLabel: "Eastside Bend Trail Marker 4",
        summary:
          "Sample demonstration showing how verified reports turn into physical cleanups and documented before-and-after restoration.",
        beforeImageUrl: "/images/samples/sample-before-1.svg",
        afterImageUrl: "/images/samples/sample-after-1.svg",
        wasteRemovedKg: 145,
        cleanedDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
        eventId: completedSampleEvent.id,
        reportId: sampleReport1.id,
        isSample: true,
      },
    });
  }

  // Backfill tracking codes on any existing reports that predate trackingCode
  const reportsWithoutCode = await prisma.pollutionReport.findMany({
    where: { trackingCode: null },
    select: { id: true },
  });
  for (const r of reportsWithoutCode) {
    await prisma.pollutionReport.update({
      where: { id: r.id },
      data: { trackingCode: generateTrackingCode() },
    });
  }

  console.log("Seed complete.");
  console.log(`Admin account ready: ${adminEmail} (set ADMIN_SEED_PASSWORD before production deployment)`);
  console.log("Sample Volunteer login: maya@cleanflow.org / Volunteer@123");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
