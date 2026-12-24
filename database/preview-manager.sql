-- Isolated fictitious workflow; no names, phone numbers, attachments, recordings or free text.
create table public.gemat_preview_cvs (
 id uuid primary key default gen_random_uuid(),
 country text not null check(country in ('ph','et','bd')),
 skill text not null check(skill in ('cleaning','laundry','cooking','childcare')),
 years smallint not null check(years between 0 and 20),
 status text not null default 'draft' check(status in ('draft','reviewed','withdrawn')),
 created_at timestamptz not null default now(),
 unique(id,country,skill)
);
create table public.gemat_preview_requests (
 id uuid primary key default gen_random_uuid(),
 cv_id uuid,
 country text not null check(country in ('ph','et','bd')),
 skill text not null check(skill in ('cleaning','laundry','cooking','childcare')),
 status text not null default 'new' check(status in ('new','review','matched','closed')),
 created_at timestamptz not null default now(),
 foreign key(cv_id,country,skill) references public.gemat_preview_cvs(id,country,skill),
 check(status <> 'matched' or cv_id is not null)
);
create index gemat_preview_requests_cv_idx on public.gemat_preview_requests(cv_id,country,skill);
create table public.gemat_preview_interviews (
 id uuid primary key default gen_random_uuid(),
 request_id uuid not null references public.gemat_preview_requests(id),
 scheduled_at timestamptz not null,
 state text not null default 'scheduled' check(state in ('scheduled','completed','cancelled')),
 skill_result text not null default 'not_assessed' check(skill_result in ('not_assessed','demonstrated','partial','needs_followup')),
 answer_result text not null default 'not_assessed' check(answer_result in ('not_assessed','demonstrated','partial','needs_followup')),
 conduct_result text not null default 'not_assessed' check(conduct_result in ('not_assessed','demonstrated','partial','needs_followup')),
 safety_result text not null default 'not_assessed' check(safety_result in ('not_assessed','demonstrated','partial','needs_followup')),
 reviewed boolean not null default false,
 created_at timestamptz not null default now(),
 check(not reviewed or (state='completed' and skill_result<>'not_assessed' and answer_result<>'not_assessed' and conduct_result<>'not_assessed' and safety_result<>'not_assessed'))
);
create index gemat_preview_interviews_request_idx on public.gemat_preview_interviews(request_id);
alter table public.gemat_preview_cvs enable row level security;
revoke all on public.gemat_preview_cvs from public, anon, authenticated;
grant select on public.gemat_preview_cvs to authenticated;
grant insert (country,skill,years,status), update (country,skill,years,status) on public.gemat_preview_cvs to authenticated;
create policy preview_admin_select on public.gemat_preview_cvs for select to authenticated using (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create policy preview_admin_insert on public.gemat_preview_cvs for insert to authenticated with check (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create policy preview_admin_update on public.gemat_preview_cvs for update to authenticated using (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)) with check (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
alter table public.gemat_preview_requests enable row level security;
revoke all on public.gemat_preview_requests from public, anon, authenticated;
grant select on public.gemat_preview_requests to authenticated;
grant insert (cv_id,country,skill,status), update (cv_id,country,skill,status) on public.gemat_preview_requests to authenticated;
create policy preview_admin_select on public.gemat_preview_requests for select to authenticated using (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create policy preview_admin_insert on public.gemat_preview_requests for insert to authenticated with check (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create policy preview_admin_update on public.gemat_preview_requests for update to authenticated using (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)) with check (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
alter table public.gemat_preview_interviews enable row level security;
revoke all on public.gemat_preview_interviews from public, anon, authenticated;
grant select on public.gemat_preview_interviews to authenticated;
grant insert (request_id,scheduled_at,state,skill_result,answer_result,conduct_result,safety_result,reviewed), update (request_id,scheduled_at,state,skill_result,answer_result,conduct_result,safety_result,reviewed) on public.gemat_preview_interviews to authenticated;
create policy preview_admin_select on public.gemat_preview_interviews for select to authenticated using (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create policy preview_admin_insert on public.gemat_preview_interviews for insert to authenticated with check (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create policy preview_admin_update on public.gemat_preview_interviews for update to authenticated using (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)) with check (exists(select 1 from public.gemat_cv_admins a where a.user_id=(select auth.uid())) and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
insert into public.gemat_preview_cvs(country,skill,years,status) values ('ph','cooking',4,'reviewed'),('et','cleaning',2,'reviewed'),('bd','laundry',3,'draft');
insert into public.gemat_preview_requests(cv_id,country,skill,status) select id,country,skill,'matched' from public.gemat_preview_cvs where country='ph';
insert into public.gemat_preview_interviews(request_id,scheduled_at) select id,now()+interval '2 days' from public.gemat_preview_requests;
