CREATE TABLE IF NOT EXISTS public.cms_team (user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, role TEXT NOT NULL CHECK (role IN ('administrator','editor','finance','custom')), permissions TEXT[] NOT NULL DEFAULT '{}', active BOOLEAN NOT NULL DEFAULT false, updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
ALTER TABLE public.cms_team ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cms_team FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cms_team TO service_role;
NOTIFY pgrst, 'reload schema';