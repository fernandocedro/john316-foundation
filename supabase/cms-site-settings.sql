CREATE TABLE IF NOT EXISTS public.cms_site_settings (id INTEGER PRIMARY KEY CHECK (id = 1), settings JSONB NOT NULL DEFAULT '{}'::jsonb);
ALTER TABLE public.cms_site_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cms_site_settings FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cms_site_settings TO service_role;
NOTIFY pgrst, 'reload schema';