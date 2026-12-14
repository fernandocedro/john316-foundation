create table if not exists public.cms_texts (
 field text not null, lang text not null check(lang in ('pt','en','es','fr')),
 value text not null check(char_length(value) between 1 and 3000),
 updated_at timestamptz not null default now(), primary key(field,lang)
);
alter table public.cms_texts enable row level security;
revoke all on public.cms_texts from anon, authenticated;
grant select,insert,update,delete on public.cms_texts to service_role;
