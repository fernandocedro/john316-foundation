alter table public.cms_image_slots add column if not exists position_x integer not null default 50 check(position_x between 0 and 100), add column if not exists position_y integer not null default 50 check(position_y between 0 and 100), add column if not exists zoom integer not null default 100 check(zoom between 100 and 200);
notify pgrst, 'reload schema';
