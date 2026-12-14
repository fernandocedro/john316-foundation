CREATE TABLE IF NOT EXISTS public.cms_news_settings (id INTEGER PRIMARY KEY CHECK (id = 1), settings JSONB NOT NULL DEFAULT '{}'::jsonb);
ALTER TABLE public.cms_news_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cms_news_settings FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cms_news_settings TO service_role;
NOTIFY pgrst, 'reload schema';