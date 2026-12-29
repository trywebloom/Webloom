-- Webloom initial data model
-- Apply this migration in Supabase SQL Editor.
-- Browser clients must use the Cloudflare API; direct table access is denied by RLS.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text not null unique,
  email text not null,
  full_name text not null default '',
  role text not null default 'client' check (role in ('client','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  firebase_uid text not null,
  client_email text not null,
  title text not null,
  description text not null,
  service text not null default '',
  budget text not null default '',
  timeline text not null default '',
  status text not null default 'new' check (status in ('new','reviewing','in_progress','completed','rejected')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inquiries_firebase_uid_created_idx
  on public.inquiries (firebase_uid, created_at desc);
create index if not exists inquiries_status_created_idx
  on public.inquiries (status, created_at desc);

alter table public.profiles enable row level security;
alter table public.inquiries enable row level security;

-- No anon/authenticated policies are intentionally created.
-- Only the trusted Cloudflare Worker uses the Supabase service-role secret.
