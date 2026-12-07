CREATE OR REPLACE FUNCTION public.enforce_approved_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF lower(coalesce(NEW.email, '')) NOT IN (
    'kznexecutiveprotection@gmail.com',
    'wandilem60@gmail.com',
    'smiso@app.local'
  ) THEN
    RAISE EXCEPTION 'This account is not approved for access';
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.enforce_approved_signup() FROM PUBLIC, anon, authenticated;