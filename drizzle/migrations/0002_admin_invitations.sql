ALTER TABLE public.user_roles ADD COLUMN can_manage_admins boolean NOT NULL DEFAULT false;
ALTER TABLE public.user_roles ADD COLUMN email text;

UPDATE public.user_roles
SET can_manage_admins = true, email = 'tsigabum@gmail.com'
WHERE user_id = 'a4c5712c-2c66-4d57-8a83-640845b09dfa' AND role = 'admin';

CREATE TABLE public.admin_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  invited_by uuid NOT NULL,
  used_at timestamptz,
  used_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT admin_invitations_email_lowercase CHECK (email = lower(email))
);
CREATE UNIQUE INDEX admin_invitations_open_email_idx ON public.admin_invitations (email) WHERE used_at IS NULL;

GRANT ALL ON public.admin_invitations TO service_role;
ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;
-- No policies on purpose: only the server, after checking the caller may manage administrators, reads or writes this table.