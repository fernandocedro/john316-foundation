create extension if not exists pgcrypto;
create table if not exists public.donations (id uuid primary key default gen_random_uuid(), donor_name text not null, donor_email text not null, amount_cents integer not null check(amount_cents>0), frequency text not null check(frequency in ('one_time','monthly')), status text not null default 'pending', stripe_session_id text unique, created_at timestamptz not null default now());
create table if not exists public.stripe_events (id text primary key, type text not null, processed_at timestamptz);
alter table public.donations add column if not exists payment_method text;
alter table public.donations add column if not exists currency text not null default 'brl';
alter table public.donations add column if not exists livemode boolean not null default false;
alter table public.donations enable row level security;
alter table public.stripe_events enable row level security;
revoke all on public.donations, public.stripe_events from anon, authenticated;
create or replace function public.record_paid_donation(p_event_id text, p_event_type text, p_session_id text, p_name text, p_email text, p_amount integer, p_frequency text, p_method text, p_currency text, p_livemode boolean)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.stripe_events(id,type,processed_at) values(p_event_id,p_event_type,now()) on conflict(id) do nothing;
  if not found then return; end if;
  insert into public.donations(donor_name,donor_email,amount_cents,frequency,status,stripe_session_id,payment_method,currency,livemode)
  values(p_name,p_email,p_amount,p_frequency,'paid',p_session_id,p_method,p_currency,p_livemode)
  on conflict(stripe_session_id) do update set status='paid';
end;
$$;
revoke all on function public.record_paid_donation(text,text,text,text,text,integer,text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.record_paid_donation(text,text,text,text,text,integer,text,text,text,boolean) to service_role;
grant select,insert,update on public.donations,public.stripe_events to service_role;
