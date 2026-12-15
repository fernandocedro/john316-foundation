ALTER TABLE public.cms_team DROP CONSTRAINT IF EXISTS cms_team_role_check;
ALTER TABLE public.cms_team ADD CONSTRAINT cms_team_role_check CHECK (role IN ('administrator','editor','finance','custom','superadmin'));
NOTIFY pgrst, 'reload schema';