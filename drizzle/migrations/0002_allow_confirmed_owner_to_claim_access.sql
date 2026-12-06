CREATE OR REPLACE FUNCTION public.claim_private_owner()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id uuid := auth.uid();
  _email text;
  _confirmed_at timestamptz;
BEGIN
  IF _user_id IS NULL THEN
    RETURN false;
  END IF;

  SELECT u.email, u.email_confirmed_at
  INTO _email, _confirmed_at
  FROM auth.users u
  WHERE u.id = _user_id;

  IF lower(coalesce(_email, '')) <> 'kznexecutiveprotection@gmail.com' OR _confirmed_at IS NULL THEN
    RETURN false;
  END IF;

  IF EXISTS (SELECT 1 FROM public.private_owners) THEN
    RETURN false;
  END IF;

  INSERT INTO public.private_owners (user_id)
  VALUES (_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.claim_private_owner() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_private_owner() TO authenticated, service_role;