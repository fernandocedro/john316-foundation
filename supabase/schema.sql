create extension if not exists pgcrypto;
create table if not exists public.donations (id uuid primary key default gen_random_uuid(), donor_name text not null, donor_email text not null, amount_cents integer not null check(amount_cents>0), frequency text not null check(frequency in ('one_time','monthly')), status text not null default 'pending', stripe_session_id text unique, created_at timestamptz not null default now());
create table if not exists public.stripe_events (id text primary key, type text not null, processed_at timestamptz);
alter table public.donations enable row level security;
alter table public.stripe_events enable row level security;
-- Nenhuma policy pública de leitura/escrita: operações financeiras devem ocorrer no servidor com service role.
