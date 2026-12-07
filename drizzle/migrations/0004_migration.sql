DO $$ BEGIN
  EXECUTE replace(pg_get_functiondef('public.claim_private_owner'::regproc),
    'IF EXISTS (SELECT 1 FROM public.private_owners) THEN',
    'IF EXISTS (SELECT 1 FROM public.private_owners po JOIN auth.users u ON u.id = po.user_id WHERE lower(u.email) = ''kznexecutiveprotection@gmail.com'') THEN');
  EXECUTE replace(pg_get_functiondef('public.claim_private_owner'::regproc),
    'INSERT INTO public.private_owners (user_id) VALUES (_user_id);',
    'INSERT INTO public.private_owners (user_id) VALUES (_user_id) ON CONFLICT DO NOTHING;');
END $$;

INSERT INTO public.private_owners (user_id)
SELECT id FROM auth.users WHERE lower(email) = 'wandilem60@gmail.com'
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.enforce_approved_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF lower(coalesce(NEW.email, '')) NOT IN ('kznexecutiveprotection@gmail.com', 'wandilem60@gmail.com') THEN
    RAISE EXCEPTION 'This account is not approved for access';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.enforce_approved_signup() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_approved_signup ON auth.users;
CREATE TRIGGER enforce_approved_signup BEFORE INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.enforce_approved_signup();