type AlertEmail = {
  id: string;
  site: string;
  failuresInWindow: number;
  createdAt: string;
  to: string;
};

export function alertEmailConfigured(): boolean {
  return Boolean(process.env["RESEND_API_KEY"] && process.env["ALERT_EMAIL_TO"]);
}

export async function sendAlertEmail(alert: AlertEmail): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"];
  const to = alert.to;
  const from = process.env["ALERT_EMAIL_FROM"] || "Catchbox <onboarding@resend.dev>";
  if (!apiKey) return;

  const subject = `Catchbox alert: ${alert.site} is failing repeatedly`;
  const text = [
    `Catchbox noticed repeated scraper failures.`,
    "",
    `Site: ${alert.site}`,
    `Failures in 24 hours: ${alert.failuresInWindow}`,
    `When: ${alert.createdAt}`,
    "",
    "Open Catchbox to review the catches and fix the scraper.",
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Alert email failed [${response.status}] ${detail.slice(0, 200)}`.trim());
  }
}
