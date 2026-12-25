import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { alertEmailConfigured, sendAlertEmail } from "./alerts.server";

export const sendPendingAlertEmails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!alertEmailConfigured()) {
      return { status: "not_configured" as const, sent: 0 };
    }

    const { data: alerts, error } = await context.supabase
      .from("scraper_alerts")
      .select("id, site, failures_in_window, created_at")
      .is("emailed_at", null)
      .order("created_at", { ascending: true })
      .limit(10);
    if (error) throw new Error("Couldn't load alerts.");

    const {
      data: { user },
    } = await context.supabase.auth.getUser();
    const to = process.env["ALERT_EMAIL_TO"] || user?.email;
    if (!to) return { status: "no_recipient" as const, sent: 0 };

    let sent = 0;
    for (const alert of alerts ?? []) {
      try {
        await sendAlertEmail({
          id: alert.id,
          site: alert.site,
          failuresInWindow: alert.failures_in_window,
          createdAt: alert.created_at,
          to,
        });
        await context.supabase
          .from("scraper_alerts")
          .update({ emailed_at: new Date().toISOString() })
          .eq("id", alert.id);
        sent += 1;
      } catch (err) {
        console.error("alert email failed", err);
      }
    }

    return { status: "ok" as const, sent };
  });
