import type { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { sendEmailIfConfigured } from "@/lib/mailer";

export async function createInAppNotification(params: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  linkUrl?: string;
  emailRecipient?: string;
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        message: params.message,
        linkUrl: params.linkUrl || null,
      },
    });

    // Only attempts email delivery when external provider credentials exist
    if (params.emailRecipient) {
      await sendEmailIfConfigured({
        to: params.emailRecipient,
        subject: `[CLEANFLOW] ${params.title}`,
        text: params.message,
      });
    }
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
}
