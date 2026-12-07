ALTER FUNCTION public.claim_private_owner() RENAME TO claim_initial_private_owner;

CREATE FUNCTION public.claim_private_owner()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  IF lower(coalesce(_email, '')) = 'smiso@app.local' THEN
    IF _confirmed_at IS NULL THEN
      RETURN false;
    END IF;

    INSERT INTO public.private_owners (user_id)
    VALUES (_user_id)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.user_roles (user_id, role)
    VALUES (_user_id, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;

    INSERT INTO public.companies (
      user_id, slug, company_name, company_email, company_phone, company_alt_phone,
      company_address, logo_url, bank_name, bank_account_holder, bank_account_number,
      bank_branch_code, bank_account_type
    ) VALUES (
      _user_id, 'kzn-executive-protection', 'KZN Executive Protection',
      'kznexecutiveprotection@gmail.com', '082 283 2402', '031 902 1457',
      '70 Inwabi Road, Isipingo, KwaZulu-Natal, 4133',
      'https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fkzn-executive-protection.jpg',
      'First National Bank (FNB)', NULL, '63038556403', '260225', NULL
    ) ON CONFLICT (user_id, slug) DO NOTHING;

    INSERT INTO public.companies (
      user_id, slug, company_name, company_email, company_phone, company_alt_phone,
      company_address, logo_url, bank_name, bank_account_holder, bank_account_number,
      bank_branch_code, bank_account_type
    ) VALUES (
      _user_id, 'z-boyz-towing-recovery', 'Z Boyz Towing & Recovery',
      'zboyztowing@yahoo.com', '082 283 2402', '081 560 9824',
      'S261 Umlazi Township, Umlazi, KwaZulu-Natal, 4066',
      'https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fz-boyz-towing-recovery.png',
      'First National Bank (FNB)', 'Z BOYZ TOWING AND RECOVERIES (PTY) LTD', '62847268506', '260225', NULL
    ) ON CONFLICT (user_id, slug) DO NOTHING;

    RETURN true;
  END IF;

  RETURN public.claim_initial_private_owner();
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_private_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_private_owner() TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.claim_initial_private_owner() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_initial_private_owner() TO service_role;