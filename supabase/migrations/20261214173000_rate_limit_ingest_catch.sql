-- Basic abuse guard: limit how many catches one key can ingest in a short window.
create or replace function public.ingest_catch(
  p_key text,
  p_url text,
  p_site text default null,
  p_reason public.catch_reason default 'other',
  p_got jsonb default '{}'::jsonb,
  p_missing text[] default array[]::text[],
  p_error text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_site text;
  v_id uuid;
  v_recent integer;
begin
  select owner_id into v_owner
  from public.ingest_keys
  where key_hash = encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex');
  if v_owner is null then
    return null;
  end if;

  -- The HTTP endpoint validates first; these guard direct calls to the function.
  if p_url is null or length(p_url) > 2000 or p_url !~* '^https?://' then
    raise exception 'url must be an http(s) address under 2000 characters';
  end if;
  if p_got is not null and jsonb_typeof(p_got) <> 'object' then
    raise exception 'got must be an object';
  end if;
  if pg_column_size(p_got) > 262144 or coalesce(cardinality(p_missing), 0) > 50 then
    raise exception 'payload is too large';
  end if;

  select count(*) into v_recent
  from public.human_triage_queue
  where owner_id = v_owner and created_at > now() - interval '10 minutes';
  if v_recent >= 60 then
    raise exception 'rate limit exceeded';
  end if;

  v_site := left(
    coalesce(nullif(btrim(p_site), ''), substring(p_url from '^[a-zA-Z]+://([^/?#]+)'), 'unknown'),
    200
  );

  insert into public.human_triage_queue
    (owner_id, site, url, error_type, error_trace, raw_payload, missing_fields)
  values (
    v_owner, v_site, p_url, coalesce(p_reason, 'other'), left(p_error, 8000),
    coalesce(p_got, '{}'::jsonb), coalesce(p_missing, array[]::text[])
  )
  returning id into v_id;

  insert into public.scraper_jobs (owner_id, site, failure_count, last_failure_at)
  values (v_owner, v_site, 1, now())
  on conflict (owner_id, site) do update
    set failure_count = public.scraper_jobs.failure_count + 1,
        last_failure_at = now();

  perform public.record_scraper_failure(v_owner, v_site);

  return v_id;
end;
$$;

revoke all on function public.ingest_catch(text, text, text, public.catch_reason, jsonb, text[], text) from public;
grant execute on function public.ingest_catch(text, text, text, public.catch_reason, jsonb, text[], text) to anon, authenticated;
