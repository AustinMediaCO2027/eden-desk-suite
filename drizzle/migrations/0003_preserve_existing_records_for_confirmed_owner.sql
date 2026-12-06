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

  INSERT INTO public.private_owners (user_id) VALUES (_user_id);

  INSERT INTO public.companies (
    user_id, slug, company_name, company_email, company_phone, company_alt_phone,
    company_address, logo_url, bank_name, bank_account_number, bank_branch_code
  ) VALUES (
    _user_id, 'kzn-executive-protection', 'KZN Executive Protection',
    'kznexecutiveprotection@gmail.com', '082 283 2402', '031 902 1457',
    '70 Inwabi Road, Isipingo, KwaZulu-Natal, 4133',
    'https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fkzn-executive-protection.jpg',
    'First National Bank (FNB)', '63038556403', '260225'
  ) ON CONFLICT (user_id, slug) DO NOTHING;

  INSERT INTO public.companies (
    user_id, slug, company_name, company_email, company_phone, company_alt_phone,
    company_address, logo_url
  ) VALUES (
    _user_id, 'z-boyz-towing-recovery', 'Z Boyz Towing & Recovery',
    'zboyztowing@yahoo.com', '082 283 2402', '081 560 9824',
    'S261 Umlazi Township, Umlazi, KwaZulu-Natal, 4066',
    'https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fz-boyz-towing-recovery.png'
  ) ON CONFLICT (user_id, slug) DO NOTHING;

  UPDATE public.invoices r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.invoices r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies target
  WHERE target.user_id = _user_id AND target.slug = 'kzn-executive-protection'
    AND r.company_id IS NULL
    AND r.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND r.user_id <> _user_id;

  UPDATE public.quotes r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.quotes r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies target
  WHERE target.user_id = _user_id AND target.slug = 'kzn-executive-protection'
    AND r.company_id IS NULL
    AND r.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND r.user_id <> _user_id;

  UPDATE public.letterheads r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.letterheads r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies target
  WHERE target.user_id = _user_id AND target.slug = 'kzn-executive-protection'
    AND r.company_id IS NULL
    AND r.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND r.user_id <> _user_id;

  UPDATE public.clients r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.clients r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies target
  WHERE target.user_id = _user_id AND target.slug = 'kzn-executive-protection'
    AND r.company_id IS NULL
    AND r.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND r.user_id <> _user_id;

  UPDATE public.purchase_orders r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.expenses r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.payments r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.credit_notes r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.tasks r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.goals r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;
  UPDATE public.meetings r
  SET user_id = _user_id, company_id = target.id
  FROM public.companies source
  JOIN public.companies target ON target.user_id = _user_id AND target.slug = source.slug
  WHERE r.company_id = source.id
    AND source.user_id IN (SELECT user_id FROM public.user_roles WHERE role = 'admin')
    AND source.user_id <> _user_id;

  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.claim_private_owner() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_private_owner() TO authenticated, service_role;