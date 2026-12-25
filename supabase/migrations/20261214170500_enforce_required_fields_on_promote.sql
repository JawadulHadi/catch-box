-- Prevent approving a catch while required missing fields are still empty.
-- The UI blocks this too, but the database is the source of truth.
create or replace function public.promote_triage_record(p_record_id uuid, p_data jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_row public.human_triage_queue;
  v_warehouse_id uuid;
  v_missing text;
  v_value text;
begin
  if v_owner is null then
    raise exception 'Not signed in';
  end if;

  select * into v_row from public.human_triage_queue
  where id = p_record_id and owner_id = v_owner
  for update;

  if v_row.id is null then
    raise exception 'That item could not be found';
  end if;
  if v_row.status <> 'pending' then
    raise exception 'That item has already been handled';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'Approved data must be an object';
  end if;

  foreach v_missing in array coalesce(v_row.missing_fields, array[]::text[])
  loop
    v_value := btrim(coalesce(p_data ->> v_missing, ''));
    if v_value = '' then
      raise exception 'Fill in every missing field before approving (%).', v_missing;
    end if;
  end loop;

  insert into public.scraped_warehouse (owner_id, site, url, data, source_record_id, extracted_at)
  values (v_owner, v_row.site, v_row.url, p_data, v_row.id, now())
  on conflict (owner_id, url) do update
    set data = excluded.data,
        site = excluded.site,
        source_record_id = excluded.source_record_id,
        extracted_at = now()
  returning id into v_warehouse_id;

  update public.human_triage_queue
  set status = 'resolved', resolved_at = now(), raw_payload = p_data
  where id = v_row.id;

  return v_warehouse_id;
end;
$$;

revoke all on function public.promote_triage_record(uuid, jsonb) from public, anon;
grant execute on function public.promote_triage_record(uuid, jsonb) to authenticated;
