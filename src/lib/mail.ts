/**
 * Minimal mail adapter.
 *
 * No transactional e-mail provider is configured in this environment yet.
 * When RESEND_API_KEY is present the message is delivered through Resend;
 * otherwise it is written to the server log (development fallback) so the
 * password-recovery flow stays testable end to end. See docs/ROADMAP.md.
 */

type MailInput = {
  to: string;
  subject: string;
  text: string;
};

export async function sendMail({ to, subject, text }: MailInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM ?? "OrçaBase <no-reply@orcabase.app>";

  if (!apiKey) {
    console.info(
      `[mail:dev] To: ${to}\n[mail:dev] Subject: ${subject}\n[mail:dev] ${text.replace(/\n/g, "\n[mail:dev] ")}`
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, text }),
  });

  if (!response.ok) {
    console.error(`[mail] Resend responded ${response.status}: ${await response.text()}`);
  }
}
