export interface EmailSendResult {
  configured: boolean;
  sent: boolean;
  reason?: string;
}

/**
 * Checks whether an outbound email integration (Resend API) is configured.
 * Never pretends an email was sent when credentials are absent.
 */
export function isEmailServiceConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmailIfConfigured(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    return {
      configured: false,
      sent: false,
      reason: "No email provider credentials configured (RESEND_API_KEY / EMAIL_FROM).",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        text: params.text,
        html: params.html,
      }),
    });

    if (!res.ok) {
      return {
        configured: true,
        sent: false,
        reason: `Email provider returned HTTP ${res.status}`,
      };
    }

    return { configured: true, sent: true };
  } catch (err) {
    return {
      configured: true,
      sent: false,
      reason: err instanceof Error ? err.message : "Failed to reach email provider",
    };
  }
}
