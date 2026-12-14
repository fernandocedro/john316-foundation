create table if not exists public.cms_videos (
 id uuid primary key default gen_random_uuid(),
 youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
 title text not null check (char_length(title) between 1 and 200),
 category_id uuid not null references public.cms_categories(id),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.cms_videos enable row level security;
revoke all on public.cms_videos from anon, authenticated;
grant select,insert,update,delete on public.cms_videos to service_role;
