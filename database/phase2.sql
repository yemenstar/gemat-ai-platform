-- Commercial phase 2: no real intake or registration is opened by this migration.
alter table public.gemat_portal_settings add column if not exists registration_open boolean not null default false;
alter table public.gemat_portal_settings add column if not exists cv_publication_open boolean not null default false;
create table public.gemat_appointments (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id),
 kind text not null check(kind in ('office','phone','video_interview')),
 preferred_at timestamptz not null,
 confirmed_at timestamptz,
 status text not null default 'pending' check(status in ('pending','confirmed','completed','cancelled')),
 meeting_url text check(meeting_url is null or (kind='video_interview' and length(meeting_url)<=240 and meeting_url ~ '^https://(meet[.]google[.]com/[a-z]{3}-[a-z]{4}-[a-z]{3}|teams[.]microsoft[.]com/l/meetup-join/[A-Za-z0-9%_./?=&-]+)$')),
 consent_at timestamptz not null,
 created_at timestamptz not null default now(),
 check(status<>'confirmed' or confirmed_at is not null)
);
alter table public.gemat_appointments enable row level security;
create index gemat_appointments_owner_idx on public.gemat_appointments(owner_id,created_at);
create index gemat_appointments_created_idx on public.gemat_appointments(created_at);
create index if not exists gemat_requests_created_idx on public.gemat_requests(created_at);
revoke all on public.gemat_appointments from public,anon,authenticated;
grant select on public.gemat_appointments to authenticated;
grant insert(kind,preferred_at,consent_at) on public.gemat_appointments to authenticated;
grant update(status,confirmed_at,meeting_url) on public.gemat_appointments to authenticated;
create policy appointment_owner_or_admin_read on public.gemat_appointments for select to authenticated using (
 owner_id=(select auth.uid()) or exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
);
create policy appointment_owner_add on public.gemat_appointments for insert to authenticated with check (
 owner_id=(select auth.uid()) and status='pending' and confirmed_at is null and meeting_url is null
 and preferred_at between now()+interval '15 minutes' and now()+interval '90 days'
 and consent_at between now()-interval '10 minutes' and now()+interval '1 minute'
 and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
 and exists(select 1 from public.gemat_portal_settings where live_intake)
);
create policy appointment_admin_update on public.gemat_appointments for update to authenticated using (
 exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
) with check (
 exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
);
-- A trigger enforces quotas even for clients calling PostgREST directly. No public RPC.
create schema if not exists gemat_private;
revoke all on schema gemat_private from public,anon,authenticated;
create or replace function gemat_private.limit_intake() returns trigger
language plpgsql security definer set search_path='' as $$
declare actor uuid := auth.uid(); daily_count integer; minute_count integer; total_count integer;
begin
 if actor is null then return new; end if;
 if new.owner_id is distinct from actor then raise exception 'request owner mismatch' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(219403215);
 select count(*) into daily_count from (
 select created_at from public.gemat_requests where owner_id=actor and created_at>now()-interval '24 hours'
 union all select created_at from public.gemat_appointments where owner_id=actor and created_at>now()-interval '24 hours'
 ) q;
 select count(*) into minute_count from (
 select created_at from public.gemat_requests where owner_id=actor and created_at>now()-interval '1 minute'
 union all select created_at from public.gemat_appointments where owner_id=actor and created_at>now()-interval '1 minute'
 ) q;
 select (select count(*) from public.gemat_requests where created_at>now()-interval '24 hours')+
 (select count(*) from public.gemat_appointments where created_at>now()-interval '24 hours') into total_count;
 if daily_count>=5 or minute_count>=2 or total_count>=150 then raise exception 'intake quota reached' using errcode='P0001'; end if;
 return new;
end $$;
revoke all on function gemat_private.limit_intake() from public,anon,authenticated;
create trigger gemat_request_quota before insert on public.gemat_requests for each row execute function gemat_private.limit_intake();
create trigger gemat_appointment_quota before insert on public.gemat_appointments for each row execute function gemat_private.limit_intake();
-- Cover direct database requests; publication must be explicitly authorized.
create or replace function gemat_private.cv_publish_guard() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.status='published' and (tg_op='INSERT' or old.status is distinct from 'published') then
  if not new.consent_confirmed or new.approved_at is null or not exists(select 1 from public.gemat_portal_settings where cv_publication_open) then
   raise exception 'CV publication not authorized' using errcode='42501';
  end if;
 end if;
 return new;
end $$;
revoke all on function gemat_private.cv_publish_guard() from public,anon,authenticated;
create trigger gemat_cv_phase2_publish_gate before insert or update on public.gemat_cv_catalog for each row execute function gemat_private.cv_publish_guard();
-- Fix the literal-dot path matching without broadening the set of allowed objects.
alter policy cv_admin_media_insert on storage.objects with check (
 bucket_id='gemat-cv-media' and name ~ '^GEMAT-[A-F0-9]{10}/(cv[.]pdf|intro[.]mp4)$'
 and exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid()))
 and exists(select 1 from public.gemat_cv_catalog c where c.reference=split_part(name,'/',1) and c.status='draft')
);
