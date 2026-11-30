-- Run this SQL in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query).
-- All tables enable Row Level Security (RLS) with no public anon policies so only your
-- server-side Express/Vercel API using SUPABASE_SERVICE_ROLE_KEY can read and write them.

create table if not exists public.portfolio_inquiries (
  id text primary key,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists portfolio_inquiries_created_at_idx
  on public.portfolio_inquiries (created_at desc);

create table if not exists public.portfolio_site_config (
  id text primary key default 'default',
  config jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_analytics (
  id text primary key default 'default',
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_audit_log (
  id text primary key default 'default',
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_pwa_cache (
  id text primary key default 'default',
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_testimonials (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists portfolio_testimonials_created_at_idx
  on public.portfolio_testimonials (created_at desc);

alter table public.portfolio_inquiries enable row level security;
alter table public.portfolio_site_config enable row level security;
alter table public.portfolio_analytics enable row level security;
alter table public.portfolio_audit_log enable row level security;
alter table public.portfolio_pwa_cache enable row level security;
alter table public.portfolio_testimonials enable row level security;

-- Optional Storage bucket for CMS image uploads (/api/cms/upload).
-- The server will also auto-create this bucket on first upload if it does not exist.
insert into storage.buckets (id, name, public)
values ('portfolio-uploads', 'portfolio-uploads', true)
on conflict (id) do nothing;
