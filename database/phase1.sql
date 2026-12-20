-- Additive migration: preserve legacy requests, never open live intake automatically.
alter table public.gemat_requests add column if not exists owner_id uuid references auth.users(id);
alter table public.gemat_requests alter column owner_id set default auth.uid();
alter table public.gemat_requests alter column tracking_hash set default encode(sha256(gen_random_uuid()::text::bytea),'hex');
create index if not exists gemat_requests_owner_idx on public.gemat_requests(owner_id);
create table if not exists public.gemat_portal_settings (
  id boolean primary key default true check(id),
  live_intake boolean not null default false
);
alter table public.gemat_portal_settings enable row level security;
insert into public.gemat_portal_settings(id,live_intake) values(true,false) on conflict do nothing;
revoke all on public.gemat_portal_settings from public,anon,authenticated;
grant select on public.gemat_portal_settings to anon,authenticated;
create policy portal_settings_read on public.gemat_portal_settings for select to anon,authenticated using(true);
grant select(id,country,skill,customer_name,phone,status,created_at,updated_at,owner_id) on public.gemat_requests to authenticated;
grant insert(country,skill,customer_name,phone,consent_at) on public.gemat_requests to authenticated;
grant update(status,updated_at) on public.gemat_requests to authenticated;
create policy portal_request_read on public.gemat_requests for select to authenticated using (
  owner_id=(select auth.uid()) or exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
);
create policy portal_request_create on public.gemat_requests for insert to authenticated with check (
  owner_id=(select auth.uid()) and status='new' and consent_at between now()-interval '10 minutes' and now()+interval '1 minute'
  and exists(select 1 from public.gemat_portal_settings s where s.live_intake)
  and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
);
create policy portal_request_admin_update on public.gemat_requests for update to authenticated using (
  exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
) with check (
  exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
);
grant select on public.gemat_offers to anon,authenticated;
grant update(price_sar,min_days,max_days,contract_days,published,updated_at) on public.gemat_offers to authenticated;
create policy portal_offer_read on public.gemat_offers for select to anon,authenticated using(published);
create policy portal_offer_admin_read on public.gemat_offers for select to authenticated using(
  exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
);
create policy portal_offer_admin_update on public.gemat_offers for update to authenticated using(
  exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
) with check (
  exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
);
-- Do not change existing CV catalog/media policies or install live intake.
