create table if not exists public.cms_banners (id integer primary key check(id=1), slides jsonb not null check(jsonb_typeof(slides)='array'), seconds integer not null default 8 check(seconds between 3 and 30), autoplay boolean not null default true);
alter table public.cms_banners enable row level security;
revoke all on public.cms_banners from anon, authenticated;
grant select,insert,update,delete on public.cms_banners to service_role;
notify pgrst, 'reload schema';