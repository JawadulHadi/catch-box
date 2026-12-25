-- Track when an alert email was sent (owner-config delivery).
alter table public.scraper_alerts
  add column if not exists emailed_at timestamptz;

create index if not exists scraper_alerts_pending_email_idx
  on public.scraper_alerts (owner_id, created_at desc)
  where emailed_at is null;


-- Allow owners to mark their own alerts as emailed.
drop policy if exists "user updates own alerts" on public.scraper_alerts;
create policy "user updates own alerts" on public.scraper_alerts
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
