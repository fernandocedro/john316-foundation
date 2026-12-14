create table if not exists public.cms_pages (slug text primary key,title text not null,description text not null default '',published boolean not null default false,blocks jsonb not null default '[]'::jsonb);
create table if not exists public.cms_navigation (id integer primary key check(id=1),menus jsonb not null);
alter table public.cms_pages enable row level security;
alter table public.cms_navigation enable row level security;
revoke all on public.cms_pages,public.cms_navigation from anon,authenticated;
grant select,insert,update,delete on public.cms_pages,public.cms_navigation to service_role;
notify pgrst, 'reload schema';