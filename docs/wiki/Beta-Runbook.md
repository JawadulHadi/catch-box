# Beta runbook

## Owner setup checklist

- Supabase project linked and all migrations applied (`npx supabase db push --remote`).
- Vercel env vars set: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and AI Gateway auth (`AI_GATEWAY_API_KEY` or Vercel OIDC).
- Google OAuth configured (Supabase provider + Google Cloud redirect URI).
- Google Sheets env configured if Sheets sync is used (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).
- Optional alert email: `RESEND_API_KEY`, `ALERT_EMAIL_TO`, `ALERT_EMAIL_FROM`.
- Custom SMTP for sign-in emails is configured in Supabase (owner/domain task).

## Scraper ingest quick check

1. Create/rotate a key in Catchbox (Connect your scraper).
2. Send a test catch:

```bash
curl -X POST https://<your-app>/api/public/triage/ingest \
  -H "Content-Type: application/json" \
  -H "x-ingest-key: <key>" \
  -d '{"url":"https://example.com/p/1","site":"example.com","reason":"missing_info","got":{"title":"Example"},"missing":["price"]}'
```

Expected: `201 {"ok":true,"id":"..."}`. Common errors: 401 missing/invalid key, 400 invalid payload, 413 too large, 429 rate limited, 503 DB not configured.

## Core smoke path

Sign in -> open Queue -> Fix a catch (suggest values optional) -> fill missing fields -> Approve -> confirm row in Approved data -> export CSV / sync Google Sheet.

## Known limits

- Alert email delivery requires Resend env vars (owner-config). SMTP sign-in email delivery is a Supabase owner-config task.
- Bun lockfile should be regenerated with `bun install` when bun is available.
- Rate limit: 60 ingests per owner per 10 minutes.
