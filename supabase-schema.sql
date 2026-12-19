-- GEMAT platform starter schema (run only in a new, dedicated Supabase project)
create extension if not exists pgcrypto;

create table if not exists public.enquiries (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 phone text not null,
 country text check (country in ('Philippines','Ethiopia','Bangladesh')),
 service text,
 message text,
 status text not null default 'new' check (status in ('new','contacted','in_progress','closed')),
 created_at timestamptz not null default now()
);

create table if not exists public.worker_profiles (
 id uuid primary key default gen_random_uuid(),
 reference_code text unique,
 display_name text not null,
 country text not null check (country in ('Philippines','Ethiopia','Bangladesh')),
 experience_years integer,
 skills text[] not null default '{}',
 languages text[] not null default '{}',
 summary text,
 availability_status text not null default 'unverified' check (availability_status in ('unverified','available','reserved','unavailable')),
 consent_to_publish boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table if not exists public.crm_contacts (
 id uuid primary key default gen_random_uuid(),
 full_name text not null,
 phone text,
 email text,
 source text default 'website',
 notes text,
 created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;
alter table public.worker_profiles enable row level security;
alter table public.crm_contacts enable row level security;
-- No public policies are intentionally created. Add narrowly scoped policies after
-- choosing the authentication and staff-role model. Public submissions must go
-- through a validated server endpoint with rate limiting and spam protection.
