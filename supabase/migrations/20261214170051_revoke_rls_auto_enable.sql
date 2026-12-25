-- Revoke unintended public execution of a SECURITY DEFINER function flagged by
-- Supabase Security Advisor ("Public/Authenticated Can Execute SECURITY DEFINER Function").
-- This function is not part of Catchbox; keep it unreachable from the API roles.
do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end
$$;
