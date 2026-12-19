-- Apply ONLY to a new dedicated GEMAT preview Supabase project.
-- Initial draft prices supplied by owner (VAT included, insurance excluded). Owner supplied expected 45–60 days and stated contractual timeframe 90 days; confirm actual contract terms.
-- All tables are private to server-side secret key.
begin;
create table if not exists public.gemat_offers (
 country text primary key check(country in ('Philippines','Ethiopia','Bangladesh')),
 price_sar integer check(price_sar>0 and price_sar<=1000000),
 min_days integer check(min_days>0 and min_days<=730),
 max_days integer check(max_days>0 and max_days<=730),
 contract_days integer check(contract_days>0 and contract_days<=730),
 published boolean not null default false,
 updated_at timestamptz not null default now(),
 check((min_days is null and max_days is null) or (min_days is not null and max_days is not null and min_days<=max_days)),
 check(contract_days is null or max_days is null or max_days<=contract_days),
 check(not published or price_sar is not null or (min_days is not null and max_days is not null) or contract_days is not null)
);
insert into public.gemat_offers(country,price_sar,min_days,max_days,contract_days) values('Philippines',15500,45,60,90),('Ethiopia',4300,45,60,90),('Bangladesh',9000,45,60,90) on conflict do nothing;
create table if not exists public.gemat_requests (
 id uuid primary key default gen_random_uuid(),
 country text not null check(country in ('Philippines','Ethiopia','Bangladesh')),
 skill text not null check(skill in ('cleaning','laundry','cooking','other')),
 customer_name text not null check(char_length(customer_name) between 2 and 80),
 phone text not null check(phone ~ '^\+?[0-9]{8,15}$'),
 status text not null default 'new' check(status in ('new','contacted','in_progress','closed')),
 tracking_hash text not null unique check(char_length(tracking_hash)=64),
 consent_at timestamptz not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.gemat_quota (
 bucket text not null, window_id bigint not null, expires_at timestamptz not null, hits integer not null default 0,
 primary key(bucket,window_id)
);
alter table public.gemat_offers enable row level security;
alter table public.gemat_requests enable row level security;
alter table public.gemat_quota enable row level security;
revoke all on public.gemat_offers,public.gemat_requests,public.gemat_quota from anon,authenticated;
grant select,insert,update,delete on public.gemat_offers,public.gemat_requests,public.gemat_quota to service_role;
create or replace function public.gemat_take_quota(p_bucket text,p_window bigint,p_limit integer,p_duration integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 delete from public.gemat_quota where expires_at<now();
 insert into public.gemat_quota as q(bucket,window_id,expires_at,hits)
 values(p_bucket,p_window,to_timestamp((p_window+1)*p_duration),1)
 on conflict(bucket,window_id) do update set hits=q.hits+1 where q.hits<p_limit
 returning hits into n;
 return n is not null;
end;
$$;
revoke all on function public.gemat_take_quota(text,bigint,integer,integer) from public,anon,authenticated;
grant execute on function public.gemat_take_quota(text,bigint,integer,integer) to service_role;
commit;
