import type { Prisma } from "@prisma/client";

/**
 * Recomputes a volunteer's verified non-sample field impact metrics
 * (attended events, total hours, and equal share of weighed waste).
 */
export async function recalculateVolunteerImpact(
  tx: Prisma.TransactionClient,
  userId: string
): Promise<void> {
  const attendedRegs = await tx.eventRegistration.findMany({
    where: {
      userId,
      attendanceStatus: "ATTENDED",
      event: { isSample: false },
    },
    include: {
      event: {
        select: {
          actualWasteCollectedKg: true,
          registrations: {
            where: { attendanceStatus: "ATTENDED" },
            select: { id: true },
          },
        },
      },
    },
  });

  const eventsAttended = attendedRegs.length;
  const totalHours = attendedRegs.reduce((sum, r) => sum + r.hoursContributed, 0);
  const totalWasteKg = attendedRegs.reduce((sum, r) => {
    const teamSize = Math.max(1, r.event.registrations.length);
    return sum + r.event.actualWasteCollectedKg / teamSize;
  }, 0);

  await tx.volunteerProfile.updateMany({
    where: { userId },
    data: {
      eventsAttended,
      totalHours: Math.round(totalHours * 10) / 10,
      totalWasteKg: Math.round(totalWasteKg * 10) / 10,
    },
  });
}
